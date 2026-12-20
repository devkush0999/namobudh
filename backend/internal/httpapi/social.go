package httpapi

import (
	"context"
	"log/slog"
	"net/http"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
)

type socialService interface {
	Challenge(context.Context, string) (string, error)
	SignIn(context.Context, string, string) (auth.SessionResult, error)
}

func socialChallenge(service socialService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			Provider string `json:"provider"`
		}
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		nonce, err := service.Challenge(ctx, req.Provider)
		if err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusCreated, map[string]any{"data": map[string]any{"nonce": nonce, "expires_in": int(auth.SocialChallengeLifetime / time.Second)}})
	}
}
func socialSignIn(service socialService, provider string, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			IDToken string `json:"id_token"`
		}
		if !decodeJSONLimit(w, r, &req, 16*1024) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 8*time.Second)
		defer cancel()
		result, err := service.SignIn(ctx, provider, req.IDToken)
		if err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusOK, map[string]any{"data": result})
	}
}
