package auth

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type PostgresRegistrationRepository struct {
	db *pgxpool.Pool
}

func NewPostgresRegistrationRepository(db *pgxpool.Pool) *PostgresRegistrationRepository {
	return &PostgresRegistrationRepository{db: db}
}

func (r *PostgresRegistrationRepository) CreatePending(ctx context.Context, email, passwordHash string) error {
	// A fresh duplicate receives the same response and cannot overwrite the
	// pending registration. Expired registrations may be started again.
	_, err := r.db.Exec(ctx, `INSERT INTO auth_registrations (email,password_hash,expires_at)
 SELECT $1,$2,now()+interval '24 hours'
 WHERE NOT EXISTS (SELECT 1 FROM auth_users WHERE email=$1)
 ON CONFLICT (email) DO UPDATE SET
   id=gen_random_uuid(),
   password_hash=EXCLUDED.password_hash,
   created_at=now(),
   expires_at=EXCLUDED.expires_at,
   verification_id=NULL, verification_expires_at=NULL, verification_requested_at=NULL,
   verification_send_after=NULL, verification_attempts=0, verification_request_count=0, verification_delivery_id=NULL
 WHERE auth_registrations.expires_at <= now()`, email, passwordHash)
	return err
}

// Requests for absent, already verified, expired, or recently requested
// accounts have the same successful result. A resend reuses an unexpired token.
func (r *PostgresRegistrationRepository) RequestVerification(ctx context.Context, email string) error {
	_, err := r.db.Exec(ctx, `UPDATE auth_registrations SET
        verification_id = CASE WHEN verification_expires_at > now() THEN verification_id ELSE gen_random_uuid() END,
        verification_expires_at = CASE WHEN verification_expires_at > now() THEN verification_expires_at ELSE least(now()+interval '15 minutes', expires_at) END,
        verification_requested_at = now(), verification_send_after = now(),
        verification_attempts = 0, verification_delivery_id = NULL,
        verification_request_count = verification_request_count + 1
        WHERE email=$1 AND expires_at > now()
        AND verification_request_count < 5
        AND (verification_requested_at IS NULL OR verification_requested_at <= now()-interval '60 seconds')
        AND NOT EXISTS (SELECT 1 FROM auth_users WHERE email=$1)`, email)
	return err
}

func (r *PostgresRegistrationRepository) VerificationPending(ctx context.Context, email, challengeID string) (bool, error) {
	var exists bool
	err := r.db.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM auth_registrations
        WHERE email=$1 AND verification_id=$2::uuid AND verification_expires_at > now() AND expires_at > now())`, email, challengeID).Scan(&exists)
	return exists, err
}

func (r *PostgresRegistrationRepository) ConfirmVerification(ctx context.Context, email, challengeID, passwordHash string) (string, error) {
	var userID string
	// Deleting the matching challenge and creating the account are atomic.
	// Concurrent confirmations cannot consume the same challenge twice.
	err := r.db.QueryRow(ctx, `WITH consumed AS (
        DELETE FROM auth_registrations
        WHERE email=$1 AND verification_id=$2::uuid
        AND verification_expires_at > now() AND expires_at > now()
        RETURNING email
    )
    INSERT INTO auth_users (email,password_hash)
    SELECT email,$3 FROM consumed
    ON CONFLICT (email) DO NOTHING RETURNING id::text`, email, challengeID, passwordHash).Scan(&userID)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrInvalidVerification
	}
	return userID, err
}

func (r *PostgresRegistrationRepository) ClaimVerificationEmail(ctx context.Context) (*VerificationDelivery, error) {
	var delivery VerificationDelivery
	err := r.db.QueryRow(ctx, `WITH candidate AS (
        SELECT id FROM auth_registrations
        WHERE verification_send_after <= now()
        AND verification_expires_at > now() AND expires_at > now()
        AND verification_attempts < 5
        ORDER BY verification_send_after LIMIT 1 FOR UPDATE SKIP LOCKED
    )
    UPDATE auth_registrations AS r SET
        verification_send_after=now()+interval '30 seconds',
        verification_attempts=r.verification_attempts+1,
        verification_delivery_id=gen_random_uuid()
    FROM candidate WHERE r.id=candidate.id
    RETURNING r.email,r.verification_id::text,r.verification_delivery_id::text`).Scan(&delivery.Email, &delivery.ChallengeID, &delivery.LeaseID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &delivery, nil
}

func (r *PostgresRegistrationRepository) AcknowledgeVerificationEmail(ctx context.Context, delivery VerificationDelivery) error {
	_, err := r.db.Exec(ctx, `UPDATE auth_registrations
        SET verification_send_after=NULL,verification_delivery_id=NULL
        WHERE email=$1 AND verification_id=$2::uuid AND verification_delivery_id=$3::uuid`, delivery.Email, delivery.ChallengeID, delivery.LeaseID)
	return err
}
