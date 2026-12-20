package httpapi

import (
	"context"
	"log/slog"
	"net/http"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
)

type passwordResetService interface {
	ForgotPassword(context.Context, string) error
	ResetPassword(context.Context, auth.ResetPasswordInput) error
}

func forgotPassword(service passwordResetService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			Email string `json:"email"`
		}
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		if err := service.ForgotPassword(ctx, req.Email); err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusAccepted, map[string]any{"data": map[string]string{"status": "password_reset_requested"}})
	}
}

func resetPassword(service passwordResetService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			Email       string `json:"email"`
			Token       string `json:"token"`
			NewPassword string `json:"new_password"`
		}
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		if err := service.ResetPassword(ctx, auth.ResetPasswordInput{Email: req.Email, Token: req.Token, NewPassword: req.NewPassword}); err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusOK, map[string]any{"data": map[string]string{"status": "password_reset", "next_step": "login"}})
	}
}
