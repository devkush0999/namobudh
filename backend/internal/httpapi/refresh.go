package httpapi

import (
	"context"
	"log/slog"
	"net/http"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
)

type refreshService interface {
	Refresh(context.Context, string) (auth.SessionResult, error)
}

func refresh(service refreshService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			RefreshToken string `json:"refresh_token"`
		}
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		result, err := service.Refresh(ctx, req.RefreshToken)
		if err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusOK, map[string]any{"data": result})
	}
}
