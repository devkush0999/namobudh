package auth

import (
	"bytes"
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

func TestRefreshTokenFormat(t *testing.T) {
	token, digest, err := newRefreshToken()
	if err != nil {
		t.Fatal(err)
	}
	if actual, err := refreshTokenDigest(token); err != nil || actual != digest {
		t.Fatal("generated refresh token was invalid")
	}
	for _, bad := range []string{"", token + "=", token + "x", strings.Repeat("!", 43), token[:42], token[:42] + "B"} {
		if _, err := refreshTokenDigest(bad); !errors.Is(err, ErrInvalidRefreshToken) {
			t.Fatal("malformed token accepted")
		}
	}
}

type refreshFixture struct {
	ctx        context.Context
	pool       *pgxpool.Pool
	login      *PostgresLoginRepository
	repo       *PostgresRefreshRepository
	service    *RefreshService
	tokens     AccessTokens
	credential LoginCredential
}

func newRefreshFixture(t *testing.T) refreshFixture {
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
	email := fmt.Sprintf("refresh-%d@example.org", time.Now().UnixNano())
	credential := LoginCredential{PasswordHash: "test password hash"}
	if err := pool.QueryRow(ctx, "INSERT INTO auth_users (email,password_hash) VALUES ($1,$2) RETURNING id::text", email, credential.PasswordHash).Scan(&credential.UserID); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		if _, err := pool.Exec(context.Background(), "DELETE FROM auth_users WHERE id=$1::uuid", credential.UserID); err != nil {
			t.Error(err)
		}
	})
	login := NewPostgresLoginRepository(pool)
	repo := NewPostgresRefreshRepository(pool)
	tokens := NewAccessTokens(bytes.Repeat([]byte{5}, 32))
	return refreshFixture{ctx: ctx, pool: pool, login: login, repo: repo, service: NewRefreshService(repo, tokens), tokens: tokens, credential: credential}
}

func (f refreshFixture) newSession(t *testing.T) (string, string) {
	t.Helper()
	raw, digest, err := newRefreshToken()
	if err != nil {
		t.Fatal(err)
	}
	sessionID, err := f.login.CreateLoginSession(f.ctx, f.credential, digest)
	if err != nil {
		t.Fatal(err)
	}
	return sessionID, raw
}

func (f refreshFixture) snapshot(t *testing.T, sessionID string) (int, int, bool, time.Time) {
	t.Helper()
	var total, unused int
	var revoked bool
	var expiry time.Time
	err := f.pool.QueryRow(f.ctx, `SELECT count(t.token_hash),count(t.token_hash) FILTER (WHERE t.used_at IS NULL),
        s.revoked_at IS NOT NULL,s.expires_at FROM auth_sessions s
        LEFT JOIN auth_refresh_tokens t ON t.session_id=s.id WHERE s.id=$1::uuid GROUP BY s.id`, sessionID).Scan(&total, &unused, &revoked, &expiry)
	if err != nil {
		t.Fatal(err)
	}
	return total, unused, revoked, expiry
}

func TestPostgresRefreshRotationAndReplay(t *testing.T) {
	f := newRefreshFixture(t)
	sessionID, initial := f.newSession(t)
	otherID, otherToken := f.newSession(t)
	_, _, _, originalExpiry := f.snapshot(t, sessionID)
	first, err := f.service.Refresh(f.ctx, initial)
	if err != nil {
		t.Fatal(err)
	}
	second, err := f.service.Refresh(f.ctx, first.RefreshToken)
	if err != nil {
		t.Fatal(err)
	}
	if first.SessionID != sessionID || second.SessionID != sessionID || first.AccessToken == second.AccessToken || first.RefreshToken == second.RefreshToken || second.RefreshToken == initial {
		t.Fatal("tokens or session identity not rotated correctly")
	}
	claims, err := f.tokens.Verify(second.AccessToken)
	if err != nil || claims.ID == "" || claims.SessionID != sessionID || claims.Subject != f.credential.UserID || !second.User.EmailVerified {
		t.Fatal("invalid refreshed access token")
	}
	if second.ExpiresIn != 900 || second.RefreshExpiresIn > 2592000 || second.RefreshExpiresIn < 2591980 {
		t.Fatal("unexpected token lifetimes")
	}

	total, unused, revoked, expiry := f.snapshot(t, sessionID)
	if total != 3 || unused != 1 || revoked || !expiry.Equal(originalExpiry) {
		t.Fatal("broken token history or expiry changed")
	}
	digest, err := refreshTokenDigest(second.RefreshToken)
	if err != nil {
		t.Fatal(err)
	}
	var stored []byte
	if err := f.pool.QueryRow(f.ctx, "SELECT token_hash FROM auth_refresh_tokens WHERE session_id=$1::uuid AND used_at IS NULL", sessionID).Scan(&stored); err != nil || !bytes.Equal(stored, digest[:]) {
		t.Fatal("refresh digest not stored")
	}
	if _, err := f.service.Refresh(f.ctx, initial); !errors.Is(err, ErrRefreshReplay) {
		t.Fatalf("old token replay not detected: %v", err)
	}
	_, _, revoked, _ = f.snapshot(t, sessionID)
	if !revoked {
		t.Fatal("replay did not commit revocation")
	}
	if _, err := f.service.Refresh(f.ctx, second.RefreshToken); !errors.Is(err, ErrInvalidRefreshToken) {
		t.Fatalf("revoked family accepted: %v", err)
	}
	if other, err := f.service.Refresh(f.ctx, otherToken); err != nil || other.SessionID != otherID {
		t.Fatal("unrelated session affected")
	}
}

