package auth

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"fmt"
	"os"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

func TestArgon2Verification(t *testing.T) {
	hasher := Argon2Hasher{}
	password := "correct password chosen by owner"
	hash, err := hasher.Hash(password)
	if err != nil {
		t.Fatal(err)
	}
	if ok, err := hasher.Verify(password, hash); err != nil || !ok {
		t.Fatal("correct password rejected")
	}
	if ok, err := hasher.Verify("a different password", hash); err != nil || ok {
		t.Fatal("wrong password accepted")
	}
	for _, malformed := range []string{
		strings.Replace(hash, "m=19456", "m=999999999", 1),
		strings.Replace(hash, "t=2", "t=9999", 1),
		hash + "garbage",
		"invalid",
	} {
		if ok, err := hasher.Verify(password, malformed); err == nil || ok {
			t.Fatal("malformed password hash accepted")
		}
	}
}

func TestAccessTokens(t *testing.T) {
	key := bytes.Repeat([]byte{1}, 32)
	tokens := NewAccessTokens(key)
	now := time.Now()
	userID, sessionID := "user-id", "session-id"
	raw, err := tokens.Issue(userID, sessionID, now)
	if err != nil {
		t.Fatal(err)
	}
	claims, err := tokens.Verify(raw)
	if err != nil || claims.Subject != userID || claims.SessionID != sessionID || claims.ExpiresAt.Sub(claims.IssuedAt.Time) != AccessTokenLifetime {
		t.Fatal("valid token verification failed")
	}
	expired, err := tokens.Issue(userID, sessionID, now.Add(-AccessTokenLifetime-time.Minute))
	if err != nil {
		t.Fatal(err)
	}
	wrongAudience := *claims
	wrongAudience.Audience = jwt.ClaimStrings{"different-api"}
	badAud, err := jwt.NewWithClaims(jwt.SigningMethodHS256, wrongAudience).SignedString(key)
	if err != nil {
		t.Fatal(err)
	}
	missingExpiry := *claims
	missingExpiry.ExpiresAt = nil
	badExp, err := jwt.NewWithClaims(jwt.SigningMethodHS256, missingExpiry).SignedString(key)
	if err != nil {
		t.Fatal(err)
	}
	wrongAlg, err := jwt.NewWithClaims(jwt.SigningMethodHS384, *claims).SignedString(key)
	if err != nil {
		t.Fatal(err)
	}
	wrongKeyToken, err := NewAccessTokens(bytes.Repeat([]byte{2}, 32)).Issue(userID, sessionID, now)
	if err != nil {
		t.Fatal(err)
	}
	for _, bad := range []string{expired, badAud, badExp, wrongAlg, wrongKeyToken, "opaque-refresh-token"} {
		if _, err := tokens.Verify(bad); !errors.Is(err, ErrInvalidAccessToken) {
			t.Fatal("invalid access token accepted")
		}
	}
}

