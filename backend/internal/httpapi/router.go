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
)

type registrationService interface {
	Register(context.Context, auth.RegisterInput) error
}

type DatabaseCheck func(context.Context) error

func NewRouter(service registrationService, ping DatabaseCheck, logger *slog.Logger) http.Handler {
	mux := http.NewServeMux()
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
	mux.Handle("POST /v1/auth/register", newIPLimiter().protect(http.HandlerFunc(register(service, logger))))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Cache-Control", "no-store")
		mux.ServeHTTP(w, r)
	})
}

func register(service registrationService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		media, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
		if err != nil || media != "application/json" {
			failure(w, http.StatusUnsupportedMediaType, "UNSUPPORTED_MEDIA_TYPE", "Use application/json.")
			return
		}
		r.Body = http.MaxBytesReader(w, r.Body, 4096)
		defer r.Body.Close()
		decoder := json.NewDecoder(r.Body)
		decoder.DisallowUnknownFields()
		var req struct {
			Email    string `json:"email"`
			Password string `json:"password"`
		}
		if err := decoder.Decode(&req); err != nil {
			var tooLarge *http.MaxBytesError
			if errors.As(err, &tooLarge) {
				failure(w, 413, "BODY_TOO_LARGE", "Request too large.")
				return
			}
			failure(w, 400, "INVALID_JSON", "Send a valid email and password object.")
			return
		}
		if err := decoder.Decode(new(any)); err != io.EOF {
			var tooLarge *http.MaxBytesError
			if errors.As(err, &tooLarge) {
				failure(w, 413, "BODY_TOO_LARGE", "Request too large.")
				return
			}
			failure(w, 400, "INVALID_JSON", "Send one JSON object.")
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		err = service.Register(ctx, auth.RegisterInput{Email: req.Email, Password: req.Password})
		switch {
		case err == nil:
			jsonResponse(w, http.StatusAccepted, map[string]any{"data": map[string]string{"status": "registration_received", "next_step": "verify_email"}})
		case errors.Is(err, auth.ErrInvalidEmail):
			failure(w, 422, "INVALID_EMAIL", "Enter a valid email address.")
		case errors.Is(err, auth.ErrInvalidPassword):
			failure(w, 422, "INVALID_PASSWORD", "Use 15 to 128 characters for the password.")
		case errors.Is(err, auth.ErrBusy), errors.Is(err, context.DeadlineExceeded), errors.Is(err, context.Canceled):
			w.Header().Set("Retry-After", "2")
			failure(w, 503, "AUTH_BUSY", "Please try again.")
		default:
			// The DB error may contain supplied values. Keep credentials and PII out of logs.
			logger.Error("registration persistence failed")
			failure(w, 503, "UNAVAILABLE", "Service temporarily unavailable.")
		}
	}
}

func failure(w http.ResponseWriter, status int, code, message string) {
	jsonResponse(w, status, map[string]any{"error": map[string]string{"code": code, "message": message}})
}

func jsonResponse(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}