func TestPostgresConcurrentRefresh(t *testing.T) {
	f := newRefreshFixture(t)
	sessionID, token := f.newSession(t)
	// Separate service/repository instances share only PostgreSQL state.
	another := NewRefreshService(NewPostgresRefreshRepository(f.pool), f.tokens)
	type result struct {
		response SessionResult
		err      error
	}
	results := make(chan result, 2)
	start := make(chan struct{})
	var wg sync.WaitGroup
	for _, svc := range []*RefreshService{f.service, another} {
		wg.Go(func() { <-start; state, err := svc.Refresh(f.ctx, token); results <- result{state, err} })
	}
	close(start)
	wg.Wait()
	close(results)
	var success SessionResult
	successes, replays := 0, 0
	for r := range results {
		if r.err == nil {
			success = r.response
			successes++
		} else if errors.Is(r.err, ErrRefreshReplay) {
			replays++
		} else {
			t.Errorf("unexpected refresh error: %v", r.err)
		}
	}
	if successes != 1 || replays != 1 {
		t.Fatalf("successes %d, replays %d", successes, replays)
	}
	total, unused, revoked, _ := f.snapshot(t, sessionID)
	if total != 2 || unused != 1 || !revoked {
		t.Fatal("concurrent replay left the session active")
	}
	if _, err := f.service.Refresh(f.ctx, success.RefreshToken); !errors.Is(err, ErrInvalidRefreshToken) {
		t.Fatal("concurrently compromised session accepted")
	}
}

func TestPostgresRefreshExpiryAndRollback(t *testing.T) {
	f := newRefreshFixture(t)
	sessionID, token := f.newSession(t)
	digest, err := refreshTokenDigest(token)
	if err != nil {
		t.Fatal(err)
	}
	// A duplicate replacement digest forces the INSERT to fail, proving the
	// consumed marker is rolled back and the original token remains valid.
	if _, err := f.repo.RotateRefreshToken(f.ctx, digest, digest); err == nil {
		t.Fatal("duplicate digest accepted")
	}
	total, unused, revoked, _ := f.snapshot(t, sessionID)
	if total != 1 || unused != 1 || revoked {
		t.Fatal("failed rotation modified token state")
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_sessions SET expires_at=now()+interval '30 seconds' WHERE id=$1::uuid", sessionID); err != nil {
		t.Fatal(err)
	}
	result, err := f.service.Refresh(f.ctx, token)
	if err != nil {
		t.Fatal(err)
	}
	claims, err := f.tokens.Verify(result.AccessToken)
	_, _, _, expiry := f.snapshot(t, sessionID)
	if err != nil || claims.ExpiresAt.After(expiry) || result.ExpiresIn > 30 || result.RefreshExpiresIn > 30 || result.ExpiresIn < 1 {
		t.Fatal("access token outlived session")
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_sessions SET created_at=now()-interval '2 days',expires_at=now()-interval '1 day' WHERE id=$1::uuid", sessionID); err != nil {
		t.Fatal(err)
	}
	if _, err := f.service.Refresh(f.ctx, result.RefreshToken); !errors.Is(err, ErrInvalidRefreshToken) {
		t.Fatal("expired session accepted")
	}
	if _, err := f.login.cleanupExpiredLoginData(f.ctx); err != nil {
		t.Fatal(err)
	}
	var count int
	if err := f.pool.QueryRow(f.ctx, "SELECT count(*) FROM auth_refresh_tokens WHERE session_id=$1::uuid", sessionID).Scan(&count); err != nil || count != 0 {
		t.Fatal("expired token history not pruned")
	}
	if err := f.pool.QueryRow(f.ctx, "SELECT count(*) FROM auth_sessions WHERE id=$1::uuid", sessionID).Scan(&count); err != nil || count != 0 {
		t.Fatal("expired session not pruned")
	}
	unknown, _, err := newRefreshToken()
	if err != nil {
		t.Fatal(err)
	}
	if _, err := f.service.Refresh(f.ctx, unknown); !errors.Is(err, ErrInvalidRefreshToken) {
		t.Fatal("unknown token accepted")
	}
}

func TestPostgresRefreshThrottle(t *testing.T) {
	f := newRefreshFixture(t)
	sessionID, token := f.newSession(t)
	for i := 0; i < 5; i++ {
		result, err := f.service.Refresh(f.ctx, token)
		if err != nil {
			t.Fatal(err)
		}
		token = result.RefreshToken
	}
	if _, err := f.service.Refresh(f.ctx, token); !errors.Is(err, ErrRefreshRateLimited) {
		t.Fatalf("expected refresh limit: %v", err)
	}
	total, unused, revoked, _ := f.snapshot(t, sessionID)
	if total != 6 || unused != 1 || revoked {
		t.Fatal("throttle changed session")
	}
	// Move previous uses outside the rolling window and keep the latest
	// token untouched. A valid current token can then resume rotation.
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_refresh_tokens SET issued_at=now()-interval '10 minutes',used_at=now()-interval '6 minutes' WHERE session_id=$1::uuid AND used_at IS NOT NULL", sessionID); err != nil {
		t.Fatal(err)
	}
	if _, err := f.service.Refresh(f.ctx, token); err != nil {
		t.Fatal("throttle window did not recover")
	}
	// Independently demonstrate replay wins over the throttle.
	sessionID, token = f.newSession(t)
	original := token
	for i := 0; i < 5; i++ {
		result, err := f.service.Refresh(f.ctx, token)
		if err != nil {
			t.Fatal(err)
		}
		token = result.RefreshToken
	}
	if _, err := f.service.Refresh(f.ctx, original); !errors.Is(err, ErrRefreshReplay) {
		t.Fatal("rate limit suppressed replay detection")
	}
	_, _, revoked, _ = f.snapshot(t, sessionID)
	if !revoked {
		t.Fatal("throttled family remained active after replay")
	}
}
