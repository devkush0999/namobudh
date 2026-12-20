package auth

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type PostgresSessionRepository struct {
	db *pgxpool.Pool
}

func NewPostgresSessionRepository(db *pgxpool.Pool) *PostgresSessionRepository {
	return &PostgresSessionRepository{db: db}
}

func (r *PostgresSessionRepository) FindActiveSession(ctx context.Context, identity SessionIdentity) (Principal, error) {
	var principal Principal
	err := r.db.QueryRow(ctx, `SELECT s.id::text,u.id::text,COALESCE(u.email,''),u.email_verified_at IS NOT NULL,
        COALESCE(u.phone_number,''),u.phone_verified_at IS NOT NULL,
        COALESCE(i.provider,''),COALESCE(i.provider_email,''),COALESCE(i.email_verified,false)
        FROM auth_sessions s JOIN auth_users u ON u.id=s.user_id
        LEFT JOIN auth_social_identities i ON i.user_id=u.id
        WHERE s.id=$1::uuid AND s.user_id=$2::uuid
          AND s.revoked_at IS NULL AND s.expires_at > statement_timestamp()
          AND (u.email_verified_at IS NOT NULL OR u.phone_verified_at IS NOT NULL OR i.user_id IS NOT NULL)`, identity.SessionID, identity.UserID).Scan(&principal.SessionID, &principal.User.ID, &principal.User.Email, &principal.User.EmailVerified, &principal.User.PhoneNumber, &principal.User.PhoneVerified, &principal.User.SocialProvider, &principal.User.SocialEmail, &principal.User.SocialEmailVerified)
	if errors.Is(err, pgx.ErrNoRows) {
		return Principal{}, ErrInactiveSession
	}
	if err != nil {
		return Principal{}, err
	}
	return principal, nil
}

func (r *PostgresSessionRepository) RevokeSession(ctx context.Context, identity SessionIdentity) error {
	// This UPDATE serializes with refresh rotation's session row lock.
	// A matching session is revoked once; retries leave its revocation time intact.
	_, err := r.db.Exec(ctx, `UPDATE auth_sessions SET revoked_at=clock_timestamp()
        WHERE id=$1::uuid AND user_id=$2::uuid AND revoked_at IS NULL`, identity.SessionID, identity.UserID)
	return err
}
