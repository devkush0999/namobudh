package httpapi

import (
	"bytes"
	"context"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
)

type sessionRepoStub struct {
	activeCalls, logoutCalls int
	activeErr, logoutErr     error
	lastIdentity             auth.SessionIdentity
	revoked                  bool
}

func (s *sessionRepoStub) FindActiveSession(_ context.Context, identity auth.SessionIdentity) (auth.Principal, error) {
	s.activeCalls++
	s.lastIdentity = identity
	if s.activeErr != nil {
		return auth.Principal{}, s.activeErr
	}
	if s.revoked {
		return auth.Principal{}, auth.ErrInactiveSession
	}
	return auth.Principal{SessionID: identity.SessionID, User: auth.SessionUser{ID: identity.UserID, Email: "owner@example.org", EmailVerified: true}}, nil
}
func (s *sessionRepoStub) RevokeSession(_ context.Context, identity auth.SessionIdentity) error {
	s.logoutCalls++
	s.lastIdentity = identity
	if s.logoutErr != nil {
		return s.logoutErr
	}
	s.revoked = true
	return nil
}

func TestAuthMiddlewareHTTP(t *testing.T) {
	access := auth.NewAccessTokens(bytes.Repeat([]byte{9}, 32))
	userID, sessionID := "00000000-0000-4000-8000-000000000001", "00000000-0000-4000-8000-000000000002"
	token, err := access.Issue(userID, sessionID, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	expired, err := access.Issue(userID, sessionID, time.Now().Add(-auth.AccessTokenLifetime-time.Minute))
	if err != nil {
		t.Fatal(err)
	}
	wrong, err := auth.NewAccessTokens(bytes.Repeat([]byte{8}, 32)).Issue(userID, sessionID, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	for _, tc := range []struct {
		name            string
		headers         []string
		repoErr         error
		status, queries int
		code            string
		challenge       bool
	}{
		{"valid", []string{"bearer " + token}, nil, 200, 1, "owner@example.org", false},
		{"missing", nil, nil, 401, 0, "AUTHENTICATION_REQUIRED", true},
		{"wrong scheme", []string{"Basic " + token}, nil, 401, 0, "INVALID_ACCESS_TOKEN", true},
		{"duplicate headers", []string{"Bearer " + token, "Bearer " + token}, nil, 401, 0, "INVALID_ACCESS_TOKEN", true},
		{"multiple values", []string{"Bearer " + token + ", Bearer " + token}, nil, 401, 0, "INVALID_ACCESS_TOKEN", true},
		{"malformed", []string{"Bearer bad-token"}, nil, 401, 0, "INVALID_ACCESS_TOKEN", true},
		{"expired", []string{"Bearer " + expired}, nil, 401, 0, "INVALID_ACCESS_TOKEN", true},
		{"wrong signature", []string{"Bearer " + wrong}, nil, 401, 0, "INVALID_ACCESS_TOKEN", true},
		{"oversize", []string{"Bearer " + strings.Repeat("a", 4097)}, nil, 401, 0, "INVALID_ACCESS_TOKEN", true},
		{"inactive", []string{"Bearer " + token}, auth.ErrInactiveSession, 401, 1, "SESSION_INACTIVE", true},
		{"database error", []string{"Bearer " + token}, errors.New("database failure"), 503, 1, "UNAVAILABLE", false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			repo := &sessionRepoStub{activeErr: tc.repoErr}
			svc := auth.NewSessionService(repo, access)
			handler := NewRouter(AuthServices{Sessions: svc}, func(context.Context) error { return nil }, slog.New(slog.NewTextHandler(io.Discard, nil)))
			req := httptest.NewRequest(http.MethodGet, "/v1/auth/me?user_id=untrusted", nil)
			for _, header := range tc.headers {
				req.Header.Add("Authorization", header)
			}
			res := httptest.NewRecorder()
			handler.ServeHTTP(res, req)
			if res.Code != tc.status || !strings.Contains(res.Body.String(), tc.code) || repo.activeCalls != tc.queries || res.Header().Get("Cache-Control") != "no-store" {
				t.Fatalf("unexpected response %d %s / %d queries", res.Code, res.Body.String(), repo.activeCalls)
			}
			if (res.Header().Get("WWW-Authenticate") != "") != tc.challenge {
				t.Fatal("unexpected bearer challenge")
			}
			if tc.status == 200 && (repo.lastIdentity.UserID != userID || repo.lastIdentity.SessionID != sessionID || !strings.Contains(res.Body.String(), sessionID)) {
				t.Fatal("request input replaced verified identity")
			}
		})
	}
}

func TestLogoutHTTP(t *testing.T) {
	tokens := auth.NewAccessTokens(bytes.Repeat([]byte{6}, 32))
	repo := &sessionRepoStub{}
	svc := auth.NewSessionService(repo, tokens)
	handler := NewRouter(AuthServices{Sessions: svc}, func(context.Context) error { return nil }, slog.New(slog.NewTextHandler(io.Discard, nil)))
	userID, sessionID := "00000000-0000-4000-8000-000000000001", "00000000-0000-4000-8000-000000000002"
	token, err := tokens.Issue(userID, sessionID, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	request := func(method, path, bearer string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(method, path, nil)
		if bearer != "" {
			req.Header.Set("Authorization", "Bearer "+bearer)
		}
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		return res
	}
	if res := request(http.MethodPost, "/v1/auth/logout", "bad-token"); res.Code != 401 || repo.logoutCalls != 0 {
		t.Fatal("invalid token reached logout")
	}
	if res := request(http.MethodPost, "/v1/auth/logout", ""); res.Code != 401 || repo.logoutCalls != 0 {
		t.Fatal("missing token reached logout")
	}
	for i := 0; i < 2; i++ {
		if res := request(http.MethodPost, "/v1/auth/logout?session_id=untrusted", token); res.Code != 204 || res.Body.Len() != 0 || res.Header().Get("Cache-Control") != "no-store" {
			t.Fatal("logout or retry failed")
		}
	}
	if repo.activeCalls != 0 || repo.logoutCalls != 2 || repo.lastIdentity.UserID != userID || repo.lastIdentity.SessionID != sessionID {
		t.Fatal("logout did not use signed identity directly")
	}
	if res := request(http.MethodGet, "/v1/auth/me", token); res.Code != 401 || !strings.Contains(res.Body.String(), "SESSION_INACTIVE") {
		t.Fatal("revoked session reached protected route")
	}
	repo.logoutErr = errors.New("database failure")
	if res := request(http.MethodPost, "/v1/auth/logout", token); res.Code != 503 {
		t.Fatal("logout falsely reported success during database failure")
	}
}
