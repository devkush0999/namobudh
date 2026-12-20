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

type passwordResetStub struct{ err error }

func (s passwordResetStub) ForgotPassword(context.Context, string) error { return s.err }
func (s passwordResetStub) ResetPassword(context.Context, auth.ResetPasswordInput) error {
	return s.err
}
func TestPasswordResetHTTP(t *testing.T) {
	for _, tc := range []struct {
		name, path, body string
		err              error
		status           int
		code             string
	}{
		{"forgot", "/v1/auth/forgot-password", `{"email":"owner@example.org"}`, nil, 202, "password_reset_requested"},
		{"invalid email", "/v1/auth/forgot-password", `{"email":"bad"}`, auth.ErrInvalidEmail, 422, "INVALID_EMAIL"},
		{"reset", "/v1/auth/reset-password", `{"email":"owner@example.org","token":"token","new_password":"new owner password"}`, nil, 200, "password_reset"},
		{"invalid reset token", "/v1/auth/reset-password", `{"email":"owner@example.org","token":"bad","new_password":"new owner password"}`, auth.ErrInvalidResetToken, 422, "INVALID_RESET_TOKEN"},
		{"invalid password", "/v1/auth/reset-password", `{"new_password":"short"}`, auth.ErrInvalidPassword, 422, "INVALID_PASSWORD"},
		{"busy", "/v1/auth/reset-password", `{}`, auth.ErrBusy, 503, "AUTH_BUSY"},
		{"unexpected field", "/v1/auth/reset-password", `{"password":"short"}`, nil, 400, "INVALID_JSON"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			handler := NewRouter(AuthServices{PasswordReset: passwordResetStub{tc.err}}, func(context.Context) error { return nil }, slog.New(slog.NewTextHandler(io.Discard, nil)))
			req := httptest.NewRequest(http.MethodPost, tc.path, strings.NewReader(tc.body))
			req.Header.Set("Content-Type", "application/json")
			res := httptest.NewRecorder()
			handler.ServeHTTP(res, req)
			if res.Code != tc.status || !strings.Contains(res.Body.String(), tc.code) || res.Header().Get("Cache-Control") != "no-store" {
				t.Fatalf("unexpected response: %d %s", res.Code, res.Body.String())
			}
		})
	}
}