func TestPostgresLogin(t *testing.T) {
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		t.Skip("set TEST_DATABASE_URL to a dedicated migrated test database")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	registration := NewPostgresRegistrationRepository(pool)
	repo := NewPostgresLoginRepository(pool)
	hasher := Argon2Hasher{}
	passwords := NewService(registration, hasher, 4)
	tokens := NewAccessTokens(bytes.Repeat([]byte{3}, 32))
	login, err := NewLoginService(ctx, repo, passwords, hasher, tokens)
	if err != nil {
		t.Fatal(err)
	}

	email := fmt.Sprintf("login-%d@example.org", time.Now().UnixNano())
	unknown := fmt.Sprintf("unknown-%d@example.org", time.Now().UnixNano())
	password := "email owner chooses this password"
	for _, address := range []string{email, unknown} {
		key := sha256.Sum256([]byte(address))
		defer pool.Exec(context.Background(), "DELETE FROM auth_login_limits WHERE email_key=$1", key[:])
	}
	defer pool.Exec(context.Background(), "DELETE FROM auth_users WHERE email=$1", email)
	defer pool.Exec(context.Background(), "DELETE FROM auth_registrations WHERE email=$1", email)
	if err := passwords.Register(ctx, RegisterInput{email, password}); err != nil {
		t.Fatal(err)
	}
	for _, input := range []LoginInput{{email, password}, {unknown, password}} {
		if _, err := login.Login(ctx, input); !errors.Is(err, ErrInvalidCredentials) {
			t.Fatalf("pending/unknown login error: %v", err)
		}
	}
	challengeTokens := NewVerificationTokens(bytes.Repeat([]byte{4}, 32))
	verification := NewVerificationService(registration, passwords, challengeTokens)
	if err := verification.Request(ctx, email); err != nil {
		t.Fatal(err)
	}
	var challengeID string
	if err := pool.QueryRow(ctx, "SELECT verification_id::text FROM auth_registrations WHERE email=$1", email).Scan(&challengeID); err != nil {
		t.Fatal(err)
	}
	userID, err := verification.Verify(ctx, VerifyInput{email, challengeTokens.Issue(email, challengeID), password})
	if err != nil {
		t.Fatal(err)
	}
	if _, err := login.Login(ctx, LoginInput{email, "wrong but sufficiently long password"}); !errors.Is(err, ErrInvalidCredentials) {
		t.Fatalf("wrong password: %v", err)
	}

	// Both login and registration share the same four Argon2 work slots.
	for i := 0; i < 4; i++ {
		passwords.hashSlots <- struct{}{}
	}
	_, busyErr := login.Login(ctx, LoginInput{email, password})
	for i := 0; i < 4; i++ {
		<-passwords.hashSlots
	}
	if !errors.Is(busyErr, ErrBusy) {
		t.Fatalf("expected shared hash limit: %v", busyErr)
	}

	first, err := login.Login(ctx, LoginInput{" " + strings.ToUpper(email) + " ", password})
	if err != nil {
		t.Fatal(err)
	}
	second, err := login.Login(ctx, LoginInput{email, password})
	if err != nil {
		t.Fatal(err)
	}
	if first.User.ID != userID || first.User.Email != email || !first.User.EmailVerified || first.SessionID == second.SessionID || first.RefreshToken == second.RefreshToken {
		t.Fatal("unexpected session or user")
	}
	if first.ExpiresIn != 900 || first.RefreshExpiresIn != 2592000 || first.TokenType != "Bearer" {
		t.Fatal("unexpected token lifetime")
	}
	if claims, err := tokens.Verify(first.AccessToken); err != nil || claims.Subject != userID || claims.SessionID != first.SessionID {
		t.Fatal("issued access token invalid")
	}
	decoded, err := base64.RawURLEncoding.DecodeString(first.RefreshToken)
	if err != nil || len(decoded) != 32 {
		t.Fatal("refresh token entropy format")
	}
	digest := sha256.Sum256([]byte(first.RefreshToken))
	var stored []byte
	var lifetime int64
	if err := pool.QueryRow(ctx, "SELECT t.token_hash,EXTRACT(EPOCH FROM s.expires_at-s.created_at)::bigint FROM auth_sessions s JOIN auth_refresh_tokens t ON t.session_id=s.id AND t.used_at IS NULL WHERE s.id=$1::uuid", first.SessionID).Scan(&stored, &lifetime); err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(stored, digest[:]) || lifetime != 2592000 {
		t.Fatal("stored refresh token digest or lifetime mismatch")
	}
	var count int
	if err := pool.QueryRow(ctx, "SELECT count(*) FROM auth_sessions WHERE user_id=$1::uuid", userID).Scan(&count); err != nil || count != 2 {
		t.Fatalf("expected only two successful login sessions; got %d", count)
	}

	credential, err := repo.FindLoginCredential(ctx, email)
	if err != nil || credential == nil {
		t.Fatal("missing credential")
	}
	if _, err := pool.Exec(ctx, "UPDATE auth_users SET password_hash='changed' WHERE id=$1::uuid", userID); err != nil {
		t.Fatal(err)
	}
	if _, err := repo.CreateLoginSession(ctx, *credential, sha256.Sum256([]byte("stale"))); !errors.Is(err, ErrInvalidCredentials) {
		t.Fatalf("stale password accepted: %v", err)
	}
	if _, err := pool.Exec(ctx, "UPDATE auth_sessions SET created_at=now()-interval '2 days', expires_at=now()-interval '1 day' WHERE id=$1::uuid", first.SessionID); err != nil {
		t.Fatal(err)
	}
	if _, err := repo.cleanupExpiredLoginData(ctx); err != nil {
		t.Fatal(err)
	}
	if err := pool.QueryRow(ctx, "SELECT count(*) FROM auth_sessions WHERE user_id=$1::uuid", userID).Scan(&count); err != nil || count != 1 {
		t.Fatal("expired session cleanup failed")
	}
}

func TestPostgresLoginThrottle(t *testing.T) {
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
	repo := NewPostgresLoginRepository(pool)
	another := NewPostgresLoginRepository(pool)
	key := sha256.Sum256([]byte(fmt.Sprintf("limit-%d@example.org", time.Now().UnixNano())))
	defer pool.Exec(context.Background(), "DELETE FROM auth_login_limits WHERE email_key=$1", key[:])
	var successes atomic.Int32
	var wg sync.WaitGroup
	for i := 0; i < 20; i++ {
		instance := repo
		if i%2 == 0 {
			instance = another
		}
		wg.Go(func() {
			allowed, err := instance.ReserveLoginAttempt(ctx, key)
			if err != nil {
				t.Error(err)
			} else if allowed {
				successes.Add(1)
			}
		})
	}
	wg.Wait()
	if successes.Load() != 10 {
		t.Fatalf("allowed %d attempts", successes.Load())
	}
	if _, err := pool.Exec(ctx, "UPDATE auth_login_limits SET expires_at=now()-interval '1 second' WHERE email_key=$1", key[:]); err != nil {
		t.Fatal(err)
	}
	if allowed, err := repo.ReserveLoginAttempt(ctx, key); err != nil || !allowed {
		t.Fatal("expired window did not reset")
	}
	if _, err := pool.Exec(ctx, "UPDATE auth_login_limits SET expires_at=now()-interval '1 second' WHERE email_key=$1", key[:]); err != nil {
		t.Fatal(err)
	}
	if _, err := repo.cleanupExpiredLoginData(ctx); err != nil {
		t.Fatal(err)
	}
	var count int
	if err := pool.QueryRow(ctx, "SELECT count(*) FROM auth_login_limits WHERE email_key=$1", key[:]).Scan(&count); err != nil || count != 0 {
		t.Fatal("expired throttle cleanup failed")
	}
}
