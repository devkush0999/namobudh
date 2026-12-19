package httpapi

import (
	"context"
	"log/slog"
	"net/http"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
)

type verificationService interface {
	Request(context.Context, string) error
	Verify(context.Context, auth.VerifyInput) (string, error)
}

func requestEmailVerification(service verificationService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			Email string `json:"email"`
		}
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		if err := service.Request(ctx, req.Email); err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusAccepted, map[string]any{"data": map[string]string{"status": "verification_requested"}})
	}
}

func verifyEmail(service verificationService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			Email    string `json:"email"`
			Token    string `json:"token"`
			Password string `json:"password"`
		}
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		id, err := service.Verify(ctx, auth.VerifyInput{Email: req.Email, Token: req.Token, Password: req.Password})
		if err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusCreated, map[string]any{"data": map[string]string{"status": "email_verified", "user_id": id, "next_step": "login"}})
	}
}
