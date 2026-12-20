package auth

import (
	"bytes"
	"errors"
	"fmt"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func TestPasswordResetTokenPurpose(t *testing.T) {
	key := bytes.Repeat([]byte{9}, 32)
	email := "owner@example.org"
	challenge := "00000000-0000-4000-8000-000000000001"
	reset := NewPasswordResetTokens(key)
	verify := NewVerificationTokens(key)
	token := reset.Issue(email, challenge)
	if _, ok := reset.challenge(email, token); !ok {
		t.Fatal("reset token rejected")
	}
	if _, ok := verify.challenge(email, token); ok {
		t.Fatal("reset credential accepted as verification")
	}
	if _, ok := reset.challenge(email, verify.Issue(email, challenge)); ok {
		t.Fatal("verification credential accepted as password reset")
	}
	if _, ok := reset.challenge("other@example.org", token); ok {
		t.Fatal("token accepted for different email")
	}
}

func TestPostgresPasswordResetAndSessionRevocation(t *testing.T) {
	f := newRefreshFixture(t)
	hasher := Argon2Hasher{}
	passwords := NewService(NewPostgresRegistrationRepository(f.pool), hasher, 4)
	repo := NewPostgresPasswordResetRepository(f.pool)
	tokens := NewPasswordResetTokens(bytes.Repeat([]byte{11}, 32))
	svc := NewPasswordResetService(repo, passwords, tokens)
	login, err := NewLoginService(f.ctx, f.login, passwords, hasher, f.tokens)
	if err != nil {
		t.Fatal(err)
	}
	oldPassword, newPassword := "original owner password", "new password chosen by owner"
	oldHash, err := hasher.Hash(oldPassword)
	if err != nil {
		t.Fatal(err)
	}
	var email string
	if err := f.pool.QueryRow(f.ctx, "UPDATE auth_users SET password_hash=$2 WHERE id=$1::uuid RETURNING email", f.credential.UserID, oldHash).Scan(&email); err != nil {
		t.Fatal(err)
	}
	first, err := login.Login(f.ctx, LoginInput{email, oldPassword})
	if err != nil {
		t.Fatal(err)
	}
	second, err := login.Login(f.ctx, LoginInput{email, oldPassword})
	if err != nil {
		t.Fatal(err)
	}
	unknown := fmt.Sprintf("unknown-reset-%d@example.org", time.Now().UnixNano())
	if err := svc.ForgotPassword(f.ctx, unknown); err != nil {
		t.Fatal(err)
	}
	if err := svc.ForgotPassword(f.ctx, " "+email+" "); err != nil {
		t.Fatal(err)
	}
	if err := svc.ForgotPassword(f.ctx, email); err != nil {
		t.Fatal(err)
	}
	var count int
	if err := f.pool.QueryRow(f.ctx, "SELECT request_count FROM auth_password_resets WHERE user_id=$1::uuid", f.credential.UserID).Scan(&count); err != nil || count != 1 {
		t.Fatal("reset cooldown failed")
	}
	delivery, err := repo.ClaimDelivery(f.ctx)
	if err != nil || delivery == nil || delivery.Destination != email {
		t.Fatalf("reset delivery claim failed: %v", err)
	}
	if another, err := repo.ClaimDelivery(f.ctx); err != nil || another != nil {
		t.Fatal("leased reset email claimed twice")
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_password_resets SET send_after=now() WHERE user_id=$1::uuid", f.credential.UserID); err != nil {
		t.Fatal(err)
	}
	retry, err := repo.ClaimDelivery(f.ctx)
	if err != nil || retry == nil || retry.LeaseID == delivery.LeaseID || retry.ChallengeID != delivery.ChallengeID {
		t.Fatal("reset delivery retry failed")
	}
	if err := repo.AcknowledgeDelivery(f.ctx, *delivery); err != nil {
		t.Fatal(err)
	}
	var leased bool
	if err := f.pool.QueryRow(f.ctx, "SELECT delivery_id=$2::uuid FROM auth_password_resets WHERE user_id=$1::uuid", f.credential.UserID, retry.LeaseID).Scan(&leased); err != nil || !leased {
		t.Fatal("stale ack removed new lease")
	}
	if err := repo.AcknowledgeDelivery(f.ctx, *retry); err != nil {
		t.Fatal(err)
	}
	token := tokens.Issue(email, delivery.ChallengeID)
	if err := svc.ResetPassword(f.ctx, ResetPasswordInput{email, token + "x", newPassword}); !errors.Is(err, ErrInvalidResetToken) {
		t.Fatal("tampered reset token accepted")
	}
	if err := svc.ResetPassword(f.ctx, ResetPasswordInput{email, token, "short"}); !errors.Is(err, ErrInvalidPassword) {
		t.Fatal("short password accepted")
	}

	// A fresh resend keeps the same challenge and does not prolong its expiry.
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_password_resets SET requested_at=now()-interval '61 seconds' WHERE user_id=$1::uuid", f.credential.UserID); err != nil {
		t.Fatal(err)
	}
	if err := svc.ForgotPassword(f.ctx, email); err != nil {
		t.Fatal(err)
	}
	var challenge string
	if err := f.pool.QueryRow(f.ctx, "SELECT challenge_id::text FROM auth_password_resets WHERE user_id=$1::uuid", f.credential.UserID).Scan(&challenge); err != nil || challenge != delivery.ChallengeID {
		t.Fatal("active token unexpectedly rotated")
	}

	// Another verified account is isolated from this reset.
	var otherID string
	if err := f.pool.QueryRow(f.ctx, "INSERT INTO auth_users (email,password_hash) VALUES ($1,$2) RETURNING id::text", unknown, oldHash).Scan(&otherID); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _, _ = f.pool.Exec(f.ctx, "DELETE FROM auth_users WHERE id=$1::uuid", otherID) })
	_, otherDigest, err := newRefreshToken()
	if err != nil {
		t.Fatal(err)
	}
	otherSession, err := f.login.CreateLoginSession(f.ctx, LoginCredential{UserID: otherID, PasswordHash: oldHash}, otherDigest)
	if err != nil {
		t.Fatal(err)
	}

	if err := svc.ResetPassword(f.ctx, ResetPasswordInput{email, token, newPassword}); err != nil {
		t.Fatal(err)
	}
	if err := svc.ResetPassword(f.ctx, ResetPasswordInput{email, token, newPassword}); !errors.Is(err, ErrInvalidResetToken) {
		t.Fatal("consumed reset token replay accepted")
	}
	sessions := NewSessionService(NewPostgresSessionRepository(f.pool), f.tokens)
	for _, previous := range []SessionResult{first, second} {
		identity, err := sessions.VerifyAccessToken(previous.AccessToken)
		if err != nil {
			t.Fatal(err)
		}
		if _, err := sessions.ActiveSession(f.ctx, identity); !errors.Is(err, ErrInactiveSession) {
			t.Fatal("previous access session survived password reset")
		}
		if _, err := f.service.Refresh(f.ctx, previous.RefreshToken); !errors.Is(err, ErrInvalidRefreshToken) {
			t.Fatal("previous refresh session survived password reset")
		}
	}
	if _, err := sessions.ActiveSession(f.ctx, SessionIdentity{UserID: otherID, SessionID: otherSession}); err != nil {
		t.Fatal("reset revoked another user's session")
	}
	if _, err := login.Login(f.ctx, LoginInput{email, oldPassword}); !errors.Is(err, ErrInvalidCredentials) {
		t.Fatal("old password accepted")
	}
	if _, err := login.Login(f.ctx, LoginInput{email, newPassword}); err != nil {
		t.Fatal("new password rejected")
	}
}

