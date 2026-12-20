package auth

import (
	"context"
	"crypto/rand"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"errors"
	"io"
	"math/big"
	"net/http"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type keyTransport func(*http.Request) (*http.Response, error)

func (f keyTransport) RoundTrip(req *http.Request) (*http.Response, error) { return f(req) }
func testSigningKey(t *testing.T) *rsa.PrivateKey {
	t.Helper()
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	return key
}
func testJWKS(t *testing.T, key *rsa.PrivateKey, kid string) string {
	t.Helper()
	data, err := json.Marshal(map[string]any{"keys": []map[string]string{{
		"kid": kid, "kty": "RSA", "alg": "RS256", "use": "sig",
		"n": base64.RawURLEncoding.EncodeToString(key.N.Bytes()),
		"e": base64.RawURLEncoding.EncodeToString(big.NewInt(int64(key.E)).Bytes()),
	}}})
	if err != nil {
		t.Fatal(err)
	}
	return string(data)
}
func signedProviderToken(t *testing.T, key *rsa.PrivateKey, kid, issuer, audience, subject, nonce, email string, verified any, now time.Time) string {
	t.Helper()
	claims := jwt.MapClaims{"iss": issuer, "aud": audience, "sub": subject, "nonce": nonce, "iat": now.Unix(), "exp": now.Add(time.Hour).Unix(), "email": email, "email_verified": verified}
	token := jwt.NewWithClaims(jwt.SigningMethodRS256, claims)
	token.Header["kid"] = kid
	raw, err := token.SignedString(key)
	if err != nil {
		t.Fatal(err)
	}
	return raw
}

func TestSocialTokenVerification(t *testing.T) {
	google, apple := testSigningKey(t), testSigningKey(t)
	googleKeys, appleKeys := testJWKS(t, google, "google-key"), testJWKS(t, apple, "apple-key")
	var calls atomic.Int32
	client := &http.Client{Transport: keyTransport(func(req *http.Request) (*http.Response, error) {
		calls.Add(1)
		body := googleKeys
		if req.URL.Host == "appleid.apple.com" {
			body = appleKeys
		} else if req.URL.Host != "www.googleapis.com" {
			t.Fatal("unexpected key source")
		}
		return &http.Response{StatusCode: 200, Header: http.Header{"Cache-Control": {"public,max-age=3600"}}, Body: io.NopCloser(strings.NewReader(body))}, nil
	})}
	verifier := NewSocialTokenVerifier([]string{"google-client"}, []string{"apple-client"}, client)
	nonce, _, err := newOpaqueToken()
	if err != nil {
		t.Fatal(err)
	}
	now := time.Now()
	good := signedProviderToken(t, google, "google-key", "https://accounts.google.com", "google-client", "google-user", nonce, "owner@example.org", true, now)
	identity, err := verifier.Verify(context.Background(), "google", good)
	if err != nil || identity.Subject != "google-user" || identity.Email != "owner@example.org" || !identity.EmailVerified {
		t.Fatalf("valid Google token rejected: %v", err)
	}
	for i := 0; i < 10; i++ {
		if _, err := verifier.Verify(context.Background(), "google", good); err != nil {
			t.Fatal(err)
		}
	}
	if calls.Load() != 1 {
		t.Fatal("public signing key fetched per request")
	}
	appleToken := signedProviderToken(t, apple, "apple-key", "https://appleid.apple.com", "apple-client", "apple-user", nonce, "relay@example.org", "true", now)
	if identity, err := verifier.Verify(context.Background(), "apple", appleToken); err != nil || identity.Provider != "apple" || !identity.EmailVerified {
		t.Fatalf("Apple token rejected: %v", err)
	}
	for _, bad := range []string{
		signedProviderToken(t, google, "google-key", "https://malicious.example.org", "google-client", "subject", nonce, "owner@example.org", true, now),
		signedProviderToken(t, google, "google-key", "https://accounts.google.com", "wrong-client", "subject", nonce, "owner@example.org", true, now),
		signedProviderToken(t, google, "google-key", "https://accounts.google.com", "google-client", "subject", nonce, "owner@example.org", true, now.Add(-2*time.Hour)),
		signedProviderToken(t, apple, "google-key", "https://accounts.google.com", "google-client", "subject", nonce, "owner@example.org", true, now),
		signedProviderToken(t, google, "unknown-key", "https://accounts.google.com", "google-client", "subject", nonce, "owner@example.org", true, now),
	} {
		if _, err := verifier.Verify(context.Background(), "google", bad); !errors.Is(err, ErrInvalidSocialToken) {
			t.Fatalf("invalid token did not fail: %v", err)
		}
	}
	missingNonce := signedProviderToken(t, google, "google-key", "https://accounts.google.com", "google-client", "subject", "", "owner@example.org", true, now)
	if _, err := verifier.Verify(context.Background(), "google", missingNonce); !errors.Is(err, ErrInvalidSocialChallenge) {
		t.Fatal("missing nonce accepted")
	}
	forged := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{"sub": "subject", "aud": "google-client", "iss": "https://accounts.google.com", "exp": now.Add(time.Hour).Unix(), "iat": now.Unix(), "nonce": nonce})
	forged.Header["kid"] = "google-key"
	raw, err := forged.SignedString([]byte("fake-secret"))
	if err != nil {
		t.Fatal(err)
	}
	if _, err := verifier.Verify(context.Background(), "google", raw); !errors.Is(err, ErrInvalidSocialToken) {
		t.Fatal("unexpected algorithm accepted")
	}
	if calls.Load() != 2 {
		t.Fatalf("bad tokens bypassed cache refresh limit: %d", calls.Load())
	}
	if err := NewSocialTokenVerifier(nil, nil, nil).Available("apple"); !errors.Is(err, ErrSocialProviderUnavailable) {
		t.Fatal("unconfigured provider enabled")
	}
}

func TestProviderKeyCacheConcurrencyAndRotation(t *testing.T) {
	first, second := testSigningKey(t), testSigningKey(t)
	body := testJWKS(t, first, "first")
	var calls atomic.Int32
	client := &http.Client{Transport: keyTransport(func(*http.Request) (*http.Response, error) {
		calls.Add(1)
		return &http.Response{StatusCode: 200, Header: http.Header{"Cache-Control": {"max-age=600"}}, Body: io.NopCloser(strings.NewReader(body))}, nil
	})}
	cache := newProviderKeys("https://www.googleapis.com/oauth2/v3/certs", client)
	var group sync.WaitGroup
	for i := 0; i < 20; i++ {
		group.Go(func() {
			if key, err := cache.Key(context.Background(), "first"); err != nil || key.N.Cmp(first.N) != 0 {
				t.Errorf("cached key lookup: %v", err)
			}
		})
	}
	group.Wait()
	if calls.Load() != 1 {
		t.Fatalf("concurrent key requests caused %d fetches", calls.Load())
	}
	body = testJWKS(t, second, "second")
	cache.mu.Lock()
	cache.expiresAt = time.Now().Add(-time.Second)
	cache.nextFetch = time.Now().Add(-time.Second)
	cache.mu.Unlock()
	if key, err := cache.Key(context.Background(), "second"); err != nil || key.N.Cmp(second.N) != 0 {
		t.Fatal("rotation did not retrieve new public key")
	}
	if _, err := cache.Key(context.Background(), "first"); !errors.Is(err, ErrInvalidSocialToken) {
		t.Fatal("retired provider key accepted")
	}
}
