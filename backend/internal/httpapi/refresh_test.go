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

type refreshStub struct{ err error }

func (s refreshStub) Refresh(context.Context, string) (auth.SessionResult, error) {
	return auth.SessionResult{AccessToken: "new-access-token", RefreshToken: "new-refresh-token"}, s.err
}

func TestRefreshHTTP(t *testing.T) {
	for _, tc := range []struct {
		name, body           string
		err                  error
		status               int
		response, retryAfter string
	}{
		{"success", `{"refresh_token":"sample"}`, nil, 200, "new-refresh-token", ""},
		{"invalid", `{"refresh_token":"sample"}`, auth.ErrInvalidRefreshToken, 401, "INVALID_REFRESH_TOKEN", ""},
		{"replay", `{"refresh_token":"sample"}`, auth.ErrRefreshReplay, 401, "INVALID_REFRESH_TOKEN", ""},
		{"rate limited", `{"refresh_token":"sample"}`, auth.ErrRefreshRateLimited, 429, "RATE_LIMITED", "300"},
		{"busy", `{"refresh_token":"sample"}`, auth.ErrBusy, 503, "AUTH_BUSY", "2"},
		{"invalid JSON", `{"refresh_token":"sample","extra":true}`, nil, 400, "INVALID_JSON", ""},
	} {
		t.Run(tc.name, func(t *testing.T) {
			handler := NewRouter(AuthServices{Refresh: refreshStub{tc.err}}, func(context.Context) error { return nil }, slog.New(slog.NewTextHandler(io.Discard, nil)))
			req := httptest.NewRequest(http.MethodPost, "/v1/auth/refresh", strings.NewReader(tc.body))
			req.Header.Set("Content-Type", "application/json")
			res := httptest.NewRecorder()
			handler.ServeHTTP(res, req)
			if res.Code != tc.status || !strings.Contains(res.Body.String(), tc.response) || res.Header().Get("Retry-After") != tc.retryAfter || res.Header().Get("Cache-Control") != "no-store" {
				t.Fatalf("unexpected response %d %s", res.Code, res.Body.String())
			}
		})
	}
}
