package httpapi

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/profile"
)

type profileService interface {
	Get(context.Context, string) (profile.Profile, error)
	Update(context.Context, string, profile.Patch) (profile.Profile, error)
}

func profileFailure(w http.ResponseWriter, logger *slog.Logger, err error) {
	switch {
	case errors.Is(err, profile.ErrInvalidProfile):
		failure(w, 422, "INVALID_PROFILE", "Check the profile fields and language.")
	case errors.Is(err, profile.ErrProfileUnavailable):
		failure(w, 404, "PROFILE_UNAVAILABLE", "Profile unavailable.")
	default:
		authFailure(w, logger, err)
	}
}
func getProfile(service profileService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		principal, ok := AuthenticatedPrincipal(r.Context())
		if !ok {
			authenticationRequired(w)
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		p, err := service.Get(ctx, principal.User.ID)
		if err != nil {
			profileFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusOK, map[string]any{"data": p})
	}
}
func updateProfile(service profileService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		principal, ok := AuthenticatedPrincipal(r.Context())
		if !ok {
			authenticationRequired(w)
			return
		}
		var req profile.Patch
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		p, err := service.Update(ctx, principal.User.ID, req)
		if err != nil {
			profileFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusOK, map[string]any{"data": p})
	}
}
