package product

import (
	"context"

	"github.com/jackc/pgx/v5"
)

type DeletionInput struct {
	Confirm bool `json:"confirm"`
}

func RequestDeletion(ctx context.Context, tx pgx.Tx, r Request, in DeletionInput) (Result, error) {
	if !in.Confirm {
		return nil, Invalid
	}
	var fresh bool
	err := tx.QueryRow(ctx, `select exists(select from auth_sessions where id=$1 and user_id=$2 and revoked_at is null and expires_at>now() and created_at>now()-interval '15 minutes')`, r.Session, r.Actor).Scan(&fresh)
	if err != nil {
		return nil, err
	}
	if !fresh {
		return nil, Recent
	}
	return one(ctx, tx, `insert into account_deletions(user_id) values($1) returning json_build_object('id',id,'status',status)`, r.Actor)
}
func DeletionStatus(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `select coalesce((select json_build_object('id',id,'status',status,'requested_at',requested_at) from account_deletions where user_id=$1 order by id desc limit 1),'{"status":"none"}'::json)`, r.Actor)
}
func CancelDeletion(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `update account_deletions set status='cancelled',resolved_at=now() where id=$1 and user_id=$2 and status='pending' returning json_build_object('status',status)`, r.ID, r.Actor)
}
func DeletionQueue(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select id,user_id,requested_at from account_deletions where user_id<>$1 and id>`+after+` and status='pending' order by id`, r.Actor, r.Before)
}

type Completion struct {
	Reason string `json:"reason"`
	User   string `json:"user_id"`
}

func CompleteDeletion(ctx context.Context, tx pgx.Tx, r Request, in Completion) (Result, error) {
	if !uuid.MatchString(in.User) || in.User == r.Actor {
		return nil, Invalid
	}
	var ok bool
	err := tx.QueryRow(ctx, `select true from account_deletions d join auth_users u on u.id=d.user_id
 where d.id=$1 and d.user_id=$2 and d.status='pending' and u.deleted_at is null for update of d,u`, r.ID, in.User).Scan(&ok)
	if err != nil {
		return nil, err
	}
	err = tx.QueryRow(ctx, `select exists(select from platform_staff where user_id=$1 and expires_at>now())
 or editor($1) or exists(select from village_moderators where user_id=$1 and expires_at>now())
 or exists(select from centre_claims where applicant=$1 and status='approved' and expires_at>now())`, in.User).Scan(&ok)
	if err != nil {
		return nil, err
	}
	if ok {
		return nil, Forbidden
	}
	if err = audit(ctx, tx, r, "account.delete", in.User, in.Reason); err != nil {
		return nil, err
	}
	// Keep opaque foreign keys for other participants and audit history.
	for _, q := range []string{
		"delete from auth_registrations where email=(select email from auth_users where id=$1)",
		"delete from auth_phone_otps where phone_number=(select phone_number from auth_users where id=$1)",
		"delete from auth_sessions where user_id=$1",
		"delete from auth_password_resets where user_id=$1",
		"delete from auth_social_identities where user_id=$1",
		"delete from auth_contact_link_limits where user_id=$1",
		"delete from user_profiles where user_id=$1",
		"delete from follows where user_id=$1",
		"delete from saved_events where user_id=$1",
		"delete from event_guests where user_id=$1",
		"delete from thread_likes where user_id=$1",
		"delete from family_guests where guest=$1 or programme in (select id from family_programmes where host=$1)",
		"delete from family_programmes where host=$1",
		"delete from support_tickets where owner=$1",
		"delete from listing_photos where listing_id in (select id from submissions where author=$1)",
		"delete from proposed_changes where proposer=$1 or target in (select id from submissions where author=$1)",
		"update listings set name='Deleted',profession='',aliases='',paused=true where id in (select id from submissions where author=$1)",
		"update services set title='Deleted' where id in (select id from submissions where author=$1)",
		"update events set title='Cancelled',venue='',organiser=null where id in (select id from submissions where author=$1)",
		"update submissions set state=case when kind='event' and state='published' then 'cancelled' else 'removed' end,body='Deleted',version=version+1 where author=$1",
		"delete from contact_grants where enquiry_id in (select id from enquiries where requester=$1 or provider=$1)",
		"update estimates set scope='Deleted' where enquiry_id in (select id from enquiries where provider=$1)",
		"update enquiries set status='closed',requirement=case when requester=$1 then 'Deleted' else requirement end,version=version+1 where requester=$1 or provider=$1",
		"delete from user_blocks where actor=$1 or target=$1",
		"delete from village_members where user_id=$1",
		"delete from notification_settings where user_id=$1",
		"delete from notifications where recipient=$1",
		"delete from command_receipts where actor=$1",
		"update centre_claims set proof='Deleted',status='suspended' where applicant=$1",
		"update auth_users set email=null,email_verified_at=null,password_hash=null,phone_number=null,phone_verified_at=null,social_verified_at=null,suspended_at=now(),deleted_at=now(),admin_version=admin_version+1 where id=$1",
	} {
		if _, err = tx.Exec(ctx, q, in.User); err != nil {
			return nil, err
		}
	}
	return one(ctx, tx, `update account_deletions set status='completed',reviewer=$2,resolved_at=now() where id=$1 returning json_build_object('status',status)`, r.ID, r.Actor)
}
func MySessions(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select id,created_at,expires_at,id=$3 AS current_session from auth_sessions where user_id=$1 and id>`+after+` and revoked_at is null and expires_at>now() order by id`, r.Actor, r.Before, r.Session)
}
func EndOtherSessions(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return ack(ctx, tx, `update auth_sessions set revoked_at=clock_timestamp() where user_id=$1 and id<>$2 and revoked_at is null`, r.Actor, r.Session)
}
