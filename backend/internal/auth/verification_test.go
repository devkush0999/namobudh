package auth

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"os"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

func TestVerificationTokens(t *testing.T) {
	tokens := NewVerificationTokens(bytes.Repeat([]byte{7}, 32))
	email := "owner@example.org"
	id := "8d64614b-74c5-43a5-b8b4-c443e6facb15"
	token := tokens.Issue(email, id)
	if actual, ok := tokens.challenge(email, token); !ok || actual != id {
		t.Fatal("valid token rejected")
	}
	for _, input := range []struct{ email, token string }{
		{"other@example.org", token},
		{email, token + "a"},
		{email, "garbage"},
		{email, NewVerificationTokens(bytes.Repeat([]byte{8}, 32)).Issue(email, id)},
	} {
		if _, ok := tokens.challenge(input.email, input.token); ok {
			t.Fatal("invalid token accepted")
		}
	}
}

func TestPostgresVerification(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("set TEST_DATABASE_URL to a dedicated migrated test database")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	repo := NewPostgresRegistrationRepository(pool)
	email := fmt.Sprintf("verification-%d@example.org", time.Now().UnixNano())
	defer pool.Exec(context.Background(), "DELETE FROM auth_users WHERE email=$1", email)
	defer pool.Exec(context.Background(), "DELETE FROM auth_registrations WHERE email=$1", email)
	svc := NewService(repo, hashFunc(func(password string) (string, error) { return "hash:" + password, nil }), 4)
	tokens := NewVerificationTokens(bytes.Repeat([]byte{9}, 32))
	verification := NewVerificationService(repo, svc, tokens)
	if err := svc.Register(ctx, RegisterInput{email, "attacker chooses password"}); err != nil {
		t.Fatal(err)
	}
	if err := verification.Request(ctx, email); err != nil {
		t.Fatal(err)
	}
	if err := verification.Request(ctx, email); err != nil {
		t.Fatal(err)
	}
	var count int
	if err := pool.QueryRow(ctx, "SELECT verification_request_count FROM auth_registrations WHERE email=$1", email).Scan(&count); err != nil || count != 1 {
		t.Fatalf("resend cooldown count %d error %v", count, err)
	}
	delivery, err := repo.ClaimVerificationEmail(ctx)
	if err != nil || delivery == nil || delivery.Email != email {
		t.Fatalf("claim failed: %v", err)
	}
	second, err := repo.ClaimVerificationEmail(ctx)
	if err != nil || second != nil {
		t.Fatal("leased message claimed again")
	}
	// Simulate a crashed sender: the queue becomes eligible after the lease.
	if _, err := pool.Exec(ctx, "UPDATE auth_registrations SET verification_send_after=now() WHERE email=$1", email); err != nil {
		t.Fatal(err)
	}
	retry, err := repo.ClaimVerificationEmail(ctx)
	if err != nil || retry == nil || retry.LeaseID == delivery.LeaseID || retry.ChallengeID != delivery.ChallengeID {
		t.Fatalf("retry claim failed: %v", err)
	}
	if err := repo.AcknowledgeVerificationEmail(ctx, *delivery); err != nil {
		t.Fatal(err)
	}
	var leased bool
	if err := pool.QueryRow(ctx, "SELECT verification_delivery_id=$2::uuid FROM auth_registrations WHERE email=$1", email, retry.LeaseID).Scan(&leased); err != nil || !leased {
		t.Fatal("stale acknowledgement cleared newer lease")
	}
	if err := repo.AcknowledgeVerificationEmail(ctx, *retry); err != nil {
		t.Fatal(err)
	}
	token := tokens.Issue(email, delivery.ChallengeID)
	if _, err := verification.Verify(ctx, VerifyInput{email, token + "x", "email owner chooses password"}); !errors.Is(err, ErrInvalidVerification) {
		t.Fatalf("tampered token: %v", err)
	}
	// An expired challenge fails even with an authentic token.
	if _, err := pool.Exec(ctx, "UPDATE auth_registrations SET verification_expires_at=now()-interval '1 second',verification_requested_at=now()-interval '61 seconds' WHERE email=$1", email); err != nil {
		t.Fatal(err)
	}
	if _, err := verification.Verify(ctx, VerifyInput{email, token, "email owner chooses password"}); !errors.Is(err, ErrInvalidVerification) {
		t.Fatalf("expired token: %v", err)
	}
	if err := verification.Request(ctx, email); err != nil {
		t.Fatal(err)
	}
	fresh, err := repo.ClaimVerificationEmail(ctx)
	if err != nil || fresh == nil || fresh.ChallengeID == delivery.ChallengeID {
		t.Fatalf("new challenge failed: %v", err)
	}
	token = tokens.Issue(email, fresh.ChallengeID)
	var successes atomic.Int32
	var group sync.WaitGroup
	for i := 0; i < 4; i++ {
		group.Go(func() {
			_, err := verification.Verify(ctx, VerifyInput{email, token, "email owner chooses password"})
			if err == nil {
				successes.Add(1)
			} else if !errors.Is(err, ErrInvalidVerification) {
				t.Error(err)
			}
		})
	}
	group.Wait()
	if successes.Load() != 1 {
		t.Fatalf("verified %d times", successes.Load())
	}
	var hash string
	if err := pool.QueryRow(ctx, "SELECT password_hash FROM auth_users WHERE email=$1", email).Scan(&hash); err != nil || hash != "hash:email owner chooses password" {
		t.Fatalf("unexpected account hash or query failure: %v", err)
	}
	if _, err := verification.Verify(ctx, VerifyInput{email, token, "email owner chooses password"}); !errors.Is(err, ErrInvalidVerification) {
		t.Fatalf("replay: %v", err)
	}
	if err := svc.Register(ctx, RegisterInput{email, "attempt another password"}); err != nil {
		t.Fatal(err)
	}
	if err := verification.Request(ctx, email); err != nil {
		t.Fatal(err)
	}
	if err := pool.QueryRow(ctx, "SELECT count(*) FROM auth_registrations WHERE email=$1", email).Scan(&count); err != nil || count != 0 {
		t.Fatal("verified account registered again")
	}
}