func TestPostgresResetExpiryThrottleAndConcurrentUse(t *testing.T) {
	f := newRefreshFixture(t)
	passwords := NewService(NewPostgresRegistrationRepository(f.pool), hashFunc(func(password string) (string, error) { return "hashed:" + password, nil }), 4)
	repo := NewPostgresPasswordResetRepository(f.pool)
	tokens := NewPasswordResetTokens(bytes.Repeat([]byte{12}, 32))
	svc := NewPasswordResetService(repo, passwords, tokens)
	var email string
	if err := f.pool.QueryRow(f.ctx, "SELECT email FROM auth_users WHERE id=$1::uuid", f.credential.UserID).Scan(&email); err != nil {
		t.Fatal(err)
	}
	if err := svc.ForgotPassword(f.ctx, email); err != nil {
		t.Fatal(err)
	}
	var initial string
	if err := f.pool.QueryRow(f.ctx, "SELECT challenge_id::text FROM auth_password_resets WHERE user_id=$1::uuid", f.credential.UserID).Scan(&initial); err != nil {
		t.Fatal(err)
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_password_resets SET expires_at=now()-interval '1 second',requested_at=now()-interval '61 seconds' WHERE user_id=$1::uuid", f.credential.UserID); err != nil {
		t.Fatal(err)
	}
	if err := svc.ResetPassword(f.ctx, ResetPasswordInput{email, tokens.Issue(email, initial), "new owner password"}); !errors.Is(err, ErrInvalidResetToken) {
		t.Fatal("expired reset token accepted")
	}
	if err := svc.ForgotPassword(f.ctx, email); err != nil {
		t.Fatal(err)
	}
	var challenge string
	if err := f.pool.QueryRow(f.ctx, "SELECT challenge_id::text FROM auth_password_resets WHERE user_id=$1::uuid", f.credential.UserID).Scan(&challenge); err != nil || challenge == initial {
		t.Fatal("expired challenge was not rotated")
	}
	for i := 0; i < 5; i++ {
		if _, err := f.pool.Exec(f.ctx, "UPDATE auth_password_resets SET requested_at=now()-interval '61 seconds' WHERE user_id=$1::uuid", f.credential.UserID); err != nil {
			t.Fatal(err)
		}
		if err := svc.ForgotPassword(f.ctx, email); err != nil {
			t.Fatal(err)
		}
	}
	var count int
	if err := f.pool.QueryRow(f.ctx, "SELECT request_count FROM auth_password_resets WHERE user_id=$1::uuid", f.credential.UserID).Scan(&count); err != nil || count != 5 {
		t.Fatal("daily request cap failed")
	}
	sessionID, _ := f.newSession(t)
	token := tokens.Issue(email, challenge)
	var wins atomic.Int32
	var group sync.WaitGroup
	for i := 0; i < 4; i++ {
		group.Go(func() {
			err := svc.ResetPassword(f.ctx, ResetPasswordInput{email, token, "new owner password"})
			if err == nil {
				wins.Add(1)
			} else if !errors.Is(err, ErrInvalidResetToken) {
				t.Error(err)
			}
		})
	}
	group.Wait()
	if wins.Load() != 1 {
		t.Fatalf("reset token consumed %d times", wins.Load())
	}
	_, _, revoked, _ := f.snapshot(t, sessionID)
	if !revoked {
		t.Fatal("existing session was not revoked")
	}
	// A database session insert holding the old password hash can no longer succeed.
	_, digest, err := newRefreshToken()
	if err != nil {
		t.Fatal(err)
	}
	if _, err := f.login.CreateLoginSession(f.ctx, f.credential, digest); !errors.Is(err, ErrInvalidCredentials) {
		t.Fatal("old credential created a session")
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_password_resets SET window_expires_at=now()-interval '1 second',expires_at=now()-interval '1 second',requested_at=now()-interval '61 seconds' WHERE user_id=$1::uuid", f.credential.UserID); err != nil {
		t.Fatal(err)
	}
	if err := svc.ForgotPassword(f.ctx, email); err != nil {
		t.Fatal(err)
	}
	if err := f.pool.QueryRow(f.ctx, "SELECT request_count FROM auth_password_resets WHERE user_id=$1::uuid", f.credential.UserID).Scan(&count); err != nil || count != 1 {
		t.Fatal("daily throttle did not reset")
	}
}

