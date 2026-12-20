package auth

import (
	"context"
	"errors"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

type PostgresAccountLinkRepository struct{ db *pgxpool.Pool }

func NewPostgresAccountLinkRepository(db *pgxpool.Pool) *PostgresAccountLinkRepository {
	return &PostgresAccountLinkRepository{db: db}
}

// Lock user first, then owning session to coordinate password reset, logout
// and other credential mutations. Session creation time is proof of recent
// sign-in; rotating an access token cannot extend this security window.
func lockLinkSession(ctx context.Context, tx pgx.Tx, owner SessionIdentity) error {
	var user string
	err := tx.QueryRow(ctx, `SELECT id::text FROM auth_users WHERE id=$1::uuid FOR UPDATE`, owner.UserID).Scan(&user)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrInactiveSession
	}
	if err != nil {
		return err
	}
	var recent bool
	err = tx.QueryRow(ctx, `SELECT created_at > clock_timestamp()-interval '15 minutes' FROM auth_sessions
        WHERE id=$1::uuid AND user_id=$2::uuid AND revoked_at IS NULL AND expires_at>clock_timestamp()
        FOR SHARE`, owner.SessionID, owner.UserID).Scan(&recent)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrInactiveSession
	}
	if err != nil {
		return err
	}
	if !recent {
		return ErrRecentSignInRequired
	}
	return nil
}

func (r *PostgresAccountLinkRepository) List(ctx context.Context, userID string) ([]LinkedAccount, error) {
	rows, err := r.db.Query(ctx, `SELECT 'email',email,email_verified_at FROM auth_users WHERE id=$1::uuid AND email_verified_at IS NOT NULL
        UNION ALL SELECT 'phone',phone_number,phone_verified_at FROM auth_users WHERE id=$1::uuid AND phone_verified_at IS NOT NULL
        UNION ALL SELECT provider,COALESCE(provider_email,''),created_at FROM auth_social_identities WHERE user_id=$1::uuid
        ORDER BY 1`, userID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, func(row pgx.CollectableRow) (LinkedAccount, error) {
		var account LinkedAccount
		err := row.Scan(&account.Method, &account.Identifier, &account.LinkedAt)
		return account, err
	})
}

func contactVacant(ctx context.Context, tx pgx.Tx, userID, method string) error {
	var vacant bool
	err := tx.QueryRow(ctx, `SELECT CASE WHEN $2='phone' THEN phone_number IS NULL ELSE email IS NULL END FROM auth_users WHERE id=$1::uuid`, userID, method).Scan(&vacant)
	if err != nil {
		return err
	}
	if !vacant {
		return ErrLinkConflict
	}
	return nil
}

