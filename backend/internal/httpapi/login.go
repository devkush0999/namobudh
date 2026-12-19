package httpapi

import (
	"context"
	"log/slog"
	"net/http"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
)

type loginService interface {
	Login(context.Context, auth.LoginInput) (auth.SessionResult, error)
}

func login(service loginService, logger *slog.Logger) http.HandlerFunc {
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
		result, err := service.Login(ctx, auth.LoginInput{Email: req.Email, Password: req.Password})
		if err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusOK, map[string]any{"data": result})
	}
}
