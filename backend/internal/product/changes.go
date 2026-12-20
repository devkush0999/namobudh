package product

import (
	"context"
	"encoding/json"
	"time"

	"github.com/jackc/pgx/v5"
)

type Change struct {
	Version    int        `json:"expected_version"`
	Body       string     `json:"body"`
	Start      *time.Time `json:"starts_at"`
	End        *time.Time `json:"ends_at"`
	Capacity   *int       `json:"capacity"`
	Name       string     `json:"name"`
	Profession string     `json:"profession"`
	Aliases    string     `json:"aliases"`
	PriceMin   *int64     `json:"min_paise"`
	PriceMax   *int64     `json:"max_paise"`
}

func CentreEvents(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, eventQuery+" and e.id>"+after+" and e.centre_id=$3 order by e.id", r.Actor, r.Before, r.ID)
}

func Propose(ctx context.Context, tx pgx.Tx, r Request, in Change) (Result, error) {
	if !valid(in.Body, 2000) || in.Version < 1 {
		return nil, Invalid
	}
	var kind string
	var version int
	err := tx.QueryRow(ctx, `select kind,version from submissions where id=$1 and state='published' and may_publish($2,id)
 and (author=$2 or exists(select from events e where e.id=$1 and has_grant($2,e.centre_id,'publish'))) for update`, r.ID, r.Actor).Scan(&kind, &version)
	if err != nil {
		return nil, err
	}
	if version != in.Version {
		return nil, Conflict
	}
	switch kind {
	case "event":
		if in.Start == nil || in.End == nil || !in.Start.After(time.Now()) || !in.End.After(*in.Start) || in.Capacity != nil && (*in.Capacity < 1 || *in.Capacity > 100000) {
			return nil, Invalid
		}
	case "listing":
		if !valid(in.Name, 100) || !valid(in.Profession, 90) || len(in.Aliases) > 500 {
			return nil, Invalid
		}
	case "service":
		if !valid(in.Name, 120) || (in.PriceMin == nil) != (in.PriceMax == nil) || in.PriceMin != nil && (*in.PriceMin < 0 || *in.PriceMax < *in.PriceMin || *in.PriceMax > 100000000000) {
			return nil, Invalid
		}
	}
	return one(ctx, tx, `insert into proposed_changes(target,proposer,base_version,before_data,proposal)
 select id,$2,version,to_jsonb(s),$3 from review_details s where id=$1 returning json_build_object('id',id)`, r.ID, r.Actor, in)
}

func Changes(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select c.id,c.target,c.base_version,c.before_data,c.proposal from proposed_changes c join submissions s on s.id=c.target
 where moderates($1,s.village_id) and proposer<>$1 and author<>$1 and c.id>`+after+` and s.village_id=$3 and decision is null and state='published' and version=base_version order by c.id`, r.Actor, r.Before, r.ID)
}

func DecideChange(ctx context.Context, tx pgx.Tx, r Request, d Decision) (Result, error) {
	if d.Decision != "approve" && d.Decision != "reject" {
		return nil, Invalid
	}
	var raw []byte
	var kind, target string
	var version int
	var allowed bool
	err := tx.QueryRow(ctx, `select proposal,kind,target,version,may_publish(proposer,target) from proposed_changes c join submissions s on s.id=c.target where c.id=$1 and moderates($2,s.village_id) and proposer<>$2 and author<>$2 and decision is null and state='published' for update of s,c`, r.ID, r.Actor).Scan(&raw, &kind, &target, &version, &allowed)
	if err != nil {
		return nil, err
	}
	var in Change
	if err = json.Unmarshal(raw, &in); err != nil {
		return nil, err
	}
	if version != d.Version || version != in.Version {
		return nil, Conflict
	}
	if d.Decision == "approve" {
		if !allowed {
			return nil, Forbidden
		}
		switch kind {
		case "event":
			var ok bool
			err = tx.QueryRow(ctx, `update events set previous_start=starts_at,starts_at=$2,ends_at=$3,capacity=coalesce($4,capacity),changed_at=now() where id=$1 and starts_at>now() and $2>now() and ($4::int is null or (entry='registration' and $4>=(select count(*) from event_guests where event_id=$1))) returning true`, target, in.Start, in.End, in.Capacity).Scan(&ok)
			if err == pgx.ErrNoRows {
				return nil, Conflict
			}
		case "listing":
			_, err = tx.Exec(ctx, "update listings set name=$2,profession=$3,aliases=$4,expires_at=now()+interval '90 days' where id=$1", target, in.Name, in.Profession, in.Aliases)
		case "service":
			_, err = tx.Exec(ctx, "update services set title=$2,min_paise=$3,max_paise=$4 where id=$1", target, in.Name, in.PriceMin, in.PriceMax)
		}
		if err != nil {
			return nil, err
		}
		if _, err = tx.Exec(ctx, "update submissions set body=$2,version=version+1 where id=$1", target, in.Body); err != nil {
			return nil, err
		}
	}
	return ack(ctx, tx, "update proposed_changes set reviewer=$2,decision=$3,decided_at=now() where id=$1", r.ID, r.Actor, d.Decision)
}
