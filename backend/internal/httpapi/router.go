package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"mime"
	"net/http"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
	"github.com/devkush0999/namobudh/backend/internal/product"
)

type registrationService interface {
	Register(context.Context, auth.RegisterInput) error
}

type DatabaseCheck func(context.Context) error

type AuthServices struct {
	Product       *product.Store
	Registration  registrationService
	Verification  verificationService
	Login         loginService
	Refresh       refreshService
	Sessions      sessionService
	PasswordReset passwordResetService
	PhoneOTP      phoneOTPService
	Social        socialService
	AccountLink   accountLinkService
	Profile       profileService
}

func NewRouter(services AuthServices, ping DatabaseCheck, logger *slog.Logger) http.Handler {
	mux := http.NewServeMux()
	if services.Product != nil {
		productAPI{mux, services, logger}.routes()
	}
	mux.HandleFunc("GET /health/live", func(w http.ResponseWriter, r *http.Request) { jsonResponse(w, 200, map[string]string{"status": "ok"}) })
	mux.HandleFunc("GET /health/ready", func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), time.Second)
		defer cancel()
		if err := ping(ctx); err != nil {
			failure(w, 503, "UNAVAILABLE", "Service temporarily unavailable.")
			return
		}
		jsonResponse(w, 200, map[string]string{"status": "ready"})
	})
	mux.Handle("POST /v1/auth/register", newIPLimiter().protect(http.HandlerFunc(register(services.Registration, logger))))
	mux.Handle("POST /v1/auth/email-verification/request", newIPLimiter().protect(requestEmailVerification(services.Verification, logger)))
	mux.Handle("POST /v1/auth/verify-email", newIPLimiter().protect(verifyEmail(services.Verification, logger)))
	mux.Handle("POST /v1/auth/login", newIPLimiter().protect(login(services.Login, logger)))
	mux.Handle("POST /v1/auth/refresh", newIPLimiter().protect(refresh(services.Refresh, logger)))
	mux.Handle("GET /v1/auth/me", RequireActiveSession(services.Sessions, logger, http.HandlerFunc(me)))
	mux.Handle("POST /v1/auth/logout", requireAccessToken(services.Sessions, logger, logout(services.Sessions, logger)))
	mux.Handle("POST /v1/auth/forgot-password", newIPLimiter().protect(forgotPassword(services.PasswordReset, logger)))
	mux.Handle("POST /v1/auth/reset-password", newIPLimiter().protect(resetPassword(services.PasswordReset, logger)))
	mux.Handle("POST /v1/auth/mobile/otp/request", newIPLimiter().protect(requestPhoneOTP(services.PhoneOTP, logger)))
	mux.Handle("POST /v1/auth/mobile/otp/verify", newIPLimiter().protect(verifyPhoneOTP(services.PhoneOTP, logger)))
	mux.Handle("POST /v1/auth/social/challenge", newIPLimiter().protect(socialChallenge(services.Social, logger)))
	mux.Handle("POST /v1/auth/google", newIPLimiter().protect(socialSignIn(services.Social, "google", logger)))
	mux.Handle("POST /v1/auth/apple", newIPLimiter().protect(socialSignIn(services.Social, "apple", logger)))
	mux.Handle("GET /v1/auth/linked-accounts", RequireActiveSession(services.Sessions, logger, linkedAccounts(services.AccountLink, logger)))
	mux.Handle("POST /v1/auth/link/contact/request", newIPLimiter().protect(RequireActiveSession(services.Sessions, logger, requestContactLink(services.AccountLink, logger))))
	mux.Handle("POST /v1/auth/link/contact/confirm", newIPLimiter().protect(RequireActiveSession(services.Sessions, logger, confirmContactLink(services.AccountLink, logger))))
	mux.Handle("POST /v1/auth/link/social/challenge", newIPLimiter().protect(RequireActiveSession(services.Sessions, logger, requestSocialLink(services.AccountLink, logger))))
	mux.Handle("POST /v1/auth/link/social/confirm", newIPLimiter().protect(RequireActiveSession(services.Sessions, logger, confirmSocialLink(services.AccountLink, logger))))
	mux.Handle("GET /v1/profile/me", RequireActiveSession(services.Sessions, logger, getProfile(services.Profile, logger)))
	mux.Handle("PATCH /v1/profile/me", RequireActiveSession(services.Sessions, logger, updateProfile(services.Profile, logger)))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Cache-Control", "no-store")
		mux.ServeHTTP(w, r)
	})
}

func register(service registrationService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			Email    string `json:"email"`
			Password string `json:"password"`
		}
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		err := service.Register(ctx, auth.RegisterInput{Email: req.Email, Password: req.Password})
		if err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusAccepted, map[string]any{"data": map[string]string{"status": "registration_received", "next_step": "verify_email"}})
	}
}

func decodeJSON(w http.ResponseWriter, r *http.Request, dst any) bool {
	return decodeJSONLimit(w, r, dst, 4096)
}
func decodeJSONLimit(w http.ResponseWriter, r *http.Request, dst any, limit int64) bool {
	media, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || media != "application/json" {
		failure(w, http.StatusUnsupportedMediaType, "UNSUPPORTED_MEDIA_TYPE", "Use application/json.")
		return false
	}
	r.Body = http.MaxBytesReader(w, r.Body, limit)
	defer r.Body.Close()
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(dst); err != nil {
		var tooLarge *http.MaxBytesError
		if errors.As(err, &tooLarge) {
			failure(w, 413, "BODY_TOO_LARGE", "Request too large.")
			return false
		}
		failure(w, 400, "INVALID_JSON", "Send a valid JSON object.")
		return false
	}
	if err := decoder.Decode(new(any)); err != io.EOF {
		var tooLarge *http.MaxBytesError
		if errors.As(err, &tooLarge) {
			failure(w, 413, "BODY_TOO_LARGE", "Request too large.")
			return false
		}
		failure(w, 400, "INVALID_JSON", "Send one JSON object.")
		return false
	}
	return true
}

func failure(w http.ResponseWriter, status int, code, message string) {
	jsonResponse(w, status, map[string]any{"error": map[string]string{"code": code, "message": message}})
}

func jsonResponse(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}
