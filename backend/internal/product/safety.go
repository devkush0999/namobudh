package product

import (
	"context"

	"github.com/jackc/pgx/v5"
)

type ReportInput struct {
	Submission string `json:"submission_id"`
	Reason     string `json:"reason"`
}

func Report(ctx context.Context, tx pgx.Tx, r Request, in ReportInput) (Result, error) {
	if !valid(in.Reason, 600) || !uuid.MatchString(in.Submission) {
		return nil, Invalid
	}
	return one(ctx, tx, `insert into reports(submission,reporter,reason)
 select id,$1,$3 from submissions where id=$2 and state='published' and author<>$1 and (circle_id is null or in_circle($1,circle_id))
 returning json_build_object('id',id)`, r.Actor, in.Submission, in.Reason)
}

func MyReports(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select id,submission,decision,created_at,decided_at from reports where reporter=$1 and id>`+after+" order by id", r.Actor, r.Before)
}

func ReportQueue(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select r.id,r.reason,r.submission,s.kind,s.body,s.version,s.event,s.service,s.listing from reports r join review_details s on r.submission=s.id where moderates($1,s.village_id) and s.author<>$1 and r.reporter<>$1 and r.id>`+after+` and s.village_id=$3 and r.decision is null order by r.id`, r.Actor, r.Before, r.ID)
}

func Resolve(ctx context.Context, tx pgx.Tx, r Request, in Decision) (Result, error) {
	if in.Version < 1 || in.Decision != "remove" && in.Decision != "dismiss" {
		return nil, Invalid
	}
	var version int
	var target string
	err := tx.QueryRow(ctx, `select s.id,s.version from reports r join submissions s on r.submission=s.id where r.id=$1 and moderates($2,s.village_id) and s.author<>$2 and r.reporter<>$2 and r.decision is null for update of r,s`, r.ID, r.Actor).Scan(&target, &version)
	if err != nil {
		return nil, err
	}
	if in.Version != version {
		return nil, Conflict
	}
	if in.Decision == "remove" {
		_, err = tx.Exec(ctx, `update submissions set state='removed',version=version+1 where id=$1 and state='published'`, target)
		if err != nil {
			return nil, err
		}
	}
	return ack(ctx, tx, `with done as (update reports set decision=$3,reviewer=$2,decided_at=now() where id=$1 returning reporter,id)
 insert into notifications(recipient,kind,resource_id,version) select reporter,'report_resolved',id,1 from done`, r.ID, r.Actor, in.Decision)
}

func Notices(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select id,kind,resource_id,created_at,read_at,summary_count from notifications where recipient=$1 and (nullif($2,'') is null or (created_at,id)<(select created_at,id from notifications where recipient=$1 and id=nullif($2,'')::uuid)) and (actor is null or not blocked($1,actor)) order by created_at desc,id desc`, r.Actor, r.Before)
}

func MarkRead(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `update notifications set read_at=coalesce(read_at,now()) where recipient=$1 and id=$2 returning json_build_object('read',true)`, r.Actor, r.ID)
}

func MarkAll(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return ack(ctx, tx, "update notifications set read_at=now() where recipient=$1 and read_at is null", r.Actor)
}

func Like(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `insert into thread_likes select id,$1 from submissions where id=$2 and in_circle($1,circle_id) and state='published' and not blocked($1,author) on conflict(submission,user_id) do update set user_id=excluded.user_id returning json_build_object('liked',true)`, r.Actor, r.ID)
}

func Unlike(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return ack(ctx, tx, "delete from thread_likes where submission=$1 and user_id=$2", r.ID, r.Actor)
}
