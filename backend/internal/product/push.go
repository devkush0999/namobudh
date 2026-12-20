package product

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"regexp"
	"time"

	"github.com/jackc/pgx/v5"
)

type DeviceInput struct {
	Token      string `json:"token"`
	ExistingID string `json:"existing_id"`
}

var pushToken = regexp.MustCompile(`^Expo(nent)?PushToken\[[A-Za-z0-9_-]{10,200}\]$`)

func RegisterDevice(ctx context.Context, tx pgx.Tx, r Request, in DeviceInput) (Result, error) {
	if !pushToken.MatchString(in.Token) || in.ExistingID != "" && !uuid.MatchString(in.ExistingID) {
		return nil, Invalid
	}
	var allowed bool
	err := tx.QueryRow(ctx, "select true from auth_users where id=$1 and suspended_at is null for update", r.Actor).Scan(&allowed)
	if err != nil {
		return nil, err
	}
	// Background renewal cannot re-enable a device after opt-out or take it from another session.
	if in.ExistingID != "" {
		return one(ctx, tx, `update push_devices set token=$1,updated_at=now()
 where id=$2 and session_id=$3 and user_id=$4 returning json_build_object('id',id)`, in.Token, in.ExistingID, r.Session, r.Actor)
	}
	// A token moving to another login gets a new ID and loses all queued messages.
	_, err = tx.Exec(ctx, "delete from push_devices where token=$1 and session_id<>$2", in.Token, r.Session)
	if err != nil {
		return nil, err
	}
	// One native installation owns each session. Preserve its device ID on token
	// rotation so an in-flight opt-out can still delete the registration.
	_, err = tx.Exec(ctx, `delete from push_devices where session_id=$1 and id<>(
 select id from push_devices where session_id=$1 order by (token=$2) desc,updated_at desc,id limit 1)`, r.Session, in.Token)
	if err != nil {
		return nil, err
	}
	var existing string
	err = tx.QueryRow(ctx, "update push_devices set token=$1,updated_at=now() where session_id=$2 and user_id=$3 returning id::text", in.Token, r.Session, r.Actor).Scan(&existing)
	if err == nil {
		return json.Marshal(map[string]string{"id": existing})
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return nil, err
	}
	return one(ctx, tx, `insert into push_devices(user_id,token,session_id)
 select $1,$2,$3 where exists(select from auth_sessions where id=$3 and user_id=$1 and revoked_at is null and expires_at>now())
 and (select count(*) from push_devices where user_id=$1 and token<>$2)<5
 on conflict(token) do update set updated_at=now() where push_devices.user_id=$1 and push_devices.session_id=$3
 returning json_build_object('id',id)`, r.Actor, in.Token, r.Session)
}
func UnregisterDevice(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return ack(ctx, tx, "delete from push_devices where id=$1 and user_id=$2", r.ID, r.Actor)
}

func PushHealth(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `select json_build_object('waiting',count(*) filter(where accepted_at is null and attempts<5),
 'exhausted',count(*) filter(where accepted_at is null and attempts=5),'accepted',count(accepted_at)) from push_outbox`)
}

type PushSender func(context.Context, string) error

var unregistered = errors.New("device no longer registered")
var rejected = errors.New("push provider rejected delivery")

func ExpoSender(access string) PushSender {
	return expoSender(access, &http.Client{Timeout: 5 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }})
}
func expoSender(access string, client *http.Client) PushSender {
	return func(ctx context.Context, token string) error {
		payload, _ := json.Marshal(map[string]string{"to": token, "title": "Namo Budha", "body": "Open the app to see your latest update."})
		req, err := http.NewRequestWithContext(ctx, "POST", "https://exp.host/--/api/v2/push/send", bytes.NewReader(payload))
		if err != nil {
			return err
		}
		req.Header.Set("Authorization", "Bearer "+access)
		req.Header.Set("Content-Type", "application/json")
		res, err := client.Do(req)
		if err != nil {
			return err
		}
		defer res.Body.Close()
		if res.StatusCode != 200 {
			return rejected
		}
		var ticket struct {
			Data struct {
				Status, ID string
				Details    struct{ Error string }
			}
		}
		if json.NewDecoder(io.LimitReader(res.Body, 16384)).Decode(&ticket) != nil {
			return rejected
		}
		if ticket.Data.Details.Error == "DeviceNotRegistered" {
			return unregistered
		}
		if ticket.Data.Status != "ok" || ticket.Data.ID == "" {
			return rejected
		}
		return nil
	}
}

// Claims commit before the provider call. Stale workers cannot settle another lease.
func (s *Store) DeliverOne(ctx context.Context, send PushSender) (bool, error) {
	var id, device, lease, token string
	err := s.Pool.QueryRow(ctx, `with candidate as (
 select o.id,d.token from push_outbox o join push_devices d on d.id=o.device_id
 join auth_sessions a on a.id=d.session_id join notifications n on n.id=o.notification_id
 where o.accepted_at is null and attempts<5 and send_after<=now()
 and (select enabled from product_switches where action='push')
 and a.revoked_at is null and a.expires_at>now() and a.user_id=n.recipient and n.recipient=d.user_id
 and n.read_at is null and n.created_at>now()-interval '24 hours' and (n.actor is null or not blocked(n.recipient,n.actor))
 and not exists(select from notification_settings where user_id=n.recipient and mute)
 and (n.kind!='weekly' or exists(select from notification_settings where user_id=n.recipient and weekly))
 and (n.kind!='centre_week' or exists(select from follows where user_id=n.recipient and centre_id=n.resource_id and alerts='weekly'))
 and (n.kind not in ('event_new','event_changed','event_cancelled')
 or exists(select from event_guests where event_id=n.resource_id and user_id=n.recipient)
 or exists(select from saved_events where event_id=n.resource_id and user_id=n.recipient)
 or exists(select from follows f join events e on e.centre_id=f.centre_id where e.id=n.resource_id and f.user_id=n.recipient and (f.alerts='all' or (f.alerts='changes' and n.kind<>'event_new'))))
 and (n.kind!='event_new' and n.kind!='event_changed' or exists(select from submissions where id=n.resource_id and state='published' and version=n.version))
 order by o.send_after,o.id limit 1 for update of o skip locked)
 update push_outbox o set attempts=attempts+1,lease=gen_random_uuid(),send_after=now()+interval '30 seconds'*(attempts+1)
 from candidate c where o.id=c.id returning o.id,o.device_id,o.lease,c.token`).Scan(&id, &device, &lease, &token)
	if errors.Is(err, pgx.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	err = send(ctx, token)
	if errors.Is(err, unregistered) {
		_, err = s.Pool.Exec(ctx, "delete from push_devices where id=$1 and token=$2", device, token)
	} else if err == nil {
		_, err = s.Pool.Exec(ctx, "update push_outbox set accepted_at=now(),lease=null where id=$1 and lease=$2", id, lease)
	}
	return true, err
}

func (s *Store) RunPush(ctx context.Context, send PushSender, logger *slog.Logger) {
	for ctx.Err() == nil {
		job, cancel := context.WithTimeout(ctx, 10*time.Second)
		sent, err := s.DeliverOne(job, send)
		cancel()
		if err != nil && ctx.Err() == nil {
			logger.Warn("push attempt deferred")
		}
		if sent && err == nil {
			continue
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(2 * time.Second):
		}
	}
}
