package product

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
)

type Preferences struct {
	Mute   *bool `json:"mute"`
	Weekly *bool `json:"weekly"`
}

func SavePreferences(ctx context.Context, tx pgx.Tx, r Request, in Preferences) (Result, error) {
	if in.Mute == nil || in.Weekly == nil {
		return nil, Invalid
	}
	return ack(ctx, tx, `insert into notification_settings values($1,$2,$3) on conflict(user_id) do update set mute=$2,weekly=$3`, r.Actor, in.Mute, in.Weekly)
}

func Settings(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `select coalesce((select json_build_object('mute',mute,'weekly',weekly) from notification_settings where user_id=$1),'{"mute":false,"weekly":false}'::json)`, r.Actor)
}

func Ticket(ctx context.Context, tx pgx.Tx, r Request, in Reply) (Result, error) {
	if !valid(in.Body, 1200) {
		return nil, Invalid
	}
	return one(ctx, tx, "insert into support_tickets(owner,question) values($1,$2) returning json_build_object('id',id)", r.Actor, in.Body)
}

func Tickets(staff bool) Action[Empty] {
	return func(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
		filter := "owner=$1"
		if staff {
			filter = "staff($1,'support') and owner<>$1 and answered_at is null"
		}
		return list(ctx, tx, "select id,question,created_at,response,answered_at from support_tickets where "+filter+" and id>"+after+" order by id", r.Actor, r.Before)
	}
}

func Answer(ctx context.Context, tx pgx.Tx, r Request, in Reply) (Result, error) {
	if !valid(in.Body, 1600) {
		return nil, Invalid
	}
	return one(ctx, tx, `with answered as (update support_tickets set response=$3,answered_by=$1,answered_at=now()
 where id=$2 and owner<>$1 and staff($1,'support') and answered_at is null returning id,owner),
 notice as (insert into notifications(recipient,kind,resource_id,version) select owner,'support_answer',id,1 from answered)
 select json_build_object('id',id) from answered`, r.Actor, r.ID, in.Body)
}

type GrantInput struct {
	User   string     `json:"user_id"`
	Until  *time.Time `json:"expires_at"`
	Revoke bool       `json:"revoke"`
}

func ManageModerator(ctx context.Context, tx pgx.Tx, r Request, in GrantInput) (Result, error) {
	if !uuid.MatchString(in.User) || in.User == r.Actor || in.Revoke != (in.Until == nil) || !in.Revoke && (!in.Until.After(time.Now()) || in.Until.After(time.Now().AddDate(1, 0, 0))) {
		return nil, Invalid
	}
	var ok bool
	err := tx.QueryRow(ctx, "select staff($1,'access')", r.Actor).Scan(&ok)
	if err != nil {
		return nil, err
	}
	if !ok {
		return nil, Forbidden
	}
	action := "moderator_revoked"
	if in.Revoke {
		_, err = tx.Exec(ctx, "delete from village_moderators where village_id=$1 and user_id=$2", r.ID, in.User)
	} else {
		action = "moderator_granted"
		_, err = tx.Exec(ctx, "insert into village_moderators values($1,$2,$3) on conflict(village_id,user_id) do update set expires_at=$3", r.ID, in.User, in.Until)
	}
	if err != nil {
		return nil, err
	}
	return ack(ctx, tx, "insert into staff_audit(village_id,actor,resource,decision) values($1,$2,$3,$4)", r.ID, r.Actor, in.User, action)
}

func Moderators(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, "select user_id id,expires_at from village_moderators where staff($1,'access') and user_id>"+after+" and village_id=$3 order by user_id", r.Actor, r.Before, r.ID)
}

func Overview(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `select json_build_object(
 'members',(select count(*) from village_members where village_id=$2),
 'pending',(select count(*) from submissions where village_id=$2 and state='pending'),
 'reports',(select count(*) from submissions s join reports r on s.id=r.submission where village_id=$2 and decision is null),
 'published_events',(select count(*) from submissions where village_id=$2 and kind='event' and state='published'),
 'active_listings',(select count(*) from active_listings where village_id=$2),
 'helped',(select count(*) from enquiries e join submissions s on s.id=e.service_id where s.village_id=$2 and status='helped'))
 where moderates($1,$2) or staff($1,'access')`, r.Actor, r.ID)
}

type CircleInput struct {
	Name       string `json:"name"`
	Restricted bool   `json:"restricted"`
}

func NewCircle(ctx context.Context, tx pgx.Tx, r Request, in CircleInput) (Result, error) {
	if !valid(in.Name, 100) {
		return nil, Invalid
	}
	return one(ctx, tx, "insert into circles(village_id,name,restricted) select $1,$3,$4 where moderates($2,$1) returning json_build_object('id',id)", r.ID, r.Actor, in.Name, in.Restricted)
}
