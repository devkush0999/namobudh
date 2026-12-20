package product

import (
	"context"

	"github.com/jackc/pgx/v5"
)

const after = "coalesce(nullif($2,'')::uuid,'00000000-0000-0000-0000-000000000000')"

func Circles(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select c.id,name,restricted,m.active from circles c left join circle_members m on m.circle_id=c.id and m.user_id=$1 where c.id>`+after+` and c.village_id=$3 order by c.id`, r.Actor, r.Before, r.ID)
}

func JoinCircle(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `insert into circle_members select id,$1,not restricted from circles where id=$2 and member_of($1,village_id)
 on conflict(circle_id,user_id) do update set active=circle_members.active returning json_build_object('active',active)`, r.Actor, r.ID)
}

func LeaveCircle(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return ack(ctx, tx, "delete from circle_members where user_id=$1 and circle_id=$2", r.Actor, r.ID)
}

func Requests(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select user_id id from circle_members m join circles c on m.circle_id=c.id where moderates($1,c.village_id) and user_id>`+after+` and c.id=$3 and not active order by user_id`, r.Actor, r.Before, r.ID)
}

type MemberDecision struct {
	User     string `json:"user_id"`
	Decision string `json:"decision"`
}

func DecideMember(ctx context.Context, tx pgx.Tx, r Request, in MemberDecision) (Result, error) {
	if !uuid.MatchString(in.User) || in.User == r.Actor {
		return nil, Invalid
	}
	var q string
	switch in.Decision {
	case "approve":
		q = "update circle_members set active=true"
	case "reject":
		q = "delete from circle_members"
	default:
		return nil, Invalid
	}
	return one(ctx, tx, q+` where user_id=$1 and circle_id=$2 and not active and exists(select from circles where id=$2 and moderates($3,village_id)) returning json_build_object('ok',true)`, in.User, r.ID, r.Actor)
}

type Thread struct {
	Kind string `json:"kind"`
	Body string `json:"body"`
}

func CreateThread(ctx context.Context, tx pgx.Tx, r Request, in Thread) (Result, error) {
	if !valid(in.Body, 2000) || (in.Kind != "post" && in.Kind != "question") {
		return nil, Invalid
	}
	return one(ctx, tx, `insert into submissions(village_id,circle_id,author,kind,body)
 select village_id,id,$1,$3,$4 from circles where id=$2 and in_circle($1,id) returning json_build_object('id',id,'version',version)`, r.Actor, r.ID, in.Kind, in.Body)
}

type Reply struct {
	Body string `json:"body"`
}

func CreateReply(ctx context.Context, tx pgx.Tx, r Request, in Reply) (Result, error) {
	if !valid(in.Body, 2000) {
		return nil, Invalid
	}
	return one(ctx, tx, `insert into submissions(village_id,circle_id,author,kind,body,parent)
 select village_id,circle_id,$1,'reply',$3,id from submissions where id=$2 and parent is null and state='published' and in_circle($1,circle_id) and not blocked($1,author)
 returning json_build_object('id',id,'version',version)`, r.Actor, r.ID, in.Body)
}

func Threads(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select id,author,kind,body,version,created_at,
 exists(select from media_assets m where m.submission_id=submissions.id and (m.state='published' or m.owner_id=$1 and m.state='pending')) has_media,
 (select count(*) from thread_likes where submission=id and not blocked($1,user_id)) likes,exists(select from thread_likes where submission=id and user_id=$1) liked from submissions where in_circle($1,$3) and (nullif($2,'') is null or (created_at,id)<(select created_at,id from submissions where circle_id=$3 and id=nullif($2,'')::uuid)) and circle_id=$3 and parent is null and state='published' and not blocked($1,author) order by created_at desc,id desc`, r.Actor, r.Before, r.ID)
}

func Replies(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select s.id,s.author,s.body,s.version,s.created_at from submissions s join submissions p on p.id=s.parent where s.id>`+after+` and p.id=$3 and in_circle($1,p.circle_id) and p.state='published' and s.state='published' and not blocked($1,p.author) and not blocked($1,s.author) order by s.id`, r.Actor, r.Before, r.ID)
}

func Mine(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select id,kind,circle_id,village_id,body,state,version,created_at,event,listing,service,
 exists(select from media_assets m where m.submission_id=d.id and m.state in ('pending','published')) has_media from review_details d where author=$1 and id>`+after+` order by id`, r.Actor, r.Before)
}

func Reviews(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select id,kind,author,circle_id,parent,body,version,created_at,event,listing,service from review_details where moderates($1,village_id) and author<>$1 and id>`+after+` and village_id=$3 and state='pending' order by id`, r.Actor, r.Before, r.ID)
}

type Decision struct {
	Version  int    `json:"expected_version"`
	Decision string `json:"decision"`
}

func Review(ctx context.Context, tx pgx.Tx, r Request, in Decision) (Result, error) {
	state := map[string]string{"approve": "published", "reject": "rejected"}[in.Decision]
	if state == "" || in.Version < 1 {
		return nil, Invalid
	}
	var version int
	err := tx.QueryRow(ctx, `select version from submissions where id=$1 and author<>$2 and moderates($2,village_id) for update`, r.ID, r.Actor).Scan(&version)
	if err != nil {
		return nil, err
	}
	if version != in.Version {
		return nil, Conflict
	}
	return one(ctx, tx, `with changed as (update submissions set state=$3, version=version+1 where id=$1 and state='pending' and ($3='rejected' or may_publish(author,id)) and moderates($2,village_id) returning id,version)
 insert into review_history(submission,version,reviewer,decision) select id,version,$2,$3 from changed returning json_build_object('version',version)`, r.ID, r.Actor, state)
}

func Remove(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `update submissions set state=case when kind='event' and state='published' then 'cancelled' else 'removed' end,version=version+1 where id=$1 and author=$2 and may_publish(author,id) and state not in ('removed','cancelled') returning json_build_object('version',version)`, r.ID, r.Actor)
}
