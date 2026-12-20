package product

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
)

type Centre struct {
	Name     string `json:"name"`
	Locality string `json:"locality"`
	Landmark string `json:"landmark"`
}

func Suggest(ctx context.Context, tx pgx.Tx, r Request, in Centre) (Result, error) {
	if !valid(in.Name, 140) || !valid(in.Locality, 140) || len(in.Landmark) > 600 {
		return nil, Invalid
	}
	return one(ctx, tx, `insert into centres(village_id,suggested_by,name,locality,landmark) select $1,$2,$3,$4,$5 where member_of($2,$1) returning json_build_object('id',id)`, r.ID, r.Actor, in.Name, in.Locality, in.Landmark)
}

func Centres(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select c.id,name,locality,landmark,alerts from centres c left join follows f on f.centre_id=c.id and f.user_id=$1 where c.id>`+after+` and c.village_id=$3 and status='approved' and strpos(lower(name||' '||locality),lower($4))>0 order by c.id`, r.Actor, r.Before, r.ID, r.Search)
}

func CentreInfo(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `select json_build_object('id',id,'name',name,'village_id',village_id,'locality',locality,'landmark',landmark,'can_publish',has_grant($1,id,'publish'),'can_verify',has_grant($1,id,'venue')) from centres where id=$2 and status='approved'`, r.Actor, r.ID)
}

type FollowInput struct {
	Alerts string `json:"alerts"`
}

func Follow(ctx context.Context, tx pgx.Tx, r Request, in FollowInput) (Result, error) {
	return one(ctx, tx, `insert into follows select $1,id,$3 from centres where id=$2 and status='approved' on conflict(user_id,centre_id) do update set alerts=$3 returning json_build_object('alerts',alerts)`, r.Actor, r.ID, in.Alerts)
}

func Unfollow(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return ack(ctx, tx, "delete from follows where user_id=$1 and centre_id=$2", r.Actor, r.ID)
}

func Following(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, "select c.id,name,locality,alerts from centres c join follows f on f.centre_id=c.id where user_id=$1 and c.id>"+after+" order by c.id", r.Actor, r.Before)
}

type ClaimInput struct {
	Proof   string    `json:"proof"`
	Scope   string    `json:"scope"`
	Expires time.Time `json:"expires_at"`
}

func Claim(ctx context.Context, tx pgx.Tx, r Request, in ClaimInput) (Result, error) {
	if !valid(in.Proof, 240) || !in.Expires.After(time.Now()) || in.Expires.After(time.Now().AddDate(1, 0, 0)) {
		return nil, Invalid
	}
	_, err := tx.Exec(ctx, `update centre_claims set status='suspended' where applicant=$1 and centre_id=$2 and scope=$3 and expires_at<=now() and status in ('pending','approved')`, r.Actor, r.ID, in.Scope)
	if err != nil {
		return nil, err
	}
	return one(ctx, tx, `insert into centre_claims(centre_id,applicant,proof,scope,expires_at) select id,$1,$3,$4,$5 from centres where id=$2 and status='approved' and member_of($1,village_id) returning json_build_object('id',id)`, r.Actor, r.ID, in.Proof, in.Scope, in.Expires)
}

func CentreQueue(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, "select id,name,locality,landmark from centres where moderates($1,village_id) and suggested_by<>$1 and id>"+after+" and village_id=$3 and status='pending' order by id", r.Actor, r.Before, r.ID)
}

func Claims(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select g.* from centre_claims g join centres c on g.centre_id=c.id where moderates($1,c.village_id) and applicant<>$1 and g.id>`+after+` and c.village_id=$3 and g.status in ('pending','approved') order by g.id`, r.Actor, r.Before, r.ID)
}

func Audit(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select id,actor,resource,decision,created_at from staff_audit where moderates($1,village_id) and id>`+after+" and village_id=$3 order by id", r.Actor, r.Before, r.ID)
}

type StaffDecision struct {
	Decision  string `json:"decision"`
	Duplicate string `json:"duplicate_of"`
	Evidence  bool   `json:"evidence_checked"`
	Venue     bool   `json:"venue_checked"`
	Scope     bool   `json:"scope_checked"`
	Expiry    bool   `json:"expiry_checked"`
}

func DecideCentre(claim bool) Action[StaffDecision] {
	return func(ctx context.Context, tx pgx.Tx, r Request, in StaffDecision) (Result, error) {
		d := in.Decision
		if d != "approved" && d != "rejected" && !(claim && d == "suspended") && !(!claim && d == "duplicate") {
			return nil, Invalid
		}
		if (d == "duplicate") != (in.Duplicate != "") || in.Duplicate != "" && !uuid.MatchString(in.Duplicate) {
			return nil, Invalid
		}
		var village string
		var err error
		if claim {
			if d == "approved" && !(in.Evidence && in.Venue && in.Scope && in.Expiry) {
				return nil, Invalid
			}
			err = tx.QueryRow(ctx, `update centre_claims g set status=$3,reviewer=$1 from centres c where g.centre_id=c.id and g.id=$2 and moderates($1,c.village_id) and g.applicant<>$1 and
 ((g.status='pending' and $3<>'suspended' and ($3<>'approved' or expires_at>now())) or (g.status='approved' and $3='suspended')) returning c.village_id`, r.Actor, r.ID, d).Scan(&village)
		} else {
			err = tx.QueryRow(ctx, `update centres c set reviewed_by=$1,status=$3,duplicate_of=nullif($4,'')::uuid where id=$2 and suggested_by<>$1 and status='pending' and moderates($1,village_id) and ($3<>'duplicate' or exists(select from centres o where o.id=nullif($4,'')::uuid and o.status='approved' and o.village_id=c.village_id)) returning village_id`, r.Actor, r.ID, d, in.Duplicate).Scan(&village)
		}
		if err != nil {
			return nil, err
		}
		return ack(ctx, tx, "insert into staff_audit(village_id,actor,resource,decision) values($1,$2,$3,$4)", village, r.Actor, r.ID, d)
	}
}
