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

type registerFunc func(context.Context, auth.RegisterInput) error

func (f registerFunc) Register(ctx context.Context, input auth.RegisterInput) error {
	return f(ctx, input)
}
func TestRegistrationHTTP(t *testing.T) {
	for _, tc := range []struct {
		name, body, contentType string
		err                     error
		status                  int
		code                    string
	}{
		{"accepted", `{"email":"test@example.org","password":"sample password"}`, "application/json", nil, 202, "registration_received"},
		{"invalid email", `{"email":"bad","password":"sample password"}`, "application/json", auth.ErrInvalidEmail, 422, "INVALID_EMAIL"},
		{"unknown field", `{"email":"test@example.org","extra":true}`, "application/json", nil, 400, "INVALID_JSON"},
		{"trailing object", `{} {}`, "application/json", nil, 400, "INVALID_JSON"},
		{"oversize", `{"email":"` + strings.Repeat("x", 4096) + `"}`, "application/json", nil, 413, "BODY_TOO_LARGE"},
		{"wrong content type", `{}`, "text/plain", nil, 415, "UNSUPPORTED_MEDIA_TYPE"},
		{"busy", `{}`, "application/json", auth.ErrBusy, 503, "AUTH_BUSY"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			handler := NewRouter(AuthServices{Registration: registerFunc(func(context.Context, auth.RegisterInput) error { return tc.err })}, func(context.Context) error { return nil }, slog.New(slog.NewTextHandler(io.Discard, nil)))
			req := httptest.NewRequest(http.MethodPost, "/v1/auth/register", strings.NewReader(tc.body))
			req.Header.Set("Content-Type", tc.contentType)
			res := httptest.NewRecorder()
			handler.ServeHTTP(res, req)
			if res.Code != tc.status || !strings.Contains(res.Body.String(), tc.code) {
				t.Fatalf("got %d %s", res.Code, res.Body.String())
			}
		})
	}
}
func TestRateLimit(t *testing.T) {
	handler := NewRouter(AuthServices{Registration: registerFunc(func(context.Context, auth.RegisterInput) error { return nil })}, func(context.Context) error { return nil }, slog.New(slog.NewTextHandler(io.Discard, nil)))
	for i := 0; i < 6; i++ {
		req := httptest.NewRequest(http.MethodPost, "/v1/auth/register", strings.NewReader(`{}`))
		req.Header.Set("Content-Type", "application/json")
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		want := 202
		if i == 5 {
			want = 429
		}
		if res.Code != want {
			t.Fatalf("request %d got %d", i, res.Code)
		}
	}
}

type verificationStub struct{ requestError, verifyError error }

func (s verificationStub) Request(context.Context, string) error { return s.requestError }
func (s verificationStub) Verify(context.Context, auth.VerifyInput) (string, error) {
	return "sample-user-id", s.verifyError
}

func TestEmailVerificationHTTP(t *testing.T) {
	for _, tc := range []struct {
		path, body string
		stub       verificationStub
		status     int
		code       string
	}{
		{"/v1/auth/email-verification/request", `{"email":"test@example.org"}`, verificationStub{}, 202, "verification_requested"},
		{"/v1/auth/email-verification/request", `{"email":"invalid"}`, verificationStub{requestError: auth.ErrInvalidEmail}, 422, "INVALID_EMAIL"},
		{"/v1/auth/verify-email", `{"email":"test@example.org","token":"valid","password":"sample password"}`, verificationStub{}, 201, "email_verified"},
		{"/v1/auth/verify-email", `{"token":"invalid"}`, verificationStub{verifyError: auth.ErrInvalidVerification}, 422, "INVALID_VERIFICATION_TOKEN"},
		{"/v1/auth/verify-email", `{"token":"invalid","unexpected":true}`, verificationStub{}, 400, "INVALID_JSON"},
	} {
		handler := NewRouter(AuthServices{Verification: tc.stub}, func(context.Context) error { return nil }, slog.New(slog.NewTextHandler(io.Discard, nil)))
		req := httptest.NewRequest(http.MethodPost, tc.path, strings.NewReader(tc.body))
		req.Header.Set("Content-Type", "application/json")
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		if res.Code != tc.status || !strings.Contains(res.Body.String(), tc.code) {
			t.Fatalf("got %d %s", res.Code, res.Body.String())
		}
	}
}
