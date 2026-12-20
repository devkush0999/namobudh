package profile

import (
	"context"
	"errors"
	"fmt"
	"os"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

func str(value string) *string { return &value }

func TestProfileValidation(t *testing.T) {
	s := NewService(nil)
	for _, patch := range []Patch{{}, {DisplayName: str("  ")}, {Language: str("hi")}, {Interests: str(strings.Repeat("म", 91))}, {Profession: str("bad\x00value")}} {
		if _, err := s.Update(context.Background(), "user-id", patch); !errors.Is(err, ErrInvalidProfile) {
			t.Fatal("invalid patch accepted")
		}
	}
}

func TestPostgresProfilePartialPatch(t *testing.T) {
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
	var id, other string
	prefix := fmt.Sprintf("profile-%d", time.Now().UnixNano())
	for index, target := range []*string{&id, &other} {
		if err := pool.QueryRow(ctx, "INSERT INTO auth_users (email,password_hash) VALUES ($1,'test-only') RETURNING id::text", fmt.Sprintf("%s-%d@example.org", prefix, index)).Scan(target); err != nil {
			t.Fatal(err)
		}
		defer pool.Exec(context.Background(), "DELETE FROM auth_users WHERE id=$1::uuid", *target)
	}
	svc := NewService(NewPostgresRepository(pool))
	defaults, err := svc.Get(ctx, id)
	if err != nil || defaults.UserID != id || defaults.DisplayName != "" || defaults.Language != "mr" {
		t.Fatal("existing account profile defaults missing")
	}
	first, err := svc.Update(ctx, id, Patch{DisplayName: str("  नमो बुद्ध  "), Profession: str("Developer"), Language: str("en")})
	if err != nil || first.DisplayName != "नमो बुद्ध" || first.Profession != "Developer" || first.Language != "en" {
		t.Fatalf("initial patch failed: %v", err)
	}
	var wg sync.WaitGroup
	for _, patch := range []Patch{{District: str("Nagpur")}, {Village: str("Sonegaon")}, {Interests: str("Education")}} {
		wg.Go(func() {
			if _, err := svc.Update(ctx, id, patch); err != nil {
				t.Error(err)
			}
		})
	}
	wg.Wait()
	actual, err := svc.Get(ctx, id)
	if err != nil || actual.District != "Nagpur" || actual.Village != "Sonegaon" || actual.Interests != "Education" || actual.DisplayName != first.DisplayName || actual.Language != "en" {
		t.Fatal("concurrent patches lost fields")
	}
	if _, err := svc.Update(ctx, id, Patch{Profession: str("")}); err != nil {
		t.Fatal(err)
	}
	if got, err := svc.Get(ctx, id); err != nil || got.Profession != "" || got.DisplayName != "नमो बुद्ध" {
		t.Fatal("optional field clear failed")
	}
	if untouched, err := svc.Get(ctx, other); err != nil || untouched.DisplayName != "" || untouched.District != "" {
		t.Fatal("another user's profile was affected")
	}
}
