package auth

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type PostgresRefreshRepository struct{ db *pgxpool.Pool }

func NewPostgresRefreshRepository(db *pgxpool.Pool) *PostgresRefreshRepository {
	return &PostgresRefreshRepository{db: db}
}

func (r *PostgresRefreshRepository) RotateRefreshToken(ctx context.Context, current, next [32]byte) (RefreshSession, error) {
	tx, err := r.db.BeginTx(ctx, pgx.TxOptions{IsoLevel: pgx.ReadCommitted})
	if err != nil {
		return RefreshSession{}, err
	}
	defer tx.Rollback(ctx)

	var session RefreshSession
	// Used token digests stay indexed until their owning session expires.
	err = tx.QueryRow(ctx, `SELECT session_id::text FROM auth_refresh_tokens WHERE token_hash=$1`, current[:]).Scan(&session.ID)
	if errors.Is(err, pgx.ErrNoRows) {
		return RefreshSession{}, ErrInvalidRefreshToken
	}
	if err != nil {
		return RefreshSession{}, err
	}

	// Every exchange in a token family takes the same session row lock,
	// including exchanges using an older, already consumed token.
	var revoked bool
	err = tx.QueryRow(ctx, `SELECT s.user_id::text,COALESCE(u.email,''),u.email_verified_at IS NOT NULL,
        COALESCE(u.phone_number,''),u.phone_verified_at IS NOT NULL,
        COALESCE(i.provider,''),COALESCE(i.provider_email,''),COALESCE(i.email_verified,false),s.expires_at,s.revoked_at IS NOT NULL
        FROM auth_sessions s JOIN auth_users u ON u.id=s.user_id
        LEFT JOIN auth_social_identities i ON i.user_id=u.id
        WHERE s.id=$1::uuid AND (u.email_verified_at IS NOT NULL OR u.phone_verified_at IS NOT NULL OR i.user_id IS NOT NULL)
        FOR UPDATE OF s`, session.ID).Scan(&session.User.ID, &session.User.Email, &session.User.EmailVerified, &session.User.PhoneNumber, &session.User.PhoneVerified, &session.User.SocialProvider, &session.User.SocialEmail, &session.User.SocialEmailVerified, &session.ExpiresAt, &revoked)
	if errors.Is(err, pgx.ErrNoRows) {
		return RefreshSession{}, ErrInvalidRefreshToken
	}
	if err != nil {
		return RefreshSession{}, err
	}
	if revoked {
		return RefreshSession{}, ErrInvalidRefreshToken
	}

	// READ COMMITTED re-reads the token after waiting for the session lock.
	var used bool
	var now time.Time
	var recentUses int
	err = tx.QueryRow(ctx, `SELECT used_at IS NOT NULL,statement_timestamp(),
        (SELECT count(*) FROM (
            SELECT 1 FROM auth_refresh_tokens WHERE session_id=$2::uuid
              AND used_at > statement_timestamp()-interval '5 minutes' LIMIT 5
        ) recent)
        FROM auth_refresh_tokens WHERE token_hash=$1 AND session_id=$2::uuid`, current[:], session.ID).Scan(&used, &now, &recentUses)
	if errors.Is(err, pgx.ErrNoRows) {
		return RefreshSession{}, ErrInvalidRefreshToken
	}
	if err != nil {
		return RefreshSession{}, err
	}
	if !session.ExpiresAt.After(now) {
		return RefreshSession{}, ErrInvalidRefreshToken
	}

	if used {
		if _, err := tx.Exec(ctx, `UPDATE auth_sessions SET revoked_at=clock_timestamp() WHERE id=$1::uuid`, session.ID); err != nil {
			return RefreshSession{}, err
		}
		// Commit revocation before returning the replay error.
		if err := tx.Commit(ctx); err != nil {
			return RefreshSession{}, err
		}
		return RefreshSession{}, ErrRefreshReplay
	}

	// A replay takes precedence over throttling so the compromised family is revoked.
	if recentUses >= 5 {
		return RefreshSession{}, ErrRefreshRateLimited
	}
	if session.ExpiresAt.Sub(now) < time.Second {
		return RefreshSession{}, ErrInvalidRefreshToken
	}
	result, err := tx.Exec(ctx, `UPDATE auth_refresh_tokens SET used_at=clock_timestamp()
        WHERE token_hash=$1 AND session_id=$2::uuid AND used_at IS NULL`, current[:], session.ID)
	if err != nil {
		return RefreshSession{}, err
	}
	if result.RowsAffected() != 1 {
		return RefreshSession{}, ErrInvalidRefreshToken
	}
	if _, err := tx.Exec(ctx, `INSERT INTO auth_refresh_tokens (token_hash,session_id) VALUES ($1,$2::uuid)`, next[:], session.ID); err != nil {
		return RefreshSession{}, err
	}

	if err := tx.Commit(ctx); err != nil {
		return RefreshSession{}, err
	}
	return session, nil
}
