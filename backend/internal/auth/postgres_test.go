package auth

import (
	"context"
	"fmt"
	"os"
	"sync"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

func TestPostgresRegistration(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("set TEST_DATABASE_URL to a dedicated migrated test database")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	repo := NewPostgresRegistrationRepository(pool)
	email := fmt.Sprintf("integration-%d@example.org", time.Now().UnixNano())
	defer pool.Exec(context.Background(), "DELETE FROM auth_registrations WHERE email=$1", email)
	if err := repo.CreatePending(ctx, email, "initial hash"); err != nil {
		t.Fatal(err)
	}
	var wg sync.WaitGroup
	for i := 0; i < 10; i++ {
		wg.Go(func() {
			if err := repo.CreatePending(ctx, email, "duplicate hash"); err != nil {
				t.Error(err)
			}
		})
	}
	wg.Wait()
	var count int
	var hash, id string
	if err := pool.QueryRow(ctx, "SELECT count(*),min(password_hash),min(id::text) FROM auth_registrations WHERE email=$1", email).Scan(&count, &hash, &id); err != nil {
		t.Fatal(err)
	}
	if count != 1 || hash != "initial hash" {
		t.Fatalf("duplicate modified pending registration")
	}
	if _, err := pool.Exec(ctx, "UPDATE auth_registrations SET created_at=now()-interval '48 hours',expires_at=now()-interval '24 hours' WHERE email=$1", email); err != nil {
		t.Fatal(err)
	}
	if err := repo.CreatePending(ctx, email, "new hash"); err != nil {
		t.Fatal(err)
	}
	var newID string
	if err := pool.QueryRow(ctx, "SELECT password_hash,id::text FROM auth_registrations WHERE email=$1", email).Scan(&hash, &newID); err != nil {
		t.Fatal(err)
	}
	if hash != "new hash" || newID == id {
		t.Fatal("expired registration was not replaced")
	}
}
