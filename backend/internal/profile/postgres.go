package profile

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type PostgresRepository struct{ db *pgxpool.Pool }

func NewPostgresRepository(db *pgxpool.Pool) *PostgresRepository { return &PostgresRepository{db: db} }

func scanProfile(row pgx.Row) (Profile, error) {
	var p Profile
	err := row.Scan(&p.UserID, &p.DisplayName, &p.Profession, &p.Interests, &p.District, &p.Village, &p.Language, &p.UpdatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return Profile{}, ErrProfileUnavailable
	}
	return p, err
}
func (r *PostgresRepository) Get(ctx context.Context, userID string) (Profile, error) {
	// Lazy defaults support all existing accounts without a migration backfill.
	return scanProfile(r.db.QueryRow(ctx, `SELECT u.id::text,COALESCE(p.display_name,''),COALESCE(p.profession,''),
        COALESCE(p.interests,''),COALESCE(p.district,''),COALESCE(p.village,''),COALESCE(p.language,'mr'),COALESCE(p.updated_at,u.created_at)
        FROM auth_users u LEFT JOIN user_profiles p ON p.user_id=u.id WHERE u.id=$1::uuid`, userID))
}
func (r *PostgresRepository) Patch(ctx context.Context, userID string, p Patch) (Profile, error) {
	// Merge individual fields inside the row update so concurrent PATCH
	// requests touching different fields cannot overwrite each other.
	return scanProfile(r.db.QueryRow(ctx, `INSERT INTO user_profiles (user_id,display_name,profession,interests,district,village,language)
        SELECT id,COALESCE($2::text,''),COALESCE($3::text,''),COALESCE($4::text,''),COALESCE($5::text,''),COALESCE($6::text,''),COALESCE($7::text,'mr')
        FROM auth_users WHERE id=$1::uuid
        ON CONFLICT (user_id) DO UPDATE SET
        display_name=COALESCE($2,user_profiles.display_name),profession=COALESCE($3,user_profiles.profession),
        interests=COALESCE($4,user_profiles.interests),district=COALESCE($5,user_profiles.district),
        village=COALESCE($6,user_profiles.village),language=COALESCE($7,user_profiles.language),updated_at=clock_timestamp()
        RETURNING user_id::text,display_name,profession,interests,district,village,language,updated_at`,
		userID, p.DisplayName, p.Profession, p.Interests, p.District, p.Village, p.Language))
}
