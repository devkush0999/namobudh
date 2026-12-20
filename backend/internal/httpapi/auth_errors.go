package httpapi

import (
	"context"
	"errors"
	"log/slog"
	"net/http"

	"github.com/devkush0999/namobudh/backend/internal/auth"
)

func authFailure(w http.ResponseWriter, logger *slog.Logger, err error) {
	switch {
	case errors.Is(err, auth.ErrInvalidAccessToken):
		w.Header().Set("WWW-Authenticate", `Bearer realm="namobudh-api", error="invalid_token"`)
		failure(w, 401, "INVALID_ACCESS_TOKEN", "Access token is invalid or expired.")
	case errors.Is(err, auth.ErrInactiveSession):
		w.Header().Set("WWW-Authenticate", `Bearer realm="namobudh-api", error="invalid_token"`)
		failure(w, 401, "SESSION_INACTIVE", "Session is inactive. Sign in again.")
	case errors.Is(err, auth.ErrRefreshReplay):
		logger.Warn("refresh token replay detected; session revoked")
		failure(w, 401, "INVALID_REFRESH_TOKEN", "Refresh token is invalid or expired.")
	case errors.Is(err, auth.ErrInvalidRefreshToken):
		failure(w, 401, "INVALID_REFRESH_TOKEN", "Refresh token is invalid or expired.")
	case errors.Is(err, auth.ErrInvalidCredentials):
		failure(w, 401, "INVALID_CREDENTIALS", "Email or password is incorrect.")
	case errors.Is(err, auth.ErrRefreshRateLimited), errors.Is(err, auth.ErrLoginRateLimited):
		w.Header().Set("Retry-After", "300")
		failure(w, 429, "RATE_LIMITED", "Too many attempts. Try again later.")
	case errors.Is(err, auth.ErrInvalidLinkMethod):
		failure(w, 422, "INVALID_LINK_METHOD", "Choose email or phone.")
	case errors.Is(err, auth.ErrRecentSignInRequired):
		failure(w, 403, "RECENT_SIGN_IN_REQUIRED", "Sign in again before linking an account.")
	case errors.Is(err, auth.ErrLinkConflict):
		failure(w, 409, "LINK_CONFLICT", "This login method is already in use.")
	case errors.Is(err, auth.ErrInvalidLinkChallenge):
		failure(w, 422, "INVALID_LINK_CHALLENGE", "Link challenge is invalid or expired.")
	case errors.Is(err, auth.ErrInvalidSocialProvider):
		failure(w, 422, "INVALID_SOCIAL_PROVIDER", "Choose Google or Apple.")
	case errors.Is(err, auth.ErrInvalidSocialToken):
		failure(w, 401, "INVALID_SOCIAL_TOKEN", "Provider credential is invalid or expired.")
	case errors.Is(err, auth.ErrInvalidSocialChallenge):
		failure(w, 401, "INVALID_SOCIAL_CHALLENGE", "Social sign-in challenge is invalid or expired.")
	case errors.Is(err, auth.ErrSocialProviderUnavailable):
		w.Header().Set("Retry-After", "5")
		failure(w, 503, "SOCIAL_PROVIDER_UNAVAILABLE", "Social sign-in is temporarily unavailable.")
	case errors.Is(err, auth.ErrAccountLinkRequired):
		failure(w, 409, "ACCOUNT_LINK_REQUIRED", "Sign in to your existing account. Provider linking is required.")
	case errors.Is(err, auth.ErrInvalidPhone):
		failure(w, 422, "INVALID_PHONE_NUMBER", "Enter a valid Indian mobile number.")
	case errors.Is(err, auth.ErrInvalidOTP):
		failure(w, 422, "INVALID_OTP", "OTP is invalid or expired.")
	case errors.Is(err, auth.ErrInvalidEmail):
		failure(w, 422, "INVALID_EMAIL", "Enter a valid email address.")
	case errors.Is(err, auth.ErrInvalidPassword):
		failure(w, 422, "INVALID_PASSWORD", "Use 15 to 128 characters for the password.")
	case errors.Is(err, auth.ErrInvalidResetToken):
		failure(w, 422, "INVALID_RESET_TOKEN", "Password reset token is invalid or expired.")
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
