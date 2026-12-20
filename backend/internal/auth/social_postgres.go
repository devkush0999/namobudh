package auth

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type PostgresSocialRepository struct{ db *pgxpool.Pool }

func NewPostgresSocialRepository(db *pgxpool.Pool) *PostgresSocialRepository {
	return &PostgresSocialRepository{db: db}
}

func (r *PostgresSocialRepository) CreateChallenge(ctx context.Context, provider string, digest [32]byte) error {
	_, err := r.db.Exec(ctx, `INSERT INTO auth_social_challenges (nonce_hash,provider,expires_at)
        VALUES ($1,$2,now()+($3::bigint*interval '1 second'))`, digest[:], provider, int64(SocialChallengeLifetime/time.Second))
	return err
}

func (r *PostgresSocialRepository) SignIn(ctx context.Context, identity SocialIdentity, nonce, refreshDigest [32]byte) (Principal, error) {
	tx, err := r.db.BeginTx(ctx, pgx.TxOptions{IsoLevel: pgx.ReadCommitted})
	if err != nil {
		return Principal{}, err
	}
	defer tx.Rollback(ctx)
	consumed, err := tx.Exec(ctx, `UPDATE auth_social_challenges SET consumed_at=clock_timestamp()
        WHERE nonce_hash=$1 AND provider=$2 AND consumed_at IS NULL AND expires_at>clock_timestamp()`, nonce[:], identity.Provider)
	if err != nil {
		return Principal{}, err
	}
	if consumed.RowsAffected() != 1 {
		return Principal{}, ErrInvalidSocialChallenge
	}

	// Serialize first sign-ins for the same provider subject, including
	// requests with different nonces. The lock is released on commit/rollback.
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended($1,0))`, "namo-social-subject:"+identity.Provider+":"+identity.Subject); err != nil {
		return Principal{}, err
	}

	var principal Principal
	err = tx.QueryRow(ctx, `SELECT u.id::text,COALESCE(u.email,''),u.email_verified_at IS NOT NULL,
        COALESCE(u.phone_number,''),u.phone_verified_at IS NOT NULL,
        i.provider,COALESCE(i.provider_email,''),i.email_verified
        FROM auth_social_identities i JOIN auth_users u ON u.id=i.user_id
        WHERE i.provider=$1 AND i.subject=$2 FOR UPDATE OF i`, identity.Provider, identity.Subject).
		Scan(&principal.User.ID, &principal.User.Email, &principal.User.EmailVerified, &principal.User.PhoneNumber, &principal.User.PhoneVerified,
			&principal.User.SocialProvider, &principal.User.SocialEmail, &principal.User.SocialEmailVerified)
	if errors.Is(err, pgx.ErrNoRows) {
		// A claimed email is metadata; it is never used to silently take
		// ownership of a local-password or different social account.
		if identity.EmailVerified && identity.Email != "" {
			if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended($1,0))`, "namo-social-email:"+identity.Email); err != nil {
				return Principal{}, err
			}
			var exists bool
			if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM auth_users WHERE email=$1 AND email_verified_at IS NOT NULL)
                 OR EXISTS (SELECT 1 FROM auth_social_identities WHERE provider_email=$1 AND email_verified)`, identity.Email).Scan(&exists); err != nil {
				return Principal{}, err
			}
			if exists {
				return Principal{}, ErrAccountLinkRequired
			}
		}
		if err := tx.QueryRow(ctx, `INSERT INTO auth_users (email_verified_at,social_verified_at)
            VALUES (NULL,clock_timestamp()) RETURNING id::text`).Scan(&principal.User.ID); err != nil {
			return Principal{}, err
		}
		if _, err := tx.Exec(ctx, `INSERT INTO auth_social_identities (provider,subject,user_id,provider_email,email_verified)
            VALUES ($1,$2,$3::uuid,NULLIF($4,''),$5)`, identity.Provider, identity.Subject, principal.User.ID, identity.Email, identity.EmailVerified); err != nil {
			return Principal{}, err
		}
		principal.User.SocialProvider = identity.Provider
		principal.User.SocialEmail = identity.Email
		principal.User.SocialEmailVerified = identity.EmailVerified
	} else if err != nil {
		return Principal{}, err
	} else {
		if _, err := tx.Exec(ctx, `UPDATE auth_social_identities SET last_login_at=clock_timestamp()
            WHERE provider=$1 AND subject=$2`, identity.Provider, identity.Subject); err != nil {
			return Principal{}, err
		}
	}

	err = tx.QueryRow(ctx, `WITH created AS (
        INSERT INTO auth_sessions (user_id,expires_at)
        VALUES ($1::uuid,now()+($3::bigint*interval '1 second')) RETURNING id
    )
    INSERT INTO auth_refresh_tokens (token_hash,session_id)
        SELECT $2,id FROM created RETURNING session_id::text`, principal.User.ID, refreshDigest[:], int64(RefreshTokenLifetime/time.Second)).Scan(&principal.SessionID)
	if err != nil {
		return Principal{}, err
	}
	if err := tx.Commit(ctx); err != nil {
		return Principal{}, err
	}
	return principal, nil
}
