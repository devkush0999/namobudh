package auth

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

type linkVerifierStub struct{ identities map[string]SocialIdentity }

func (v linkVerifierStub) Available(provider string) error {
	if provider != "google" && provider != "apple" {
		return ErrInvalidSocialProvider
	}
	return nil
}
func (v linkVerifierStub) Verify(_ context.Context, provider, token string) (SocialIdentity, error) {
	identity, ok := v.identities[token]
	if !ok || identity.Provider != provider {
		return SocialIdentity{}, ErrInvalidSocialToken
	}
	return identity, nil
}

func TestPostgresLinkAllMethods(t *testing.T) {
	f := newPhoneFixture(t)
	_, otp := f.request(t)
	initial, err := f.svc.Verify(f.ctx, VerifyPhoneInput{f.phone, otp})
	if err != nil {
		t.Fatal(err)
	}
	owner := SessionIdentity{UserID: initial.User.ID, SessionID: initial.SessionID}
	passwords := NewService(NewPostgresRegistrationRepository(f.pool), Argon2Hasher{}, 4)
	repo := NewPostgresAccountLinkRepository(f.pool)
	emailTokens := NewLinkEmailTokens(bytes.Repeat([]byte{41}, 32))
	phoneTokens := NewLinkPhoneTokens(bytes.Repeat([]byte{42}, 32))
	verifier := linkVerifierStub{identities: make(map[string]SocialIdentity)}
	service := NewAccountLinkService(repo, emailTokens, phoneTokens, passwords, verifier)
	email := fmt.Sprintf("link-%d@example.org", time.Now().UnixNano())
	t.Cleanup(func() {
		_, _ = f.pool.Exec(context.Background(), "DELETE FROM auth_contact_links WHERE method='email' AND destination=$1", email)
	})
	if err := service.RequestContact(f.ctx, owner, "email", email); err != nil {
		t.Fatal(err)
	}
	queue := NewContactLinkQueue(f.pool, "email")
	delivery, err := queue.ClaimDelivery(f.ctx)
	if err != nil || delivery == nil || delivery.Destination != email {
		t.Fatalf("email link queue: %v", err)
	}
	if err := queue.AcknowledgeDelivery(f.ctx, *delivery); err != nil {
		t.Fatal(err)
	}
	if err := service.ConfirmContact(f.ctx, owner, ConfirmLinkInput{Method: "email", Destination: email, Code: NewVerificationTokens(bytes.Repeat([]byte{41}, 32)).Issue(email, delivery.ChallengeID), Password: "linked owner password"}); !errors.Is(err, ErrInvalidLinkChallenge) {
		t.Fatal("registration token accepted for linking")
	}
	code := emailTokens.Issue(email, delivery.ChallengeID)
	if err := service.ConfirmContact(f.ctx, owner, ConfirmLinkInput{Method: "email", Destination: email, Code: code, Password: "linked owner password"}); err != nil {
		t.Fatal(err)
	}
	if err := service.ConfirmContact(f.ctx, owner, ConfirmLinkInput{Method: "email", Destination: email, Code: code, Password: "linked owner password"}); !errors.Is(err, ErrInvalidLinkChallenge) {
		t.Fatal("link replay accepted")
	}
	login, err := NewLoginService(f.ctx, NewPostgresLoginRepository(f.pool), passwords, Argon2Hasher{}, f.access)
	if err != nil {
		t.Fatal(err)
	}
	emailLogin, err := login.Login(f.ctx, LoginInput{email, "linked owner password"})
	if err != nil || emailLogin.User.ID != owner.UserID || emailLogin.User.PhoneNumber != f.phone {
		t.Fatalf("linked email failed login: %v", err)
	}

	for _, provider := range []string{"google", "apple"} {
		nonce, err := service.SocialChallenge(f.ctx, owner, provider)
		if err != nil {
			t.Fatal(err)
		}
		identity := SocialIdentity{Provider: provider, Subject: email + "-" + provider, Email: email, EmailVerified: true, Nonce: nonce}
		verifier.identities[provider] = identity
		// A nonce reserved for linking cannot be exchanged on the sign-in route.
		social := NewSocialService(NewPostgresSocialRepository(f.pool), verifier, f.access)
		if _, err := social.SignIn(f.ctx, provider, provider); !errors.Is(err, ErrInvalidSocialChallenge) {
			t.Fatal("link nonce accepted as sign-in")
		}
		if err := service.ConfirmSocial(f.ctx, SessionIdentity{UserID: owner.UserID, SessionID: emailLogin.SessionID}, provider, provider); !errors.Is(err, ErrInvalidLinkChallenge) {
			t.Fatal("another session consumed link nonce")
		}
		if err := service.ConfirmSocial(f.ctx, owner, provider, provider); err != nil {
			t.Fatal(err)
		}
		// A second sign-in using a fresh normal nonce resolves to the same account.
		normalNonce, err := social.Challenge(f.ctx, provider)
		if err != nil {
			t.Fatal(err)
		}
		identity.Nonce = normalNonce
		verifier.identities[provider] = identity
		result, err := social.SignIn(f.ctx, provider, provider)
		if err != nil || result.User.ID != owner.UserID || result.User.Email != email || result.User.PhoneNumber != f.phone {
			t.Fatalf("linked %s sign-in: %v", provider, err)
		}
	}
	accounts, err := service.List(f.ctx, owner.UserID)
	if err != nil || len(accounts) != 4 {
		t.Fatalf("list of four methods incomplete: %v %v", accounts, err)
	}
	active, err := NewPostgresSessionRepository(f.pool).FindActiveSession(f.ctx, owner)
	if err != nil || active.User.Email != email || active.User.PhoneNumber != f.phone || active.User.SocialProvider == "" {
		t.Fatal("linked identity not reflected in active session")
	}
	rotated, err := NewRefreshService(NewPostgresRefreshRepository(f.pool), f.access).Refresh(f.ctx, initial.RefreshToken)
	if err != nil || rotated.User != active.User {
		t.Fatal("refresh returned inconsistent linked identity")
	}
}

