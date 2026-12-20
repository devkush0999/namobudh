package httpapi

import (
	"context"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/devkush0999/namobudh/backend/internal/auth"
)

type loginStub struct{ err error }

func (s loginStub) Login(_ context.Context, input auth.LoginInput) (auth.SessionResult, error) {
	return auth.SessionResult{AccessToken: "sample-access-token", RefreshToken: "sample-refresh-token", TokenType: "Bearer", User: auth.SessionUser{Email: input.Email}}, s.err
}

func TestLoginHTTP(t *testing.T) {
	for _, tc := range []struct {
		name, body string
		stub       loginStub
		status     int
		response   string
		retryAfter string
	}{
		{"success", `{"email":"owner@example.org","password":"sample password"}`, loginStub{}, 200, "sample-access-token", ""},
		{"invalid credentials", `{"email":"owner@example.org","password":"sample password"}`, loginStub{auth.ErrInvalidCredentials}, 401, "INVALID_CREDENTIALS", ""},
		{"throttled", `{"email":"owner@example.org","password":"sample password"}`, loginStub{auth.ErrLoginRateLimited}, 429, "RATE_LIMITED", "300"},
		{"busy", `{"email":"owner@example.org","password":"sample password"}`, loginStub{auth.ErrBusy}, 503, "AUTH_BUSY", "2"},
		{"invalid body", `{"email":"owner@example.org","unexpected":true}`, loginStub{}, 400, "INVALID_JSON", ""},
	} {
		t.Run(tc.name, func(t *testing.T) {
			handler := NewRouter(AuthServices{Login: tc.stub}, func(context.Context) error { return nil }, slog.New(slog.NewTextHandler(io.Discard, nil)))
			req := httptest.NewRequest(http.MethodPost, "/v1/auth/login", strings.NewReader(tc.body))
			req.Header.Set("Content-Type", "application/json")
			res := httptest.NewRecorder()
			handler.ServeHTTP(res, req)
			if res.Code != tc.status || !strings.Contains(res.Body.String(), tc.response) || res.Header().Get("Retry-After") != tc.retryAfter || res.Header().Get("Cache-Control") != "no-store" {
				t.Fatalf("unexpected response %d %s", res.Code, res.Body.String())
			}
		})
	}
}
