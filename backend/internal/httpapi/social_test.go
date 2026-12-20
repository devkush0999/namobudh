package httpapi

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"math/big"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
	"github.com/golang-jwt/jwt/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type socialTestTransport func(*http.Request) (*http.Response, error)

func (f socialTestTransport) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

func TestSocialHTTPWithSignedProviderTokens(t *testing.T) {
	dbURL := os.Getenv("TEST_DATABASE_URL")
	if dbURL == "" {
		t.Skip("set TEST_DATABASE_URL to a dedicated migrated test database")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	pool, err := pgxpool.New(ctx, dbURL)
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	prefix := fmt.Sprintf("social-http-%d", time.Now().UnixNano())
	defer pool.Exec(context.Background(), "DELETE FROM auth_users WHERE id IN (SELECT user_id FROM auth_social_identities WHERE subject LIKE $1)", prefix+"%")
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	data, err := json.Marshal(map[string]any{"keys": []map[string]string{{
		"kid": "local-test-key", "kty": "RSA", "alg": "RS256", "use": "sig", "n": base64.RawURLEncoding.EncodeToString(key.N.Bytes()),
		"e": base64.RawURLEncoding.EncodeToString(big.NewInt(int64(key.E)).Bytes()),
	}}})
	if err != nil {
		t.Fatal(err)
	}
	client := &http.Client{Transport: socialTestTransport(func(req *http.Request) (*http.Response, error) {
		if req.URL.Host != "www.googleapis.com" && req.URL.Host != "appleid.apple.com" {
			t.Fatal("untrusted JWKS source")
		}
		return &http.Response{StatusCode: 200, Header: http.Header{"Cache-Control": {"max-age=600"}}, Body: io.NopCloser(bytes.NewReader(data))}, nil
	})}
	access := auth.NewAccessTokens(bytes.Repeat([]byte{32}, 32))
	verifier := auth.NewSocialTokenVerifier([]string{"google-test-client"}, []string{"apple-test-client"}, client)
	social := auth.NewSocialService(auth.NewPostgresSocialRepository(pool), verifier, access)
	handler := NewRouter(AuthServices{Social: social, Sessions: auth.NewSessionService(auth.NewPostgresSessionRepository(pool), access), Refresh: auth.NewRefreshService(auth.NewPostgresRefreshRepository(pool), access)}, pool.Ping, slog.New(slog.NewTextHandler(io.Discard, nil)))
	request := func(method, path, bearer string, body any, want int) []byte {
		t.Helper()
		var rbody io.Reader
		if body != nil {
			raw, err := json.Marshal(body)
			if err != nil {
				t.Fatal(err)
			}
			rbody = bytes.NewReader(raw)
		}
		req := httptest.NewRequest(method, path, rbody)
		if body != nil {
			req.Header.Set("Content-Type", "application/json")
		}
		if bearer != "" {
			req.Header.Set("Authorization", "Bearer "+bearer)
		}
		result := httptest.NewRecorder()
		handler.ServeHTTP(result, req)
		if result.Code != want {
			t.Fatalf("%s %s status %d, expected %d: %s", method, path, result.Code, want, result.Body.String())
		}
		return result.Body.Bytes()
	}
	for _, provider := range []string{"google", "apple"} {
		var challenge struct {
			Data struct {
				Nonce string `json:"nonce"`
			}
		}
		if err := json.Unmarshal(request(http.MethodPost, "/v1/auth/social/challenge", "", map[string]string{"provider": provider}, 201), &challenge); err != nil || len(challenge.Data.Nonce) != 43 {
			t.Fatal("nonce was not created")
		}
		issuer := "https://accounts.google.com"
		if provider == "apple" {
			issuer = "https://appleid.apple.com"
		}
		now := time.Now()
		token := jwt.NewWithClaims(jwt.SigningMethodRS256, jwt.MapClaims{"iss": issuer, "aud": provider + "-test-client", "sub": prefix + "-" + provider, "nonce": challenge.Data.Nonce, "exp": now.Add(time.Hour).Unix(), "iat": now.Unix(), "email": prefix + "-" + provider + "@example.org", "email_verified": true})
		token.Header["kid"] = "local-test-key"
		raw, err := token.SignedString(key)
		if err != nil {
			t.Fatal(err)
		}
		path := "/v1/auth/" + provider
		var login struct{ Data auth.SessionResult }
		if err := json.Unmarshal(request(http.MethodPost, path, "", map[string]string{"id_token": raw}, 200), &login); err != nil {
			t.Fatal(err)
		}
		if login.Data.User.SocialProvider != provider || !login.Data.User.SocialEmailVerified || login.Data.User.EmailVerified {
			t.Fatal("social sign-in identity wrong")
		}
		if response := request(http.MethodPost, path, "", map[string]string{"id_token": raw}, 401); !strings.Contains(string(response), "INVALID_SOCIAL_CHALLENGE") {
			t.Fatal("nonce replay was not rejected")
		}
		if response := request(http.MethodGet, "/v1/auth/me", login.Data.AccessToken, nil, 200); !strings.Contains(string(response), login.Data.User.ID) {
			t.Fatal("protected social route failed")
		}
		var rotated struct{ Data auth.SessionResult }
		if err := json.Unmarshal(request(http.MethodPost, "/v1/auth/refresh", "", map[string]string{"refresh_token": login.Data.RefreshToken}, 200), &rotated); err != nil || rotated.Data.User != login.Data.User {
			t.Fatal("social session rotation failed")
		}
		request(http.MethodPost, "/v1/auth/logout", rotated.Data.AccessToken, nil, 204)
		request(http.MethodGet, "/v1/auth/me", rotated.Data.AccessToken, nil, 401)
	}
}

func TestSocialProviderConfiguration(t *testing.T) {
	access := auth.NewAccessTokens(bytes.Repeat([]byte{33}, 32))
	service := auth.NewSocialService(nil, auth.NewSocialTokenVerifier(nil, nil, nil), access)
	handler := NewRouter(AuthServices{Social: service}, func(context.Context) error { return nil }, slog.New(slog.NewTextHandler(io.Discard, nil)))
	for _, tc := range []struct {
		path, body, code string
		status           int
	}{
		{"/v1/auth/social/challenge", `{"provider":"facebook"}`, "INVALID_SOCIAL_PROVIDER", 422},
		{"/v1/auth/social/challenge", `{"provider":"google"}`, "SOCIAL_PROVIDER_UNAVAILABLE", 503},
		{"/v1/auth/apple", `{"id_token":"bad"}`, "SOCIAL_PROVIDER_UNAVAILABLE", 503},
	} {
		req := httptest.NewRequest(http.MethodPost, tc.path, strings.NewReader(tc.body))
		req.Header.Set("Content-Type", "application/json")
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		if res.Code != tc.status || !strings.Contains(res.Body.String(), tc.code) {
			t.Fatalf("unexpected response: %d %s", res.Code, res.Body.String())
		}
	}
}
