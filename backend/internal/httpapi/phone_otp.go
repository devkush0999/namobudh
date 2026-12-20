package httpapi

import (
	"context"
	"log/slog"
	"net/http"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
)

type phoneOTPService interface {
	Request(context.Context, string) error
	Verify(context.Context, auth.VerifyPhoneInput) (auth.SessionResult, error)
}

func requestPhoneOTP(service phoneOTPService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			PhoneNumber string `json:"phone_number"`
		}
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		if err := service.Request(ctx, req.PhoneNumber); err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusAccepted, map[string]any{"data": map[string]any{"status": "otp_requested", "otp_ttl_seconds": int(auth.PhoneOTPLifetime / time.Second), "resend_after": int(auth.PhoneOTPResendDelay / time.Second)}})
	}
}

func verifyPhoneOTP(service phoneOTPService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			PhoneNumber string `json:"phone_number"`
			OTP         string `json:"otp"`
		}
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		result, err := service.Verify(ctx, auth.VerifyPhoneInput{PhoneNumber: req.PhoneNumber, OTP: req.OTP})
		if err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusOK, map[string]any{"data": result})
	}
}