func (r *PostgresAccountLinkRepository) RequestContact(ctx context.Context, owner SessionIdentity, method, dest string) error {
	tx, err := r.db.BeginTx(ctx, pgx.TxOptions{IsoLevel: pgx.ReadCommitted})
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	if err := lockLinkSession(ctx, tx, owner); err != nil {
		return err
	}
	if err := contactVacant(ctx, tx, owner.UserID, method); err != nil {
		return err
	}
	// The destination key shares resend and daily limits across all accounts.
	// A new user/session binding rotates the challenge, never shares a code.
	queued, err := tx.Exec(ctx, `INSERT INTO auth_contact_links
        (method,destination,user_id,session_id,requested_at,expires_at,send_after,request_count,window_expires_at)
        VALUES ($1,$2,$3::uuid,$4::uuid,now(),now()+CASE WHEN $1='phone' THEN interval '5 minutes' ELSE interval '15 minutes' END,now(),1,now()+interval '24 hours')
        ON CONFLICT (method,destination) DO UPDATE SET
          challenge_id=CASE WHEN auth_contact_links.session_id=EXCLUDED.session_id AND auth_contact_links.consumed_at IS NULL AND auth_contact_links.expires_at>now()
            THEN auth_contact_links.challenge_id ELSE gen_random_uuid() END,
          expires_at=CASE WHEN auth_contact_links.session_id=EXCLUDED.session_id AND auth_contact_links.consumed_at IS NULL AND auth_contact_links.expires_at>now()
            THEN auth_contact_links.expires_at ELSE EXCLUDED.expires_at END,
          failed_attempts=CASE WHEN auth_contact_links.session_id=EXCLUDED.session_id AND auth_contact_links.consumed_at IS NULL AND auth_contact_links.expires_at>now()
            THEN auth_contact_links.failed_attempts ELSE 0 END,
          user_id=EXCLUDED.user_id,session_id=EXCLUDED.session_id,requested_at=now(),consumed_at=NULL,send_after=now(),delivery_id=NULL,delivery_attempts=0,
          request_count=CASE WHEN auth_contact_links.window_expires_at<=now() THEN 1 ELSE auth_contact_links.request_count+1 END,
          window_expires_at=CASE WHEN auth_contact_links.window_expires_at<=now() THEN EXCLUDED.window_expires_at ELSE auth_contact_links.window_expires_at END
        WHERE auth_contact_links.requested_at<=now()-interval '60 seconds'
          AND (auth_contact_links.window_expires_at<=now() OR auth_contact_links.request_count<5)
          AND (auth_contact_links.failed_attempts<5 OR auth_contact_links.expires_at<=now() OR auth_contact_links.consumed_at IS NOT NULL)`, method, dest, owner.UserID, owner.SessionID)
	if err != nil {
		return err
	}
	if queued.RowsAffected() == 1 {
		budget, err := tx.Exec(ctx, `INSERT INTO auth_contact_link_limits (user_id,method,requests,expires_at)
            VALUES ($1::uuid,$2,1,now()+interval '24 hours')
            ON CONFLICT (user_id,method) DO UPDATE SET
            requests=CASE WHEN auth_contact_link_limits.expires_at<=now() THEN 1 ELSE auth_contact_link_limits.requests+1 END,
            expires_at=CASE WHEN auth_contact_link_limits.expires_at<=now() THEN EXCLUDED.expires_at ELSE auth_contact_link_limits.expires_at END
            WHERE auth_contact_link_limits.expires_at<=now() OR auth_contact_link_limits.requests<5`, owner.UserID, method)
		if err != nil {
			return err
		}
		if budget.RowsAffected() == 0 {
			// Preserve the generic acknowledgement, but roll back the queued send.
			return nil
		}
	}
	return tx.Commit(ctx)
}
func (r *PostgresAccountLinkRepository) ContactChallenge(ctx context.Context, owner SessionIdentity, method, dest string) (string, error) {
	var challenge string
	err := r.db.QueryRow(ctx, `SELECT challenge_id::text FROM auth_contact_links
        WHERE method=$1 AND destination=$2 AND user_id=$3::uuid AND session_id=$4::uuid
        AND consumed_at IS NULL AND expires_at>statement_timestamp() AND failed_attempts<5`, method, dest, owner.UserID, owner.SessionID).Scan(&challenge)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrInvalidLinkChallenge
	}
	return challenge, err
}
func (r *PostgresAccountLinkRepository) CompleteContact(ctx context.Context, owner SessionIdentity, method, dest, challenge string, matches bool, passwordHash string) error {
	tx, err := r.db.BeginTx(ctx, pgx.TxOptions{IsoLevel: pgx.ReadCommitted})
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	if err := lockLinkSession(ctx, tx, owner); err != nil {
		return err
	}
	if err := contactVacant(ctx, tx, owner.UserID, method); err != nil {
		return err
	}
	updated, err := tx.Exec(ctx, `UPDATE auth_contact_links SET
        failed_attempts=failed_attempts+CASE WHEN $6 THEN 0 ELSE 1 END,
        consumed_at=CASE WHEN $6 THEN clock_timestamp() ELSE consumed_at END,
        send_after=CASE WHEN $6 OR failed_attempts>=4 THEN NULL ELSE send_after END,
        delivery_id=CASE WHEN $6 OR failed_attempts>=4 THEN NULL ELSE delivery_id END
        WHERE method=$1 AND destination=$2 AND user_id=$3::uuid AND session_id=$4::uuid AND challenge_id=$5::uuid
        AND consumed_at IS NULL AND expires_at>clock_timestamp() AND failed_attempts<5`, method, dest, owner.UserID, owner.SessionID, challenge, matches)
	if err != nil {
		return err
	}
	if updated.RowsAffected() != 1 {
		return ErrInvalidLinkChallenge
	}
	if !matches {
		if err := tx.Commit(ctx); err != nil {
			return err
		}
		return ErrInvalidLinkChallenge
	}
	if method == "phone" {
		_, err = tx.Exec(ctx, `UPDATE auth_users SET phone_number=$2,phone_verified_at=clock_timestamp() WHERE id=$1::uuid`, owner.UserID, dest)
	} else {
		_, err = tx.Exec(ctx, `UPDATE auth_users SET email=$2,password_hash=$3,email_verified_at=clock_timestamp() WHERE id=$1::uuid`, owner.UserID, dest, passwordHash)
	}
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == "23505" {
		return ErrLinkConflict
	}
	if err != nil {
		return err
	}
	return tx.Commit(ctx)
}

