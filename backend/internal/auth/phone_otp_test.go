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

func TestPhoneNormalizationAndOTP(t *testing.T) {
	for _, value := range []string{"9000000000", "+919000000000", " +919000000000 "} {
		phone, err := canonicalPhone(value)
		if err != nil || phone != "+919000000000" {
			t.Fatalf("invalid normalization: %v", err)
		}
	}
	for _, value := range []string{"", "1234567890", "999999999", "+12025550000", "919000000000", "90000 00000", "९०००००००००"} {
		if _, err := canonicalPhone(value); !errors.Is(err, ErrInvalidPhone) {
			t.Fatalf("invalid number accepted")
		}
	}
	tokens := NewPhoneOTPTokens(bytes.Repeat([]byte{20}, 32))
	code := tokens.Issue("+919000000000", "00000000-0000-4000-8000-000000000001")
	if len(code) != 6 || !asciiDigits(code) || code != tokens.Issue("+919000000000", "00000000-0000-4000-8000-000000000001") {
		t.Fatal("OTP is not a stable six-digit value")
	}
}

type phoneFixture struct {
	ctx    context.Context
	pool   *pgxpool.Pool
	repo   *PostgresPhoneOTPRepository
	svc    *PhoneOTPService
	codes  PhoneOTPTokens
	access AccessTokens
	phone  string
}

