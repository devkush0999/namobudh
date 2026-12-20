package auth

import (
	"bytes"
	"errors"
	"sync"
	"testing"
	"time"
)

func TestVerifySessionIdentity(t *testing.T) {
	access := NewAccessTokens(bytes.Repeat([]byte{7}, 32))
	svc := NewSessionService(nil, access)
	userID, sessionID := "00000000-0000-4000-8000-000000000001", "00000000-0000-4000-8000-000000000002"
	token, err := access.Issue(userID, sessionID, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	identity, err := svc.VerifyAccessToken(token)
	if err != nil || identity.UserID != userID || identity.SessionID != sessionID {
		t.Fatal("valid identity rejected")
	}
	for _, pair := range [][2]string{{"not-a-uuid", sessionID}, {userID, "00000000-0000-4000-8000-00000000000g"}, {userID, "00000000-0000-4000-8000-00000000000-"}} {
		raw, err := access.Issue(pair[0], pair[1], time.Now())
		if err != nil {
			t.Fatal(err)
		}
		if _, err := svc.VerifyAccessToken(raw); !errors.Is(err, ErrInvalidAccessToken) {
			t.Fatal("malformed UUID accepted")
		}
	}
	expired, err := access.Issue(userID, sessionID, time.Now().Add(-AccessTokenLifetime-time.Minute))
	if err != nil {
		t.Fatal(err)
	}
	opaque, _, err := newRefreshToken()
	if err != nil {
		t.Fatal(err)
	}
	otherKey, err := NewAccessTokens(bytes.Repeat([]byte{8}, 32)).Issue(userID, sessionID, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	for _, raw := range []string{"", opaque, expired, otherKey} {
		if _, err := svc.VerifyAccessToken(raw); !errors.Is(err, ErrInvalidAccessToken) {
			t.Fatal("invalid access token accepted")
		}
	}
}

func TestPostgresSessionLogout(t *testing.T) {
	f := newRefreshFixture(t)
	svc := NewSessionService(NewPostgresSessionRepository(f.pool), f.tokens)
	sessionID, refreshToken := f.newSession(t)
	otherID, otherRefresh := f.newSession(t)
	raw, err := f.tokens.Issue(f.credential.UserID, sessionID, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	identity, err := svc.VerifyAccessToken(raw)
	if err != nil {
		t.Fatal(err)
	}
	principal, err := svc.ActiveSession(f.ctx, identity)
	if err != nil || principal.User.ID != f.credential.UserID || !principal.User.EmailVerified || principal.SessionID != sessionID || principal.User.Email == "" {
		t.Fatal("active principal missing")
	}

	// A signed identity with an unrelated subject cannot access or revoke this session.
	mismatch := SessionIdentity{UserID: "00000000-0000-4000-8000-000000000099", SessionID: sessionID}
	if _, err := svc.ActiveSession(f.ctx, mismatch); !errors.Is(err, ErrInactiveSession) {
		t.Fatal("cross-user session access allowed")
	}
	if err := svc.Logout(f.ctx, mismatch); err != nil {
		t.Fatal(err)
	}
	if _, err := svc.ActiveSession(f.ctx, identity); err != nil {
		t.Fatal("cross-user logout revoked the real session")
	}

	// An initial refresh issues another access JWT for this same session.
	rotated, err := f.service.Refresh(f.ctx, refreshToken)
	if err != nil {
		t.Fatal(err)
	}
	if err := svc.Logout(f.ctx, identity); err != nil {
		t.Fatal(err)
	}
	var revokedAt time.Time
	if err := f.pool.QueryRow(f.ctx, "SELECT revoked_at FROM auth_sessions WHERE id=$1::uuid", sessionID).Scan(&revokedAt); err != nil {
		t.Fatal(err)
	}
	if err := svc.Logout(f.ctx, identity); err != nil {
		t.Fatal(err)
	}
	var afterRetry time.Time
	if err := f.pool.QueryRow(f.ctx, "SELECT revoked_at FROM auth_sessions WHERE id=$1::uuid", sessionID).Scan(&afterRetry); err != nil || !revokedAt.Equal(afterRetry) {
		t.Fatal("logout retry changed the revocation timestamp")
	}
	for _, accessToken := range []string{raw, rotated.AccessToken} {
		signed, err := svc.VerifyAccessToken(accessToken)
		if err != nil {
			t.Fatal("signature should remain valid until expiry")
		}
		if _, err := svc.ActiveSession(f.ctx, signed); !errors.Is(err, ErrInactiveSession) {
			t.Fatal("logged-out access token passed the session check")
		}
	}
	if _, err := f.service.Refresh(f.ctx, rotated.RefreshToken); !errors.Is(err, ErrInvalidRefreshToken) {
		t.Fatal("logged-out refresh token accepted")
	}
	otherIdentity := SessionIdentity{UserID: f.credential.UserID, SessionID: otherID}
	if _, err := svc.ActiveSession(f.ctx, otherIdentity); err != nil {
		t.Fatal("other device session revoked")
	}
	if _, err := f.service.Refresh(f.ctx, otherRefresh); err != nil {
		t.Fatal("other device refresh failed")
	}
	if err := svc.Logout(f.ctx, SessionIdentity{UserID: f.credential.UserID, SessionID: "00000000-0000-4000-8000-000000000098"}); err != nil {
		t.Fatal("logout retry for missing session failed")
	}
}

func TestPostgresInactiveSessions(t *testing.T) {
	f := newRefreshFixture(t)
	svc := NewSessionService(NewPostgresSessionRepository(f.pool), f.tokens)
	sessionID, initial := f.newSession(t)
	identity := SessionIdentity{UserID: f.credential.UserID, SessionID: sessionID}
	if _, err := f.service.Refresh(f.ctx, initial); err != nil {
		t.Fatal(err)
	}
	if _, err := f.service.Refresh(f.ctx, initial); !errors.Is(err, ErrRefreshReplay) {
		t.Fatal("expected replay")
	}
	if _, err := svc.ActiveSession(f.ctx, identity); !errors.Is(err, ErrInactiveSession) {
		t.Fatal("replayed session access accepted")
	}

	expiredID, _ := f.newSession(t)
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_sessions SET created_at=now()-interval '2 days',expires_at=now()-interval '1 day' WHERE id=$1::uuid", expiredID); err != nil {
		t.Fatal(err)
	}
	if _, err := svc.ActiveSession(f.ctx, SessionIdentity{UserID: f.credential.UserID, SessionID: expiredID}); !errors.Is(err, ErrInactiveSession) {
		t.Fatal("expired session accepted")
	}
	deletedID, _ := f.newSession(t)
	if _, err := f.pool.Exec(f.ctx, "DELETE FROM auth_sessions WHERE id=$1::uuid", deletedID); err != nil {
		t.Fatal(err)
	}
	if _, err := svc.ActiveSession(f.ctx, SessionIdentity{UserID: f.credential.UserID, SessionID: deletedID}); !errors.Is(err, ErrInactiveSession) {
		t.Fatal("deleted session accepted")
	}
}

func TestPostgresConcurrentLogoutAndRefresh(t *testing.T) {
	f := newRefreshFixture(t)
	svc := NewSessionService(NewPostgresSessionRepository(f.pool), f.tokens)
	// Different service instances and a shared database row lock define the ordering.
	for i := 0; i < 5; i++ {
		sessionID, token := f.newSession(t)
		identity := SessionIdentity{UserID: f.credential.UserID, SessionID: sessionID}
		start := make(chan struct{})
		var logoutErr, refreshErr error
		var refreshed SessionResult
		var wg sync.WaitGroup
		wg.Go(func() { <-start; logoutErr = svc.Logout(f.ctx, identity) })
		wg.Go(func() { <-start; refreshed, refreshErr = f.service.Refresh(f.ctx, token) })
		close(start)
		wg.Wait()
		if logoutErr != nil {
			t.Fatal(logoutErr)
		}
		if refreshErr != nil && !errors.Is(refreshErr, ErrInvalidRefreshToken) {
			t.Fatalf("unexpected refresh error: %v", refreshErr)
		}
		if _, err := svc.ActiveSession(f.ctx, identity); !errors.Is(err, ErrInactiveSession) {
			t.Fatal("session remained active after logout")
		}
		if refreshErr == nil {
			if _, err := f.service.Refresh(f.ctx, refreshed.RefreshToken); !errors.Is(err, ErrInvalidRefreshToken) {
				t.Fatal("concurrently issued token pair survived logout")
			}
		}
	}
}