func TestPostgresPhoneLinkBindingAndConflict(t *testing.T) {
	f := newRefreshFixture(t)
	sessionID, _ := f.newSession(t)
	otherSession, _ := f.newSession(t)
	owner := SessionIdentity{UserID: f.credential.UserID, SessionID: sessionID}
	alternate := SessionIdentity{UserID: owner.UserID, SessionID: otherSession}
	repo := NewPostgresAccountLinkRepository(f.pool)
	tokens := NewLinkPhoneTokens(bytes.Repeat([]byte{44}, 32))
	service := NewAccountLinkService(repo, NewLinkEmailTokens(bytes.Repeat([]byte{43}, 32)), tokens, nil, linkVerifierStub{})
	phone := fmt.Sprintf("+918%09d", time.Now().UnixNano()%1000000000)
	if err := service.RequestContact(f.ctx, owner, "phone", phone); err != nil {
		t.Fatal(err)
	}
	challenge, err := repo.ContactChallenge(f.ctx, owner, "phone", phone)
	if err != nil {
		t.Fatal(err)
	}
	otp := tokens.Issue(phone, challenge)
	if err := service.ConfirmContact(f.ctx, alternate, ConfirmLinkInput{Method: "phone", Destination: phone, Code: otp}); !errors.Is(err, ErrInvalidLinkChallenge) {
		t.Fatal("cross-session contact link accepted")
	}
	var wins atomic.Int32
	var wg sync.WaitGroup
	for i := 0; i < 4; i++ {
		wg.Go(func() {
			err := service.ConfirmContact(f.ctx, owner, ConfirmLinkInput{Method: "phone", Destination: phone, Code: otp})
			if err == nil {
				wins.Add(1)
			} else if !errors.Is(err, ErrInvalidLinkChallenge) && !errors.Is(err, ErrLinkConflict) {
				t.Error(err)
			}
		})
	}
	wg.Wait()
	if wins.Load() != 1 {
		t.Fatal("concurrent challenge attached more than once")
	}
	// Another account proves the same phone but cannot steal its ownership.
	other := newRefreshFixture(t)
	otherID, _ := other.newSession(t)
	otherOwner := SessionIdentity{UserID: other.credential.UserID, SessionID: otherID}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_contact_links SET requested_at=now()-interval '61 seconds' WHERE method='phone' AND destination=$1", phone); err != nil {
		t.Fatal(err)
	}
	if err := service.RequestContact(f.ctx, otherOwner, "phone", phone); err != nil {
		t.Fatal(err)
	}
	next, err := repo.ContactChallenge(f.ctx, otherOwner, "phone", phone)
	if err != nil {
		t.Fatal(err)
	}
	if next == challenge {
		t.Fatal("cross-user challenge reused")
	}
	if err := service.ConfirmContact(f.ctx, otherOwner, ConfirmLinkInput{Method: "phone", Destination: phone, Code: tokens.Issue(phone, next)}); !errors.Is(err, ErrLinkConflict) {
		t.Fatal("occupied phone was reassigned")
	}
	var attached string
	if err := f.pool.QueryRow(f.ctx, "SELECT id::text FROM auth_users WHERE phone_number=$1", phone).Scan(&attached); err != nil || attached != owner.UserID {
		t.Fatal("phone ownership changed")
	}
	// Refreshing a stale access JWT is not fresh account authentication.
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_sessions SET created_at=now()-interval '16 minutes' WHERE id=$1::uuid", otherID); err != nil {
		t.Fatal(err)
	}
	if err := service.RequestContact(f.ctx, otherOwner, "phone", phone); !errors.Is(err, ErrRecentSignInRequired) {
		t.Fatal("stale session linked a credential")
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_sessions SET revoked_at=now() WHERE id=$1::uuid", sessionID); err != nil {
		t.Fatal(err)
	}
	if err := service.RequestContact(f.ctx, owner, "phone", phone); !errors.Is(err, ErrInactiveSession) {
		t.Fatal("revoked session started a link")
	}
}

