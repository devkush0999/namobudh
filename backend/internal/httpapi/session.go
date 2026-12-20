package httpapi

import (
	"context"
	"log/slog"
	"net/http"
	"time"
)

func me(w http.ResponseWriter, r *http.Request) {
	principal, ok := AuthenticatedPrincipal(r.Context())
	if !ok {
		authenticationRequired(w)
		return
	}
	jsonResponse(w, http.StatusOK, map[string]any{"data": principal})
}

func logout(service sessionService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		identity, ok := accessIdentity(r.Context())
		if !ok {
			authenticationRequired(w)
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		if err := service.Logout(ctx, identity); err != nil {
			authFailure(w, logger, err)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	}
}
