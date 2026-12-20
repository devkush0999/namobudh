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

func socialTestPool(t *testing.T) (context.Context, *pgxpool.Pool, string) {
	t.Helper()
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("set TEST_DATABASE_URL to a dedicated migrated test database")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	t.Cleanup(cancel)
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	prefix := fmt.Sprintf("social-%d", time.Now().UnixNano())
	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), "DELETE FROM auth_users WHERE id IN (SELECT user_id FROM auth_social_identities WHERE subject LIKE $1)", prefix+"%")
	})
	return ctx, pool, prefix
}

func TestPostgresSocialIdentityAndSession(t *testing.T) {
	ctx, pool, prefix := socialTestPool(t)
	repo := NewPostgresSocialRepository(pool)
	access := NewAccessTokens(bytes.Repeat([]byte{31}, 32))
	challenge := func(provider string) ([32]byte, [32]byte) {
		t.Helper()
		_, nonce, err := newOpaqueToken()
		if err != nil {
			t.Fatal(err)
		}
		if err := repo.CreateChallenge(ctx, provider, nonce); err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() {
			_, _ = pool.Exec(context.Background(), "DELETE FROM auth_social_challenges WHERE nonce_hash=$1", nonce[:])
		})
		_, refresh, err := newOpaqueToken()
		if err != nil {
			t.Fatal(err)
		}
		return nonce, refresh
	}
	email := prefix + "@example.org"
	identity := SocialIdentity{Provider: "google", Subject: prefix + "-google", Email: email, EmailVerified: true}
	nonce, digest := challenge("google")
	principal, err := repo.SignIn(ctx, identity, nonce, digest)
	if err != nil {
		t.Fatal(err)
	}
	if principal.User.Email != "" || principal.User.EmailVerified || principal.User.SocialProvider != "google" || principal.User.SocialEmail != email || !principal.User.SocialEmailVerified {
		t.Fatal("social credentials incorrectly treated as password email")
	}
	if _, err := repo.SignIn(ctx, identity, nonce, digest); !errors.Is(err, ErrInvalidSocialChallenge) {
		t.Fatal("nonce replay accepted")
	}
	fresh, otherDigest := challenge("google")
	returning, err := repo.SignIn(ctx, SocialIdentity{Provider: "google", Subject: identity.Subject}, fresh, otherDigest)
	if err != nil || returning.User != principal.User || returning.SessionID == principal.SessionID {
		t.Fatal("provider subject did not preserve identity or original email")
	}
	appleNonce, appleDigest := challenge("apple")
	if _, err := repo.SignIn(ctx, SocialIdentity{Provider: "apple", Subject: prefix + "-apple", Email: email, EmailVerified: true}, appleNonce, appleDigest); !errors.Is(err, ErrAccountLinkRequired) {
		t.Fatal("matching provider email silently merged")
	}
	wrongProvider, wrongDigest := challenge("apple")
	if _, err := repo.SignIn(ctx, identity, wrongProvider, wrongDigest); !errors.Is(err, ErrInvalidSocialChallenge) {
		t.Fatal("cross-provider nonce accepted")
	}
	// Existing password accounts are not taken over by matching provider email.
	localEmail := prefix + "-local@example.org"
	var localID string
	if err := pool.QueryRow(ctx, "INSERT INTO auth_users (email,password_hash) VALUES ($1,'test-hash') RETURNING id::text", localEmail).Scan(&localID); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _, _ = pool.Exec(context.Background(), "DELETE FROM auth_users WHERE id=$1::uuid", localID) })
	localNonce, localDigest := challenge("apple")
	if _, err := repo.SignIn(ctx, SocialIdentity{Provider: "apple", Subject: prefix + "-local", Email: localEmail, EmailVerified: true}, localNonce, localDigest); !errors.Is(err, ErrAccountLinkRequired) {
		t.Fatal("local account conflict not detected")
	}

	signed, err := access.Issue(principal.User.ID, principal.SessionID, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	sessions := NewSessionService(NewPostgresSessionRepository(pool), access)
	sessionIdentity, err := sessions.VerifyAccessToken(signed)
	if err != nil {
		t.Fatal(err)
	}
	actual, err := sessions.ActiveSession(ctx, sessionIdentity)
	if err != nil || actual != principal {
		t.Fatal("social-only session was not authorized")
	}
	if err := sessions.Logout(ctx, sessionIdentity); err != nil {
		t.Fatal(err)
	}
	if _, err := sessions.ActiveSession(ctx, sessionIdentity); !errors.Is(err, ErrInactiveSession) {
		t.Fatal("social logout failed")
	}
}