func TestPostgresContactLinkGuessLimit(t *testing.T) {
	f := newRefreshFixture(t)
	sessionID, _ := f.newSession(t)
	owner := SessionIdentity{UserID: f.credential.UserID, SessionID: sessionID}
	repo := NewPostgresAccountLinkRepository(f.pool)
	tokens := NewLinkPhoneTokens(bytes.Repeat([]byte{45}, 32))
	service := NewAccountLinkService(repo, NewLinkEmailTokens(bytes.Repeat([]byte{46}, 32)), tokens, nil, linkVerifierStub{})
	phone := fmt.Sprintf("+917%09d", time.Now().UnixNano()%1000000000)
	if err := service.RequestContact(f.ctx, owner, "phone", phone); err != nil {
		t.Fatal(err)
	}
	challenge, err := repo.ContactChallenge(f.ctx, owner, "phone", phone)
	if err != nil {
		t.Fatal(err)
	}
	code := tokens.Issue(phone, challenge)
	var wg sync.WaitGroup
	for i := 0; i < 8; i++ {
		wg.Go(func() {
			if err := service.ConfirmContact(f.ctx, owner, ConfirmLinkInput{Method: "phone", Destination: phone, Code: wrongOTP(code)}); !errors.Is(err, ErrInvalidLinkChallenge) {
				t.Error(err)
			}
		})
	}
	wg.Wait()
	var attempts int
	if err := f.pool.QueryRow(f.ctx, "SELECT failed_attempts FROM auth_contact_links WHERE method='phone' AND destination=$1", phone).Scan(&attempts); err != nil || attempts != 5 {
		t.Fatal("link guess limit failed")
	}
	if err := service.ConfirmContact(f.ctx, owner, ConfirmLinkInput{Method: "phone", Destination: phone, Code: code}); !errors.Is(err, ErrInvalidLinkChallenge) {
		t.Fatal("locked code accepted")
	}
}

func TestPostgresContactLinkAccountBudget(t *testing.T) {
	f := newRefreshFixture(t)
	sessionID, _ := f.newSession(t)
	owner := SessionIdentity{UserID: f.credential.UserID, SessionID: sessionID}
	repo := NewPostgresAccountLinkRepository(f.pool)
	service := NewAccountLinkService(repo, NewLinkEmailTokens(bytes.Repeat([]byte{47}, 32)), NewLinkPhoneTokens(bytes.Repeat([]byte{48}, 32)), nil, linkVerifierStub{})
	seed := time.Now().UnixNano() % 999999990
	for i := 0; i < 6; i++ {
		phone := fmt.Sprintf("+916%09d", seed+int64(i))
		if err := service.RequestContact(f.ctx, owner, "phone", phone); err != nil {
			t.Fatal(err)
		}
	}
	var queued, requests int
	if err := f.pool.QueryRow(f.ctx, "SELECT count(*) FROM auth_contact_links WHERE user_id=$1::uuid AND method='phone'", owner.UserID).Scan(&queued); err != nil || queued != 5 {
		t.Fatalf("expected five deliveries, got %d: %v", queued, err)
	}
	if err := f.pool.QueryRow(f.ctx, "SELECT requests FROM auth_contact_link_limits WHERE user_id=$1::uuid AND method='phone'", owner.UserID).Scan(&requests); err != nil || requests != 5 {
		t.Fatal("account quota did not remain at five")
	}
	if _, err := f.pool.Exec(f.ctx, "UPDATE auth_contact_link_limits SET expires_at=now()-interval '1 second' WHERE user_id=$1::uuid AND method='phone'", owner.UserID); err != nil {
		t.Fatal(err)
	}
	last := fmt.Sprintf("+916%09d", seed+6)
	if err := service.RequestContact(f.ctx, owner, "phone", last); err != nil {
		t.Fatal(err)
	}
	if err := f.pool.QueryRow(f.ctx, "SELECT requests FROM auth_contact_link_limits WHERE user_id=$1::uuid AND method='phone'", owner.UserID).Scan(&requests); err != nil || requests != 1 {
		t.Fatal("account quota did not renew")
	}
}
