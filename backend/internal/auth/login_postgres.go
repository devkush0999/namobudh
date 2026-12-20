package auth

import (
	"context"
	"errors"
	"log/slog"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type PostgresLoginRepository struct{ db *pgxpool.Pool }

func NewPostgresLoginRepository(db *pgxpool.Pool) *PostgresLoginRepository {
	return &PostgresLoginRepository{db: db}
}

// The fixed window is shared across API replicas and includes unknown emails.
// Every valid-shaped attempt counts, including successful and busy attempts.
func (r *PostgresLoginRepository) ReserveLoginAttempt(ctx context.Context, key [32]byte) (bool, error) {
	result, err := r.db.Exec(ctx, `INSERT INTO auth_login_limits (email_key,attempts,expires_at)
        VALUES ($1,1,now()+interval '5 minutes')
        ON CONFLICT (email_key) DO UPDATE SET
          attempts = CASE WHEN auth_login_limits.expires_at <= now() THEN 1 ELSE auth_login_limits.attempts+1 END,
          expires_at = CASE WHEN auth_login_limits.expires_at <= now() THEN EXCLUDED.expires_at ELSE auth_login_limits.expires_at END
        WHERE auth_login_limits.expires_at <= now() OR auth_login_limits.attempts < 10`, key[:])
	if err != nil {
		return false, err
	}
	return result.RowsAffected() == 1, nil
}

func (r *PostgresLoginRepository) FindLoginCredential(ctx context.Context, email string) (*LoginCredential, error) {
	var credential LoginCredential
	err := r.db.QueryRow(ctx, `SELECT u.password_hash,`+identityColumns+` FROM auth_users u `+primarySocialJoin+`
        WHERE u.email=$1 AND u.email_verified_at IS NOT NULL`, email).Scan(append([]any{&credential.PasswordHash}, identityFields(&credential.User)...)...)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	credential.UserID = credential.User.ID
	return &credential, nil
}

func (r *PostgresLoginRepository) CreateLoginSession(ctx context.Context, credential LoginCredential, digest [32]byte) (string, error) {
	var id string
	err := r.db.QueryRow(ctx, `WITH created AS (
        INSERT INTO auth_sessions (user_id,expires_at)
        SELECT id,now()+($4::bigint * interval '1 second') FROM auth_users
        WHERE id=$1::uuid AND suspended_at IS NULL AND password_hash=$3 AND email_verified_at IS NOT NULL
        FOR SHARE
        RETURNING id
    )
    INSERT INTO auth_refresh_tokens (token_hash,session_id)
    SELECT $2,id FROM created RETURNING session_id::text`, credential.UserID, digest[:], credential.PasswordHash, int64(RefreshTokenLifetime/time.Second)).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrInvalidCredentials
	}
	return id, err
}

func (r *PostgresLoginRepository) cleanupExpiredAuthData(ctx context.Context) (int64, error) {
	// Prune expired token histories separately to avoid a large cascading
	// delete when a session has accumulated many rotations.
	pruned, err := r.db.Exec(ctx, `WITH sessions AS MATERIALIZED (
        SELECT id FROM auth_sessions WHERE expires_at <= now()
        ORDER BY expires_at LIMIT 100 FOR UPDATE SKIP LOCKED
    ), tokens AS (
        SELECT t.token_hash FROM auth_refresh_tokens t JOIN sessions s ON s.id=t.session_id
        LIMIT 1000 FOR UPDATE OF t SKIP LOCKED
    )
    DELETE FROM auth_refresh_tokens WHERE token_hash IN (SELECT token_hash FROM tokens)`)
	if err != nil {
		return 0, err
	}
	var count int64
	err = r.db.QueryRow(ctx, `WITH expired_limits AS (
        DELETE FROM auth_login_limits WHERE email_key IN (
            SELECT email_key FROM auth_login_limits WHERE expires_at <= now()
            ORDER BY expires_at LIMIT 1000 FOR UPDATE SKIP LOCKED
        ) RETURNING 1
    ), expired_resets AS (
        DELETE FROM auth_password_resets WHERE user_id IN (
            SELECT user_id FROM auth_password_resets WHERE window_expires_at <= now() AND expires_at <= now()
            ORDER BY window_expires_at LIMIT 1000 FOR UPDATE SKIP LOCKED
        ) RETURNING 1
    ), expired_otps AS (
        DELETE FROM auth_phone_otps WHERE phone_number IN (
            SELECT phone_number FROM auth_phone_otps WHERE window_expires_at <= now() AND expires_at <= now()
            ORDER BY window_expires_at LIMIT 1000 FOR UPDATE SKIP LOCKED
        ) RETURNING 1
    ), expired_social_challenges AS (
        DELETE FROM auth_social_challenges WHERE nonce_hash IN (
            SELECT nonce_hash FROM auth_social_challenges WHERE expires_at <= now()
            ORDER BY expires_at LIMIT 1000 FOR UPDATE SKIP LOCKED
        ) RETURNING 1
    ), expired_contact_links AS (
        DELETE FROM auth_contact_links WHERE challenge_id IN (
            SELECT challenge_id FROM auth_contact_links WHERE window_expires_at <= now() AND expires_at <= now()
            ORDER BY window_expires_at LIMIT 1000 FOR UPDATE SKIP LOCKED
        ) RETURNING 1
    ), expired_contact_link_limits AS (
        DELETE FROM auth_contact_link_limits WHERE (user_id,method) IN (
            SELECT user_id,method FROM auth_contact_link_limits WHERE expires_at<=now()
            ORDER BY expires_at LIMIT 1000 FOR UPDATE SKIP LOCKED
        ) RETURNING 1
    ), expired_sessions AS (
        DELETE FROM auth_sessions WHERE id IN (
            SELECT s.id FROM auth_sessions s WHERE s.expires_at <= now()
            AND NOT EXISTS (SELECT 1 FROM auth_refresh_tokens t WHERE t.session_id=s.id)
            ORDER BY s.expires_at LIMIT 1000 FOR UPDATE OF s SKIP LOCKED
        ) RETURNING 1
    )
    SELECT (SELECT count(*) FROM expired_limits)+(SELECT count(*) FROM expired_sessions)+(SELECT count(*) FROM expired_resets)+(SELECT count(*) FROM expired_otps)+(SELECT count(*) FROM expired_social_challenges)+(SELECT count(*) FROM expired_contact_links)+(SELECT count(*) FROM expired_contact_link_limits)`).Scan(&count)
	return count + pruned.RowsAffected(), err
}

// Expired authentication data is removed in bounded batches.
func RunAuthCleanup(ctx context.Context, repo *PostgresLoginRepository, logger *slog.Logger) {
	ticker := time.NewTicker(30 * time.Second)
	defer ticker.Stop()
	for ctx.Err() == nil {
		cleanupCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
		for {
			count, err := repo.cleanupExpiredAuthData(cleanupCtx)
			if err != nil {
				if ctx.Err() == nil {
					logger.Warn("login data cleanup deferred")
				}
				break
			}
			if count == 0 || cleanupCtx.Err() != nil {
				break
			}
		}
		cancel()
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}
