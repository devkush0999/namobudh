package auth

import (
	"context"

	"github.com/jackc/pgx/v5"
)

const identityColumns = `u.id::text,COALESCE(u.email,''),u.email_verified_at IS NOT NULL,
    COALESCE(u.phone_number,''),u.phone_verified_at IS NOT NULL,
    COALESCE(i.provider,''),COALESCE(i.provider_email,''),COALESCE(i.email_verified,false)`

const primarySocialJoin = ` LEFT JOIN LATERAL (
    SELECT provider,provider_email,email_verified FROM auth_social_identities
    WHERE user_id=u.id ORDER BY created_at,provider LIMIT 1
) i ON true `

func identityFields(user *SessionUser) []any {
	return []any{&user.ID, &user.Email, &user.EmailVerified, &user.PhoneNumber, &user.PhoneVerified,
		&user.SocialProvider, &user.SocialEmail, &user.SocialEmailVerified}
}

type userQuerier interface {
	QueryRow(context.Context, string, ...any) pgx.Row
}

func loadSessionUser(ctx context.Context, db userQuerier, userID string) (SessionUser, error) {
	var user SessionUser
	err := db.QueryRow(ctx, `SELECT `+identityColumns+` FROM auth_users u `+primarySocialJoin+` WHERE u.id=$1::uuid`, userID).Scan(identityFields(&user)...)
	return user, err
}
