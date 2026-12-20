package httpapi

import (
	"context"
	"io"
	"log/slog"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/devkush0999/namobudh/backend/internal/auth"
	"github.com/devkush0999/namobudh/backend/internal/profile"
)

type linkTestSessions struct{}

func (linkTestSessions) VerifyAccessToken(raw string) (auth.SessionIdentity, error) {
	if raw != "test-access" {
		return auth.SessionIdentity{}, auth.ErrInvalidAccessToken
	}
	return auth.SessionIdentity{UserID: "owner-id", SessionID: "owner-session"}, nil
}
func (linkTestSessions) ActiveSession(_ context.Context, id auth.SessionIdentity) (auth.Principal, error) {
	return auth.Principal{SessionID: id.SessionID, User: auth.SessionUser{ID: id.UserID}}, nil
}
func (linkTestSessions) Logout(context.Context, auth.SessionIdentity) error { return nil }

type linkHTTPStub struct{ t *testing.T }

func (s linkHTTPStub) List(_ context.Context, user string) ([]auth.LinkedAccount, error) {
	if user != "owner-id" {
		s.t.Fatal("untrusted user ID")
	}
	return []auth.LinkedAccount{{Method: "email", Identifier: "owner@example.org"}}, nil
}
func (s linkHTTPStub) RequestContact(_ context.Context, id auth.SessionIdentity, method, dest string) error {
	if id.UserID != "owner-id" || id.SessionID != "owner-session" || method != "phone" || dest != "9000000000" {
		s.t.Fatal("wrong bound link request")
	}
	return nil
}
func (s linkHTTPStub) ConfirmContact(_ context.Context, id auth.SessionIdentity, _ auth.ConfirmLinkInput) error {
	if id.UserID != "owner-id" {
		s.t.Fatal("wrong user")
	}
	return auth.ErrInvalidLinkChallenge
}
func (s linkHTTPStub) SocialChallenge(context.Context, auth.SessionIdentity, string) (string, error) {
	return "test-nonce", nil
}
func (s linkHTTPStub) ConfirmSocial(context.Context, auth.SessionIdentity, string, string) error {
	return auth.ErrRecentSignInRequired
}

type profileHTTPStub struct{ t *testing.T }

func (s profileHTTPStub) Get(_ context.Context, id string) (profile.Profile, error) {
	if id != "owner-id" {
		s.t.Fatal("wrong profile owner")
	}
	return profile.Profile{UserID: id, Language: "mr"}, nil
}
func (s profileHTTPStub) Update(_ context.Context, id string, p profile.Patch) (profile.Profile, error) {
	if id != "owner-id" || p.DisplayName == nil || *p.DisplayName != "नमो बुद्ध" {
		s.t.Fatal("wrong patch ownership or content")
	}
	return profile.Profile{UserID: id, DisplayName: *p.DisplayName}, nil
}

func TestLinkProfileHTTP(t *testing.T) {
	handler := NewRouter(AuthServices{Sessions: linkTestSessions{}, AccountLink: linkHTTPStub{t}, Profile: profileHTTPStub{t}}, func(context.Context) error { return nil }, slog.New(slog.NewTextHandler(io.Discard, nil)))
	for _, tc := range []struct {
		method, path, body, bearer string
		status                     int
		contains                   string
	}{
		{"GET", "/v1/auth/linked-accounts", "", "test-access", 200, "owner@example.org"},
		{"POST", "/v1/auth/link/contact/request", `{"method":"phone","destination":"9000000000"}`, "test-access", 202, "link_requested"},
		{"POST", "/v1/auth/link/contact/confirm", `{"method":"phone","destination":"9000000000","code":"000000"}`, "test-access", 422, "INVALID_LINK_CHALLENGE"},
		{"POST", "/v1/auth/link/social/challenge", `{"provider":"google"}`, "test-access", 201, "test-nonce"},
		{"POST", "/v1/auth/link/social/confirm", `{"provider":"google","id_token":"token"}`, "test-access", 403, "RECENT_SIGN_IN_REQUIRED"},
		{"GET", "/v1/profile/me", "", "test-access", 200, "owner-id"},
		{"PATCH", "/v1/profile/me", `{"display_name":"नमो बुद्ध"}`, "test-access", 200, "नमो बुद्ध"},
		{"PATCH", "/v1/profile/me", `{"user_id":"victim","display_name":"bad"}`, "test-access", 400, "INVALID_JSON"},
		{"GET", "/v1/profile/me", "", "", 401, "AUTHENTICATION_REQUIRED"},
		{"POST", "/v1/auth/link/contact/request", `{"method":"phone"}`, "", 401, "AUTHENTICATION_REQUIRED"},
	} {
		req := httptest.NewRequest(tc.method, tc.path, strings.NewReader(tc.body))
		if tc.body != "" {
			req.Header.Set("Content-Type", "application/json")
		}
		if tc.bearer != "" {
			req.Header.Set("Authorization", "Bearer "+tc.bearer)
		}
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		if res.Code != tc.status || !strings.Contains(res.Body.String(), tc.contains) {
			t.Fatalf("%s %s got %d %s", tc.method, tc.path, res.Code, res.Body.String())
		}
	}
}