func TestPostgresConcurrentResetAndOldCredentialLogin(t *testing.T) {
	f := newRefreshFixture(t)
	passwords := NewService(NewPostgresRegistrationRepository(f.pool), hashFunc(func(password string) (string, error) { return "hashed:" + password, nil }), 4)
	resetRepo := NewPostgresPasswordResetRepository(f.pool)
	tokens := NewPasswordResetTokens(bytes.Repeat([]byte{13}, 32))
	svc := NewPasswordResetService(resetRepo, passwords, tokens)
	var email string
	if err := f.pool.QueryRow(f.ctx, "SELECT email FROM auth_users WHERE id=$1::uuid", f.credential.UserID).Scan(&email); err != nil {
		t.Fatal(err)
	}
	if err := svc.ForgotPassword(f.ctx, email); err != nil {
		t.Fatal(err)
	}
	var challenge string
	if err := f.pool.QueryRow(f.ctx, "SELECT challenge_id::text FROM auth_password_resets WHERE user_id=$1::uuid", f.credential.UserID).Scan(&challenge); err != nil {
		t.Fatal(err)
	}
	_, digest, err := newRefreshToken()
	if err != nil {
		t.Fatal(err)
	}
	token := tokens.Issue(email, challenge)
	start := make(chan struct{})
	var loginErr, resetErr error
	var sessionID string
	var group sync.WaitGroup
	group.Go(func() { <-start; sessionID, loginErr = f.login.CreateLoginSession(f.ctx, f.credential, digest) })
	group.Go(func() {
		<-start
		resetErr = svc.ResetPassword(f.ctx, ResetPasswordInput{email, token, "new owner password"})
	})
	close(start)
	group.Wait()
	if resetErr != nil {
		t.Fatal(resetErr)
	}
	if loginErr != nil && !errors.Is(loginErr, ErrInvalidCredentials) {
		t.Fatalf("unexpected login error: %v", loginErr)
	}
	if loginErr == nil {
		_, _, revoked, _ := f.snapshot(t, sessionID)
		if !revoked {
			t.Fatal("old-password session escaped reset revocation")
		}
	}
	var active int
	if err := f.pool.QueryRow(f.ctx, "SELECT count(*) FROM auth_sessions WHERE user_id=$1::uuid AND revoked_at IS NULL", f.credential.UserID).Scan(&active); err != nil || active != 0 {
		t.Fatal("old credential created an active session")
	}
}
