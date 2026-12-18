package auth

import (
	"context"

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
 VALUES ($1,$2,now()+interval '24 hours')
 ON CONFLICT (email) DO UPDATE SET
   id=gen_random_uuid(),
   password_hash=EXCLUDED.password_hash,
   created_at=now(),
   expires_at=EXCLUDED.expires_at
 WHERE auth_registrations.expires_at <= now()`, email, passwordHash)
	return err
}
