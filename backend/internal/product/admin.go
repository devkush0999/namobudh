package product

import (
	"context"
	"errors"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
)

// Check current authority before reading even a cached POST receipt.
func authorizeAdmin(ctx context.Context, tx pgx.Tx, r Request, write bool) error {
	var fresh bool
	err := tx.QueryRow(ctx, `select s.created_at>clock_timestamp()-interval '15 minutes'
 from platform_staff g join auth_sessions s on g.user_id=s.user_id
 where g.user_id=$1 and s.id=$2 and s.revoked_at is null and s.expires_at>clock_timestamp()
 and g.expires_at>clock_timestamp() and (g.scope='owner' or g.scope=$3 or $3='any')
 order by g.scope limit 1 for share of g,s`, r.Actor, r.Session, r.Scope).Scan(&fresh)
	if errors.Is(err, pgx.ErrNoRows) {
		return Forbidden
	}
	if err != nil {
		return err
	}
	if write && !fresh {
		return Recent
	}
	return nil
}

func audit(ctx context.Context, tx pgx.Tx, r Request, action, target, reason string) error {
	reason = strings.TrimSpace(reason)
	if !valid(reason, 300) || utf8.RuneCountInString(reason) < 3 {
		return Invalid
	}
	_, err := tx.Exec(ctx, "insert into admin_audit(actor,action,resource,reason) values($1,$2,$3,$4)", r.Actor, action, target, reason)
	return err
}

func AdminMe(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `select json_build_object('user_id',$1::uuid,'roles',json_agg(json_build_object('scope',scope,'expires_at',expires_at) order by scope)) from platform_staff where user_id=$1 and expires_at>now()`, r.Actor)
}
func Dashboard(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `select json_build_object('users',(select count(*) from auth_users where deleted_at is null),
 'suspended',(select count(*) from auth_users where suspended_at is not null and deleted_at is null),
 'villages',(select count(*) from villages),'active_sessions',(select count(*) from auth_sessions where revoked_at is null and expires_at>now()),
 'review_queue',(select count(*) from submissions where state='pending'),
 'open_reports',(select count(*) from reports where decision is null),
 'open_tickets',(select count(*) from support_tickets where answered_at is null),
 'active_listings',(select count(*) from active_listings),
 'upcoming_events',(select count(*) from events join submissions using(id) where state='published' and starts_at>now()),
 'published_content',(select count(*) from published_content where not withdrawn))`)
}
func AdminHistory(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select id,actor,action,resource,reason,created_at from admin_audit where ($1='' or resource=$1)
 and (nullif($2,'') is null or id<nullif($2,'')::uuid) order by id desc`, r.Search, r.Before)
}
func Staff(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select user_id id,json_agg(json_build_object('role',scope,'expires_at',expires_at) order by scope) grants from
 (select * from platform_staff union all select user_id,'editor',expires_at from content_editors) g
 where user_id>coalesce(nullif($1,'')::uuid,'00000000-0000-0000-0000-000000000000') group by user_id order by user_id`, r.Before)
}

type RoleInput struct {
	Role   string     `json:"role"`
	Until  *time.Time `json:"expires_at"`
	Revoke bool       `json:"revoke"`
	Reason string     `json:"reason"`
}

func SetRole(ctx context.Context, tx pgx.Tx, r Request, in RoleInput) (Result, error) {
	switch in.Role {
	case "access", "support", "operations", "audit", "trust", "editor":
	default:
		return nil, Invalid
	}
	if in.Revoke != (in.Until == nil) || in.Until != nil && (!in.Until.After(time.Now()) || in.Until.After(time.Now().AddDate(1, 0, 0))) {
		return nil, Invalid
	}
	if r.ID == r.Actor {
		return nil, Forbidden
	}
	var owner bool
	if err := tx.QueryRow(ctx, "select staff(id,'owner') from auth_users where id=$1 and deleted_at is null for update", r.ID).Scan(&owner); err != nil {
		return nil, err
	}
	if owner {
		return nil, Forbidden
	}
	var err error
	switch {
	case in.Role == "editor" && in.Revoke:
		_, err = tx.Exec(ctx, "delete from content_editors where user_id=$1", r.ID)
	case in.Role == "editor":
		_, err = tx.Exec(ctx, "insert into content_editors values($1,$2) on conflict(user_id) do update set expires_at=$2", r.ID, in.Until)
	case in.Revoke:
		_, err = tx.Exec(ctx, "delete from platform_staff where user_id=$1 and scope=$2", r.ID, in.Role)
	default:
		_, err = tx.Exec(ctx, "insert into platform_staff values($1,$2,$3) on conflict(user_id,scope) do update set expires_at=$3", r.ID, in.Role, in.Until)
	}
	if err != nil {
		return nil, err
	}
	action := "grant."
	if in.Revoke {
		action = "revoke."
	}
	if err = audit(ctx, tx, r, action+in.Role, r.ID, in.Reason); err != nil {
		return nil, err
	}
	return Result(`{"ok":true}`), nil
}