func TestPostgresConcurrentSocialSignIn(t *testing.T) {
	ctx, pool, prefix := socialTestPool(t)
	repo := NewPostgresSocialRepository(pool)
	identity := SocialIdentity{Provider: "apple", Subject: prefix + "-concurrent", Email: prefix + "@example.org", EmailVerified: true}
	const concurrent = 4
	var group sync.WaitGroup
	var successes atomic.Int32
	userIDs := make(chan string, concurrent)
	for i := 0; i < concurrent; i++ {
		_, nonce, err := newOpaqueToken()
		if err != nil {
			t.Fatal(err)
		}
		_, digest, err := newOpaqueToken()
		if err != nil {
			t.Fatal(err)
		}
		if err := repo.CreateChallenge(ctx, "apple", nonce); err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() {
			_, _ = pool.Exec(context.Background(), "DELETE FROM auth_social_challenges WHERE nonce_hash=$1", nonce[:])
		})
		group.Go(func() {
			principal, err := repo.SignIn(ctx, identity, nonce, digest)
			if err != nil {
				t.Error(err)
				return
			}
			successes.Add(1)
			userIDs <- principal.User.ID
		})
	}
	group.Wait()
	close(userIDs)
	if successes.Load() != concurrent {
		t.Fatalf("expected %d sign-ins", concurrent)
	}
	previous := ""
	for id := range userIDs {
		if previous != "" && id != previous {
			t.Fatal("concurrent sign-in created duplicate users")
		}
		previous = id
	}
	var count int
	if err := pool.QueryRow(ctx, "SELECT count(*) FROM auth_sessions WHERE user_id=$1::uuid", previous).Scan(&count); err != nil || count != concurrent {
		t.Fatal("session count incorrect")
	}

	_, nonce, err := newOpaqueToken()
	if err != nil {
		t.Fatal(err)
	}
	if err := repo.CreateChallenge(ctx, "apple", nonce); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), "DELETE FROM auth_social_challenges WHERE nonce_hash=$1", nonce[:])
	})
	successes.Store(0)
	for i := 0; i < concurrent; i++ {
		_, digest, err := newOpaqueToken()
		if err != nil {
			t.Fatal(err)
		}
		group.Go(func() {
			_, err := repo.SignIn(ctx, identity, nonce, digest)
			if err == nil {
				successes.Add(1)
			} else if !errors.Is(err, ErrInvalidSocialChallenge) {
				t.Error(err)
			}
		})
	}
	group.Wait()
	if successes.Load() != 1 {
		t.Fatal("same social nonce issued multiple sessions")
	}
}

func TestPostgresSocialChallengeExpiryAndRollback(t *testing.T) {
	ctx, pool, prefix := socialTestPool(t)
	repo := NewPostgresSocialRepository(pool)
	identity := SocialIdentity{Provider: "google", Subject: prefix + "-rollback"}
	makeChallenge := func() [32]byte {
		t.Helper()
		_, nonce, err := newOpaqueToken()
		if err != nil {
			t.Fatal(err)
		}
		if err := repo.CreateChallenge(ctx, "google", nonce); err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() {
			_, _ = pool.Exec(context.Background(), "DELETE FROM auth_social_challenges WHERE nonce_hash=$1", nonce[:])
		})
		return nonce
	}
	expired := makeChallenge()
	if _, err := pool.Exec(ctx, "UPDATE auth_social_challenges SET expires_at=now()-interval '1 second' WHERE nonce_hash=$1", expired[:]); err != nil {
		t.Fatal(err)
	}
	_, digest, err := newOpaqueToken()
	if err != nil {
		t.Fatal(err)
	}
	if _, err := repo.SignIn(ctx, identity, expired, digest); !errors.Is(err, ErrInvalidSocialChallenge) {
		t.Fatal("expired nonce accepted")
	}
	// Create an existing refresh digest, then force the new session insert
	// to fail. The challenge and user insert must both roll back.
	first := makeChallenge()
	if _, err := repo.SignIn(ctx, SocialIdentity{Provider: "google", Subject: prefix + "-seed"}, first, digest); err != nil {
		t.Fatal(err)
	}
	next := makeChallenge()
	if _, err := repo.SignIn(ctx, identity, next, digest); err == nil {
		t.Fatal("duplicate refresh digest accepted")
	}
	_, unique, err := newOpaqueToken()
	if err != nil {
		t.Fatal(err)
	}
	if _, err := repo.SignIn(ctx, identity, next, unique); err != nil {
		t.Fatal("failed transaction consumed nonce or created an orphan identity")
	}
}
