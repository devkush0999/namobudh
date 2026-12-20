package product

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
)

type Enquiry struct {
	Village     string `json:"village_id"`
	Date        string `json:"requested_date"`
	Requirement string `json:"requirement"`
	Version     int    `json:"service_version"`
}

func CreateEnquiry(ctx context.Context, tx pgx.Tx, r Request, in Enquiry) (Result, error) {
	date, err := time.Parse("2006-01-02", in.Date)
	today := time.Now().UTC().Add(330 * time.Minute).Truncate(24 * time.Hour)
	if err != nil || date.Before(today) || date.After(today.AddDate(1, 0, 0)) || !valid(in.Requirement, 600) || !uuid.MatchString(in.Village) || in.Version < 1 {
		return nil, Invalid
	}
	var version int
	err = tx.QueryRow(ctx, `select version from active_services where id=$1 and village_id=$2 and author<>$3 and member_of($3,village_id) and not blocked($3,author)`, r.ID, in.Village, r.Actor).Scan(&version)
	if err != nil {
		return nil, err
	}
	if version != in.Version {
		return nil, Conflict
	}
	_, err = tx.Exec(ctx, `update enquiries set status='expired',version=version+1 where requester=$1 and service_id=$2 and expires_at<=now() and status in ('pending','accepted','estimated')`, r.Actor, r.ID)
	if err != nil {
		return nil, err
	}
	return one(ctx, tx, `insert into enquiries(service_id,service_version,requester,provider,requested_date,requirement)
 select id,version,$1,author,$3,$4 from active_services where id=$2 and version=$5 and not blocked($1,author)
 returning json_build_object('id',id,'version',version)`, r.Actor, r.ID, in.Date, in.Requirement, in.Version)
}

const inbox = `select to_jsonb(e)-'current_status'||jsonb_build_object('status',current_status) item from enquiry_inbox e
 where $1 in (requester,provider) and not blocked(requester,provider)`

func Enquiries(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, "select coalesce(json_agg(item),'[]') from ("+inbox+" and id>"+after+" order by id limit 20) page", r.Actor, r.Before)
}

func EnquiryDetail(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, inbox+" and id=$2", r.Actor, r.ID)
}

func lockRequest(ctx context.Context, tx pgx.Tx, r Request, expected int, provider bool) (string, error) {
	if expected < 1 {
		return "", Invalid
	}
	var version int
	var state string
	err := tx.QueryRow(ctx, `select version,status from enquiries where id=$1 and
 case when $3 then provider=$2 else requester=$2 end and not blocked(requester,provider)
 and expires_at>clock_timestamp() and status in ('pending','accepted','estimated') for update`, r.ID, r.Actor, provider).Scan(&version, &state)
	if err != nil {
		return "", err
	}
	if version != expected {
		return "", Conflict
	}
	return state, nil
}

func change(ctx context.Context, tx pgx.Tx, id, state string) (Result, error) {
	return one(ctx, tx, `update enquiries set status=$2,version=version+1 where id=$1 returning json_build_object('version',version,'status',status)`, id, state)
}

func Respond(provider bool) Action[Decision] {
	return func(ctx context.Context, tx pgx.Tx, r Request, in Decision) (Result, error) {
		next := in.Decision
		if provider && next != "accepted" && next != "declined" || !provider && next != "withdrawn" && next != "helped" && next != "unresolved" {
			return nil, Invalid
		}
		state, err := lockRequest(ctx, tx, r, in.Version, provider)
		if err != nil {
			return nil, err
		}
		if next == "accepted" && state != "pending" || next == "helped" && state == "pending" {
			return nil, Conflict
		}
		if next != "accepted" {
			if _, err = tx.Exec(ctx, "delete from contact_grants where enquiry_id=$1", r.ID); err != nil {
				return nil, err
			}
		}
		return change(ctx, tx, r.ID, next)
	}
}

type Estimate struct {
	Version int       `json:"expected_version"`
	Scope   string    `json:"scope"`
	Min     *int64    `json:"min_paise"`
	Max     *int64    `json:"max_paise"`
	Until   time.Time `json:"valid_until"`
}

func Quote(ctx context.Context, tx pgx.Tx, r Request, in Estimate) (Result, error) {
	if !valid(in.Scope, 800) || in.Min == nil || in.Max == nil || !in.Until.After(time.Now()) || in.Until.After(time.Now().AddDate(0, 1, 0)) {
		return nil, Invalid
	}
	if _, err := lockRequest(ctx, tx, r, in.Version, true); err != nil {
		return nil, err
	}
	_, err := tx.Exec(ctx, `insert into estimates(enquiry_id,scope,min_paise,max_paise,valid_until) values($1,$2,$3,$4,$5) on conflict(enquiry_id) do update set scope=$2,min_paise=$3,max_paise=$4,valid_until=$5`, r.ID, in.Scope, in.Min, in.Max, in.Until)
	if err != nil {
		return nil, err
	}
	return change(ctx, tx, r.ID, "estimated")
}

type Consent struct {
	Channel string `json:"channel"`
}

const contactable = ` from enquiries e join active_services s on s.id=e.service_id
 where e.id=$1 and $2 in (requester,provider) and not blocked(requester,provider) and status in ('accepted','estimated')
 and e.expires_at>clock_timestamp() and member_of(requester,s.village_id)`

func Grant(ctx context.Context, tx pgx.Tx, r Request, in Consent) (Result, error) {
	if in.Channel != "phone" && in.Channel != "email" {
		return nil, Invalid
	}
	var ok bool
	if err := tx.QueryRow(ctx, "select true"+contactable+" for update of e", r.ID, r.Actor).Scan(&ok); err != nil {
		return nil, err
	}
	return one(ctx, tx, `insert into contact_grants select $1,id,$3 from auth_users where id=$2 and
 (($3='phone' and phone_verified_at is not null) or ($3='email' and email_verified_at is not null))
 on conflict(enquiry_id,actor) do update set channel=excluded.channel returning json_build_object('granted',true)`, r.ID, r.Actor, in.Channel)
}

func Revoke(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return ack(ctx, tx, "delete from contact_grants where enquiry_id=$1 and actor=$2", r.ID, r.Actor)
}

func Contact(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `with allowed as (select case when requester=$2 then provider else requester end other_id`+contactable+`)
 select json_build_object('channel',a.channel,'value',case a.channel when 'email' then u.email else u.phone_number end)
 from allowed join auth_users u on u.id=other_id join contact_grants a on a.actor=$2 and a.enquiry_id=$1
 join contact_grants b on b.actor=other_id and b.enquiry_id=$1 and b.channel=a.channel
 where (a.channel='phone' and u.phone_verified_at is not null) or (a.channel='email' and u.email_verified_at is not null)`, r.ID, r.Actor)
}
