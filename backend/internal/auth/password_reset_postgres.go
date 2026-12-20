package auth

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type PostgresPasswordResetRepository struct{ db *pgxpool.Pool }

func NewPostgresPasswordResetRepository(db *pgxpool.Pool) *PostgresPasswordResetRepository {
	return &PostgresPasswordResetRepository{db: db}
}

func (r *PostgresPasswordResetRepository) RequestReset(ctx context.Context, email string) error {
	// User lock precedes reset-row lock, matching the reset transaction.
	// Unknown, throttled and verified accounts all receive the same response.
	_, err := r.db.Exec(ctx, `WITH account AS (
        SELECT id FROM auth_users WHERE email=$1 AND email_verified_at IS NOT NULL FOR SHARE
    )
    INSERT INTO auth_password_resets (user_id,expires_at,requested_at,send_after,request_count,window_expires_at)
    SELECT id,now()+interval '15 minutes',now(),now(),1,now()+interval '24 hours' FROM account
    ON CONFLICT (user_id) DO UPDATE SET
        challenge_id=CASE WHEN auth_password_resets.consumed_at IS NULL AND auth_password_resets.expires_at > now()
            THEN auth_password_resets.challenge_id ELSE gen_random_uuid() END,
        expires_at=CASE WHEN auth_password_resets.consumed_at IS NULL AND auth_password_resets.expires_at > now()
            THEN auth_password_resets.expires_at ELSE EXCLUDED.expires_at END,
        requested_at=now(),consumed_at=NULL,send_after=now(),delivery_attempts=0,delivery_id=NULL,
        request_count=CASE WHEN auth_password_resets.window_expires_at <= now()
            THEN 1 ELSE auth_password_resets.request_count+1 END,
        window_expires_at=CASE WHEN auth_password_resets.window_expires_at <= now()
            THEN EXCLUDED.window_expires_at ELSE auth_password_resets.window_expires_at END
    WHERE auth_password_resets.requested_at <= now()-interval '60 seconds'
      AND (auth_password_resets.window_expires_at <= now() OR auth_password_resets.request_count < 5)`, email)
	return err
}

func (r *PostgresPasswordResetRepository) ResetPending(ctx context.Context, email, challenge string) (bool, error) {
	var pending bool
	err := r.db.QueryRow(ctx, `SELECT EXISTS (
        SELECT 1 FROM auth_password_resets r JOIN auth_users u ON u.id=r.user_id
        WHERE u.email=$1 AND r.challenge_id=$2::uuid AND r.consumed_at IS NULL
          AND r.expires_at > statement_timestamp() AND u.email_verified_at IS NOT NULL)`, email, challenge).Scan(&pending)
	return pending, err
}

func (r *PostgresPasswordResetRepository) ResetPassword(ctx context.Context, email, challenge, passwordHash string) error {
	tx, err := r.db.BeginTx(ctx, pgx.TxOptions{IsoLevel: pgx.ReadCommitted})
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	// Login takes FOR SHARE while creating a session. Lock the user first
	// so an old-password login either precedes revocation or fails its recheck.
	var userID string
	err = tx.QueryRow(ctx, `SELECT id::text FROM auth_users
        WHERE email=$1 AND email_verified_at IS NOT NULL FOR UPDATE`, email).Scan(&userID)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrInvalidResetToken
	}
	if err != nil {
		return err
	}
	result, err := tx.Exec(ctx, `UPDATE auth_password_resets SET
        consumed_at=clock_timestamp(),send_after=NULL,delivery_id=NULL
        WHERE user_id=$1::uuid AND challenge_id=$2::uuid AND consumed_at IS NULL
          AND expires_at > clock_timestamp()`, userID, challenge)
	if err != nil {
		return err
	}
	if result.RowsAffected() != 1 {
		return ErrInvalidResetToken
	}
	if _, err := tx.Exec(ctx, `UPDATE auth_users SET password_hash=$2 WHERE id=$1::uuid`, userID, passwordHash); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `UPDATE auth_sessions SET revoked_at=clock_timestamp()
        WHERE user_id=$1::uuid AND revoked_at IS NULL`, userID); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (r *PostgresPasswordResetRepository) ClaimDelivery(ctx context.Context) (*ChallengeDelivery, error) {
	var delivery ChallengeDelivery
	err := r.db.QueryRow(ctx, `WITH candidate AS (
        SELECT r.user_id,u.email FROM auth_password_resets r JOIN auth_users u ON u.id=r.user_id
        WHERE r.send_after <= now() AND r.expires_at > now() AND r.consumed_at IS NULL
          AND r.delivery_attempts < 5 AND u.email_verified_at IS NOT NULL
        ORDER BY r.send_after LIMIT 1 FOR UPDATE OF r SKIP LOCKED
    )
    UPDATE auth_password_resets r SET send_after=now()+interval '30 seconds',
        delivery_attempts=r.delivery_attempts+1,delivery_id=gen_random_uuid()
    FROM candidate WHERE r.user_id=candidate.user_id
    RETURNING candidate.email,r.challenge_id::text,r.delivery_id::text`).Scan(&delivery.Destination, &delivery.ChallengeID, &delivery.LeaseID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &delivery, nil
}
func (r *PostgresPasswordResetRepository) AcknowledgeDelivery(ctx context.Context, delivery ChallengeDelivery) error {
	_, err := r.db.Exec(ctx, `UPDATE auth_password_resets SET send_after=NULL,delivery_id=NULL
        WHERE challenge_id=$1::uuid AND delivery_id=$2::uuid`, delivery.ChallengeID, delivery.LeaseID)
	return err
}