func newPhoneFixture(t *testing.T) phoneFixture {
	t.Helper()
	dbURL := os.Getenv("TEST_DATABASE_URL")
	if dbURL == "" {
		t.Skip("set TEST_DATABASE_URL to a dedicated migrated test database")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	t.Cleanup(cancel)
	pool, err := pgxpool.New(ctx, dbURL)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	phone := fmt.Sprintf("+919%09d", time.Now().UnixNano()%1000000000)
	t.Cleanup(func() {
		_, _ = pool.Exec(context.Background(), "DELETE FROM auth_phone_otps WHERE phone_number=$1", phone)
		_, _ = pool.Exec(context.Background(), "DELETE FROM auth_users WHERE phone_number=$1", phone)
	})
	repo := NewPostgresPhoneOTPRepository(pool)
	codes := NewPhoneOTPTokens(bytes.Repeat([]byte{21}, 32))
	access := NewAccessTokens(bytes.Repeat([]byte{22}, 32))
	return phoneFixture{ctx: ctx, pool: pool, repo: repo, svc: NewPhoneOTPService(repo, codes, access), codes: codes, access: access, phone: phone}
}

func (f phoneFixture) request(t *testing.T) (string, string) {
	t.Helper()
	if err := f.svc.Request(f.ctx, f.phone); err != nil {
		t.Fatal(err)
	}
	id, err := f.repo.ActiveChallenge(f.ctx, f.phone)
	if err != nil {
		t.Fatal(err)
	}
	return id, f.codes.Issue(f.phone, id)
}
func wrongOTP(code string) string {
	if code == "000000" {
		return "000001"
	}
	return "000000"
}

func TestPostgresPhoneOTPFlow(t *testing.T) {
	f := newPhoneFixture(t)
	challenge, code := f.request(t)
	if err := f.svc.Request(f.ctx, f.phone[3:]); err != nil {
		t.Fatal(err)
	}
	var requestCount, failed int
	var initialExpiry time.Time
	if err := f.pool.QueryRow(f.ctx, "SELECT request_count,failed_attempts,expires_at FROM auth_phone_otps WHERE phone_number=$1", f.phone).Scan(&requestCount, &failed, &initialExpiry); err != nil || requestCount != 1 || failed != 0 {
		t.Fatal("request cooldown not enforced")
	}
	var accounts int
	if err := f.pool.QueryRow(f.ctx, "SELECT count(*) FROM auth_users WHERE phone_number=$1", f.phone).Scan(&accounts); err != nil || accounts != 0 {
		t.Fatal("unverified request created account")
	}

	delivery, err := f.repo.ClaimDelivery(f.ctx)
	if err != nil || delivery == nil || delivery.Destination != f.phone || delivery.ChallengeID != challenge {
		t.Fatal("SMS delivery not queued")
	}
	if duplicate, err := f.repo.ClaimDelivery(f.ctx); err != nil || duplicate != nil {
		t.Fatal("SMS lease claimed twice")
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_phone_otps SET send_after=now() WHERE phone_number=$1", f.phone); err != nil {
		t.Fatal(err)
	}
	retry, err := f.repo.ClaimDelivery(f.ctx)
	if err != nil || retry == nil || retry.LeaseID == delivery.LeaseID || retry.ChallengeID != challenge {
		t.Fatal("SMS lease retry failed")
	}
	if err := f.repo.AcknowledgeDelivery(f.ctx, *delivery); err != nil {
		t.Fatal(err)
	}
	var leased bool
	if err := f.pool.QueryRow(f.ctx, "SELECT delivery_id=$2::uuid FROM auth_phone_otps WHERE phone_number=$1", f.phone, retry.LeaseID).Scan(&leased); err != nil || !leased {
		t.Fatal("stale SMS ack removed replacement lease")
	}
	if err := f.repo.AcknowledgeDelivery(f.ctx, *retry); err != nil {
		t.Fatal(err)
	}

	if _, err := f.svc.Verify(f.ctx, VerifyPhoneInput{f.phone, wrongOTP(code)}); !errors.Is(err, ErrInvalidOTP) {
		t.Fatal("wrong OTP accepted")
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_phone_otps SET requested_at=now()-interval '61 seconds' WHERE phone_number=$1", f.phone); err != nil {
		t.Fatal(err)
	}
	id, resendCode := f.request(t)
	if id != challenge || resendCode != code {
		t.Fatal("resend changed active OTP")
	}
	var expiry time.Time
	if err := f.pool.QueryRow(f.ctx, "SELECT failed_attempts,expires_at FROM auth_phone_otps WHERE phone_number=$1", f.phone).Scan(&failed, &expiry); err != nil || failed != 1 || !expiry.Equal(initialExpiry) {
		t.Fatal("resend reset attempt count or expiry")
	}

	first, err := f.svc.Verify(f.ctx, VerifyPhoneInput{f.phone[3:], code})
	if err != nil {
		t.Fatal(err)
	}
	if first.User.Email != "" || first.User.EmailVerified || first.User.PhoneNumber != f.phone || !first.User.PhoneVerified || first.User.ID == "" {
		t.Fatal("phone identity incorrect")
	}
	if _, err := f.svc.Verify(f.ctx, VerifyPhoneInput{f.phone, code}); !errors.Is(err, ErrInvalidOTP) {
		t.Fatal("consumed OTP replay accepted")
	}
	sessionService := NewSessionService(NewPostgresSessionRepository(f.pool), f.access)
	identity, err := sessionService.VerifyAccessToken(first.AccessToken)
	if err != nil {
		t.Fatal(err)
	}
	principal, err := sessionService.ActiveSession(f.ctx, identity)
	if err != nil || principal.User != first.User {
		t.Fatal("phone account protected route failed")
	}
	refreshSvc := NewRefreshService(NewPostgresRefreshRepository(f.pool), f.access)
	refreshed, err := refreshSvc.Refresh(f.ctx, first.RefreshToken)
	if err != nil || refreshed.User != first.User || refreshed.SessionID != first.SessionID {
		t.Fatal("phone account refresh failed")
	}
	if err := sessionService.Logout(f.ctx, identity); err != nil {
		t.Fatal(err)
	}
	if _, err := sessionService.ActiveSession(f.ctx, identity); !errors.Is(err, ErrInactiveSession) {
		t.Fatal("phone session was not revoked")
	}
	if _, err := refreshSvc.Refresh(f.ctx, refreshed.RefreshToken); !errors.Is(err, ErrInvalidRefreshToken) {
		t.Fatal("logged-out phone refresh worked")
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_phone_otps SET requested_at=now()-interval '61 seconds' WHERE phone_number=$1", f.phone); err != nil {
		t.Fatal(err)
	}
	newChallenge, newCode := f.request(t)
	if newChallenge == challenge {
		t.Fatal("consumed challenge reused")
	}
	second, err := f.svc.Verify(f.ctx, VerifyPhoneInput{f.phone, newCode})
	if err != nil || second.User.ID != first.User.ID || second.SessionID == first.SessionID {
		t.Fatal("returning phone number did not reuse account")
	}
}

func TestPostgresPhoneOTPConcurrencyAndThrottle(t *testing.T) {
	f := newPhoneFixture(t)
	initial, code := f.request(t)
	var group sync.WaitGroup
	for i := 0; i < 8; i++ {
		group.Go(func() {
			if _, err := f.svc.Verify(f.ctx, VerifyPhoneInput{f.phone, wrongOTP(code)}); !errors.Is(err, ErrInvalidOTP) {
				t.Errorf("wrong OTP error: %v", err)
			}
		})
	}
	group.Wait()
	var attempts int
	if err := f.pool.QueryRow(f.ctx, "SELECT failed_attempts FROM auth_phone_otps WHERE phone_number=$1", f.phone).Scan(&attempts); err != nil || attempts != 5 {
		t.Fatal("concurrent attempt limit incorrect")
	}
	if _, err := f.svc.Verify(f.ctx, VerifyPhoneInput{f.phone, code}); !errors.Is(err, ErrInvalidOTP) {
		t.Fatal("locked code accepted")
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_phone_otps SET requested_at=now()-interval '61 seconds' WHERE phone_number=$1", f.phone); err != nil {
		t.Fatal(err)
	}
	if err := f.svc.Request(f.ctx, f.phone); err != nil {
		t.Fatal(err)
	}
	if _, err := f.repo.ActiveChallenge(f.ctx, f.phone); !errors.Is(err, ErrInvalidOTP) {
		t.Fatal("resend unlocked challenge")
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_phone_otps SET expires_at=now()-interval '1 second' WHERE phone_number=$1", f.phone); err != nil {
		t.Fatal(err)
	}
	challenge, newCode := f.request(t)
	if challenge == initial {
		t.Fatal("expired challenge not replaced")
	}

	var successes atomic.Int32
	for i := 0; i < 4; i++ {
		group.Go(func() {
			_, err := f.svc.Verify(f.ctx, VerifyPhoneInput{f.phone, newCode})
			if err == nil {
				successes.Add(1)
			} else if !errors.Is(err, ErrInvalidOTP) {
				t.Error(err)
			}
		})
	}
	group.Wait()
	if successes.Load() != 1 {
		t.Fatalf("OTP produced %d sessions", successes.Load())
	}
	var count int
	if err := f.pool.QueryRow(f.ctx, "SELECT count(*) FROM auth_sessions s JOIN auth_users u ON u.id=s.user_id WHERE u.phone_number=$1", f.phone).Scan(&count); err != nil || count != 1 {
		t.Fatal("concurrent verification created duplicate sessions")
	}
	for i := 0; i < 6; i++ {
		if _, err := f.pool.Exec(f.ctx, "UPDATE auth_phone_otps SET requested_at=now()-interval '61 seconds' WHERE phone_number=$1", f.phone); err != nil {
			t.Fatal(err)
		}
		if err := f.svc.Request(f.ctx, f.phone); err != nil {
			t.Fatal(err)
		}
	}
	if err := f.pool.QueryRow(f.ctx, "SELECT request_count FROM auth_phone_otps WHERE phone_number=$1", f.phone).Scan(&count); err != nil || count != 5 {
		t.Fatal("daily send cap failed")
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_phone_otps SET expires_at=now()-interval '1 second',window_expires_at=now()-interval '1 second',requested_at=now()-interval '61 seconds' WHERE phone_number=$1", f.phone); err != nil {
		t.Fatal(err)
	}
	f.request(t)
	if err := f.pool.QueryRow(f.ctx, "SELECT request_count FROM auth_phone_otps WHERE phone_number=$1", f.phone).Scan(&count); err != nil || count != 1 {
		t.Fatal("daily window did not reset")
	}
}

func TestPostgresPhoneOTPTransactionRollback(t *testing.T) {
	f := newPhoneFixture(t)
	_, code := f.request(t)
	// Seed a digest on another account, then force session-token insert failure.
	other := newRefreshFixture(t)
	_, raw := other.newSession(t)
	digest, err := refreshTokenDigest(raw)
	if err != nil {
		t.Fatal(err)
	}
	challenge, err := f.repo.ActiveChallenge(f.ctx, f.phone)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := f.repo.ConfirmOTP(f.ctx, f.phone, challenge, true, digest); err == nil {
		t.Fatal("duplicate refresh digest accepted")
	}
	if _, err := f.svc.Verify(f.ctx, VerifyPhoneInput{f.phone, code}); err != nil {
		t.Fatal("failed transaction consumed OTP or account insert")
	}
}