func (r *PostgresAccountLinkRepository) CreateSocialLinkChallenge(ctx context.Context, owner SessionIdentity, provider string, digest [32]byte) error {
	tx, err := r.db.BeginTx(ctx, pgx.TxOptions{IsoLevel: pgx.ReadCommitted})
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	if err := lockLinkSession(ctx, tx, owner); err != nil {
		return err
	}
	var exists bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM auth_social_identities WHERE user_id=$1::uuid AND provider=$2)`, owner.UserID, provider).Scan(&exists); err != nil {
		return err
	}
	if exists {
		return ErrLinkConflict
	}
	if _, err := tx.Exec(ctx, `INSERT INTO auth_social_challenges (nonce_hash,provider,expires_at,link_user_id,link_session_id)
        VALUES ($1,$2,now()+interval '5 minutes',$3::uuid,$4::uuid)`, digest[:], provider, owner.UserID, owner.SessionID); err != nil {
		return err
	}
	return tx.Commit(ctx)
}
func (r *PostgresAccountLinkRepository) CompleteSocialLink(ctx context.Context, owner SessionIdentity, identity SocialIdentity, digest [32]byte) error {
	tx, err := r.db.BeginTx(ctx, pgx.TxOptions{IsoLevel: pgx.ReadCommitted})
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)
	// Same subject advisory lock as social sign-in, before locking the user.
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended($1,0))`, "namo-social-subject:"+identity.Provider+":"+identity.Subject); err != nil {
		return err
	}
	if err := lockLinkSession(ctx, tx, owner); err != nil {
		return err
	}
	consumed, err := tx.Exec(ctx, `UPDATE auth_social_challenges SET consumed_at=clock_timestamp()
        WHERE nonce_hash=$1 AND provider=$2 AND link_user_id=$3::uuid AND link_session_id=$4::uuid
        AND consumed_at IS NULL AND expires_at>clock_timestamp()`, digest[:], identity.Provider, owner.UserID, owner.SessionID)
	if err != nil {
		return err
	}
	if consumed.RowsAffected() != 1 {
		return ErrInvalidLinkChallenge
	}
	var alreadyLinked bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS(SELECT 1 FROM auth_social_identities WHERE user_id=$1::uuid AND provider=$2)`, owner.UserID, identity.Provider).Scan(&alreadyLinked); err != nil {
		return err
	}
	if alreadyLinked {
		return ErrLinkConflict
	}
	inserted, err := tx.Exec(ctx, `INSERT INTO auth_social_identities (provider,subject,user_id,provider_email,email_verified)
        VALUES ($1,$2,$3::uuid,NULLIF($4,''),$5) ON CONFLICT DO NOTHING`, identity.Provider, identity.Subject, owner.UserID, identity.Email, identity.EmailVerified)
	if err != nil {
		return err
	}
	if inserted.RowsAffected() != 1 {
		return ErrLinkConflict
	}
	if _, err := tx.Exec(ctx, `UPDATE auth_users SET social_verified_at=COALESCE(social_verified_at,clock_timestamp()) WHERE id=$1::uuid`, owner.UserID); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

type ContactLinkQueue struct {
	db     *pgxpool.Pool
	method string
}

func NewContactLinkQueue(db *pgxpool.Pool, method string) *ContactLinkQueue {
	return &ContactLinkQueue{db: db, method: method}
}
func (q *ContactLinkQueue) ClaimDelivery(ctx context.Context) (*ChallengeDelivery, error) {
	var d ChallengeDelivery
	err := q.db.QueryRow(ctx, `WITH candidate AS (
            SELECT l.challenge_id FROM auth_contact_links l JOIN auth_sessions s ON s.id=l.session_id AND s.user_id=l.user_id
            WHERE l.method=$1 AND l.send_after<=now() AND l.expires_at>now() AND l.consumed_at IS NULL
            AND l.failed_attempts<5 AND l.delivery_attempts<5 AND s.revoked_at IS NULL AND s.expires_at>now()
            ORDER BY l.send_after LIMIT 1 FOR UPDATE OF l SKIP LOCKED
        )
        UPDATE auth_contact_links l SET send_after=now()+interval '30 seconds',delivery_attempts=l.delivery_attempts+1,delivery_id=gen_random_uuid()
        FROM candidate WHERE l.challenge_id=candidate.challenge_id
        RETURNING l.destination,l.challenge_id::text,l.delivery_id::text`, q.method).Scan(&d.Destination, &d.ChallengeID, &d.LeaseID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &d, nil
}
func (q *ContactLinkQueue) AcknowledgeDelivery(ctx context.Context, d ChallengeDelivery) error {
	_, err := q.db.Exec(ctx, `UPDATE auth_contact_links SET send_after=NULL,delivery_id=NULL
        WHERE method=$1 AND destination=$2 AND challenge_id=$3::uuid AND delivery_id=$4::uuid`, q.method, d.Destination, d.ChallengeID, d.LeaseID)
	return err
}
