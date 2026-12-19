package httpapi

import (
	"context"
	"errors"
	"github.com/devkush0999/namobudh/backend/internal/auth"
	"log/slog"
	"net/http"
)

func authFailure(w http.ResponseWriter, logger *slog.Logger, err error) {
	switch {
	case errors.Is(err, auth.ErrInvalidCredentials):
		failure(w, 401, "INVALID_CREDENTIALS", "Email or password is incorrect.")
	case errors.Is(err, auth.ErrLoginRateLimited):
		w.Header().Set("Retry-After", "300")
		failure(w, 429, "RATE_LIMITED", "Too many attempts. Try again later.")
	case errors.Is(err, auth.ErrInvalidEmail):
		failure(w, 422, "INVALID_EMAIL", "Enter a valid email address.")
	case errors.Is(err, auth.ErrInvalidPassword):
		failure(w, 422, "INVALID_PASSWORD", "Use 15 to 128 characters for the password.")
	case errors.Is(err, auth.ErrInvalidVerification):
		failure(w, 422, "INVALID_VERIFICATION_TOKEN", "Verification token is invalid or expired.")
	case errors.Is(err, auth.ErrBusy), errors.Is(err, context.DeadlineExceeded), errors.Is(err, context.Canceled):
		w.Header().Set("Retry-After", "2")
		failure(w, 503, "AUTH_BUSY", "Please try again.")
	default:
		logger.Error("auth operation failed")
		failure(w, 503, "UNAVAILABLE", "Service temporarily unavailable.")
	}
}
