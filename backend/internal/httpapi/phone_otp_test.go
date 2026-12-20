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

type phoneOTPStub struct{ err error }

func (s phoneOTPStub) Request(context.Context, string) error { return s.err }
func (s phoneOTPStub) Verify(context.Context, auth.VerifyPhoneInput) (auth.SessionResult, error) {
	return auth.SessionResult{AccessToken: "sample-access-token", User: auth.SessionUser{PhoneNumber: "+919000000000", PhoneVerified: true}}, s.err
}

func TestPhoneOTPHTTP(t *testing.T) {
	for _, tc := range []struct {
		path, body string
		err        error
		status     int
		code       string
	}{
		{"/v1/auth/mobile/otp/request", `{"phone_number":"9000000000"}`, nil, 202, "otp_requested"},
		{"/v1/auth/mobile/otp/request", `{"phone_number":"bad"}`, auth.ErrInvalidPhone, 422, "INVALID_PHONE_NUMBER"},
		{"/v1/auth/mobile/otp/verify", `{"phone_number":"+919000000000","otp":"012345"}`, nil, 200, "sample-access-token"},
		{"/v1/auth/mobile/otp/verify", `{"phone_number":"+919000000000","otp":"000000"}`, auth.ErrInvalidOTP, 422, "INVALID_OTP"},
		{"/v1/auth/mobile/otp/verify", `{"phone_number":"+919000000000","otp":123456}`, nil, 400, "INVALID_JSON"},
	} {
		handler := NewRouter(AuthServices{PhoneOTP: phoneOTPStub{tc.err}}, func(context.Context) error { return nil }, slog.New(slog.NewTextHandler(io.Discard, nil)))
		req := httptest.NewRequest(http.MethodPost, tc.path, strings.NewReader(tc.body))
		req.Header.Set("Content-Type", "application/json")
		res := httptest.NewRecorder()
		handler.ServeHTTP(res, req)
		if res.Code != tc.status || !strings.Contains(res.Body.String(), tc.code) || res.Header().Get("Cache-Control") != "no-store" {
			t.Fatalf("got %d %s", res.Code, res.Body.String())
		}
	}
}
