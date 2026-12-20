package auth

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type PostgresPhoneOTPRepository struct{ db *pgxpool.Pool }

func NewPostgresPhoneOTPRepository(db *pgxpool.Pool) *PostgresPhoneOTPRepository {
	return &PostgresPhoneOTPRepository{db: db}
}

func (r *PostgresPhoneOTPRepository) RequestOTP(ctx context.Context, phone string) error {
	// The upsert reserves a new request or safely requeues the current code.
	// Resending never extends expiry or restores failed verification attempts.
	_, err := r.db.Exec(ctx, `INSERT INTO auth_phone_otps
        (phone_number,expires_at,requested_at,send_after,request_count,window_expires_at)
        VALUES ($1,now()+interval '5 minutes',now(),now(),1,now()+interval '24 hours')
        ON CONFLICT (phone_number) DO UPDATE SET
          challenge_id=CASE WHEN auth_phone_otps.consumed_at IS NULL AND auth_phone_otps.expires_at > now()
            THEN auth_phone_otps.challenge_id ELSE gen_random_uuid() END,
          expires_at=CASE WHEN auth_phone_otps.consumed_at IS NULL AND auth_phone_otps.expires_at > now()
            THEN auth_phone_otps.expires_at ELSE EXCLUDED.expires_at END,
          failed_attempts=CASE WHEN auth_phone_otps.consumed_at IS NULL AND auth_phone_otps.expires_at > now()
            THEN auth_phone_otps.failed_attempts ELSE 0 END,
          requested_at=now(),consumed_at=NULL,send_after=now(),delivery_attempts=0,delivery_id=NULL,
          request_count=CASE WHEN auth_phone_otps.window_expires_at <= now()
            THEN 1 ELSE auth_phone_otps.request_count+1 END,
          window_expires_at=CASE WHEN auth_phone_otps.window_expires_at <= now()
            THEN EXCLUDED.window_expires_at ELSE auth_phone_otps.window_expires_at END
        WHERE auth_phone_otps.requested_at <= now()-interval '60 seconds'
          AND (auth_phone_otps.window_expires_at <= now() OR auth_phone_otps.request_count < 5)
          AND (auth_phone_otps.failed_attempts < 5 OR auth_phone_otps.expires_at <= now() OR auth_phone_otps.consumed_at IS NOT NULL)`, phone)
	return err
}

func (r *PostgresPhoneOTPRepository) ActiveChallenge(ctx context.Context, phone string) (string, error) {
	var challenge string
	err := r.db.QueryRow(ctx, `SELECT challenge_id::text FROM auth_phone_otps
        WHERE phone_number=$1 AND consumed_at IS NULL AND expires_at > statement_timestamp() AND failed_attempts < 5`, phone).Scan(&challenge)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrInvalidOTP
	}
	return challenge, err
}

func (r *PostgresPhoneOTPRepository) ConfirmOTP(ctx context.Context, phone, challenge string, matches bool, refreshDigest [32]byte) (Principal, error) {
	tx, err := r.db.BeginTx(ctx, pgx.TxOptions{IsoLevel: pgx.ReadCommitted})
	if err != nil {
		return Principal{}, err
	}
	defer tx.Rollback(ctx)
	// This UPDATE locks and rechecks the exact challenge. Concurrent failures
	// cannot bypass the attempt limit or consume a challenge more than once.
	state, err := tx.Exec(ctx, `UPDATE auth_phone_otps SET
        failed_attempts=failed_attempts+CASE WHEN $3 THEN 0 ELSE 1 END,
        consumed_at=CASE WHEN $3 THEN clock_timestamp() ELSE consumed_at END,
        send_after=CASE WHEN $3 OR failed_attempts>=4 THEN NULL ELSE send_after END,
        delivery_id=CASE WHEN $3 OR failed_attempts>=4 THEN NULL ELSE delivery_id END
        WHERE phone_number=$1 AND challenge_id=$2::uuid AND consumed_at IS NULL
          AND expires_at > clock_timestamp() AND failed_attempts < 5`, phone, challenge, matches)
	if err != nil {
		return Principal{}, err
	}
	if state.RowsAffected() != 1 {
		return Principal{}, ErrInvalidOTP
	}
	if !matches {
		// Commit failures too, otherwise an attacker could retry indefinitely.
		if err := tx.Commit(ctx); err != nil {
			return Principal{}, err
		}
		return Principal{}, ErrInvalidOTP
	}
	var principal Principal
	// Create the account only after proof of phone possession. For subsequent
	// logins the unique phone constraint resolves to the existing account.
	err = tx.QueryRow(ctx, `INSERT INTO auth_users (phone_number,phone_verified_at,email_verified_at)
        VALUES ($1,clock_timestamp(),NULL)
        ON CONFLICT (phone_number) DO UPDATE SET phone_verified_at=EXCLUDED.phone_verified_at
        RETURNING id::text`, phone).Scan(&principal.User.ID)
	if err != nil {
		return Principal{}, err
	}
	principal.User, err = loadSessionUser(ctx, tx, principal.User.ID)
	if err != nil {
		return Principal{}, err
	}
	err = tx.QueryRow(ctx, `WITH created AS (
        INSERT INTO auth_sessions (user_id,expires_at)
        SELECT id,now()+($3::bigint*interval '1 second') FROM auth_users WHERE id=$1::uuid AND suspended_at IS NULL FOR SHARE RETURNING id
    )
    INSERT INTO auth_refresh_tokens (token_hash,session_id)
        SELECT $2,id FROM created RETURNING session_id::text`, principal.User.ID, refreshDigest[:], int64(RefreshTokenLifetime/time.Second)).Scan(&principal.SessionID)
	if errors.Is(err, pgx.ErrNoRows) {
		return Principal{}, ErrInactiveSession
	}
	if err != nil {
		return Principal{}, err
	}
	if err := tx.Commit(ctx); err != nil {
		return Principal{}, err
	}
	return principal, nil
}

func (r *PostgresPhoneOTPRepository) ClaimDelivery(ctx context.Context) (*ChallengeDelivery, error) {
	var delivery ChallengeDelivery
	err := r.db.QueryRow(ctx, `WITH candidate AS (
        SELECT phone_number FROM auth_phone_otps WHERE send_after <= now()
          AND expires_at > now() AND consumed_at IS NULL AND delivery_attempts < 5 AND failed_attempts < 5
        ORDER BY send_after LIMIT 1 FOR UPDATE SKIP LOCKED
    )
    UPDATE auth_phone_otps o SET send_after=now()+interval '30 seconds',
        delivery_attempts=o.delivery_attempts+1,delivery_id=gen_random_uuid()
    FROM candidate WHERE o.phone_number=candidate.phone_number
    RETURNING o.phone_number,o.challenge_id::text,o.delivery_id::text`).Scan(&delivery.Destination, &delivery.ChallengeID, &delivery.LeaseID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &delivery, nil
}
func (r *PostgresPhoneOTPRepository) AcknowledgeDelivery(ctx context.Context, delivery ChallengeDelivery) error {
	_, err := r.db.Exec(ctx, `UPDATE auth_phone_otps SET send_after=NULL,delivery_id=NULL
        WHERE phone_number=$1 AND challenge_id=$2::uuid AND delivery_id=$3::uuid`, delivery.Destination, delivery.ChallengeID, delivery.LeaseID)
	return err
}
