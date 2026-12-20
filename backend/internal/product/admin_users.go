package product

import (
	"context"

	"github.com/jackc/pgx/v5"
)

const safeUsers = `select u.id,u.created_at,u.deleted_at,u.suspended_at,u.admin_version version,p.display_name,
 u.email_verified_at is not null email_verified,u.phone_verified_at is not null phone_verified,
 exists(select from auth_social_identities i where i.user_id=u.id) social_linked,
 (select count(*) from auth_sessions a where a.user_id=u.id and a.revoked_at is null and a.expires_at>now()) active_sessions
 from auth_users u left join user_profiles p on u.id=p.user_id`

func Users(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, safeUsers+" where u.id>"+after+` and ($1='' or u.id::text=$1 or strpos(lower(p.display_name),lower($1))>0) order by u.id`, r.Search, r.Before)
}
func User(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, "select row_to_json(d) from ("+safeUsers+" where u.id=$1) d", r.ID)
}

type Intervention struct {
	Action  string `json:"action"`
	Reason  string `json:"reason"`
	Version int    `json:"expected_version"`
}

func UserAction(ctx context.Context, tx pgx.Tx, r Request, in Intervention) (Result, error) {
	if r.Actor == r.ID {
		return nil, Forbidden
	}
	if in.Version < 1 {
		return nil, Invalid
	}
	var version int
	var suspended, protected bool
	err := tx.QueryRow(ctx, `select admin_version,suspended_at is not null from auth_users where id=$1 and deleted_at is null for update`, r.ID).Scan(&version, &suspended)
	if err != nil {
		return nil, err
	}
	// Privileged accounts require separate role removal before intervention.
	err = tx.QueryRow(ctx, `select exists(select from platform_staff where user_id=$1 and expires_at>now()) or editor($1)
 or exists(select from village_moderators where user_id=$1 and expires_at>now())`, r.ID).Scan(&protected)
	if err != nil {
		return nil, err
	}
	if protected {
		return nil, Forbidden
	}
	if in.Version != version {
		return nil, Conflict
	}
	switch in.Action {
	case "suspend":
		if suspended {
			return nil, Conflict
		}
	case "restore":
		if !suspended {
			return nil, Conflict
		}
	case "logout_all":
	default:
		return nil, Invalid
	}
	if err = audit(ctx, tx, r, "user."+in.Action, r.ID, in.Reason); err != nil {
		return nil, err
	}
	if in.Action != "restore" {
		if _, err = tx.Exec(ctx, `update auth_sessions set revoked_at=clock_timestamp() where user_id=$1 and revoked_at is null`, r.ID); err != nil {
			return nil, err
		}
	}
	if in.Action == "suspend" {
		if _, err = tx.Exec(ctx, `delete from contact_grants where enquiry_id in (select id from enquiries where requester=$1 or provider=$1)`, r.ID); err != nil {
			return nil, err
		}
	}
	return one(ctx, tx, `update auth_users set admin_version=admin_version+1,suspended_at=case $2::text when 'suspend' then clock_timestamp() when 'restore' then null else suspended_at end
 where id=$1 returning json_build_object('version',admin_version,'suspended',suspended_at is not null)`, r.ID, in.Action)
}
