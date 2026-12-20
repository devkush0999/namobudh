package httpapi

import (
	"context"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
)

type sessionService interface {
	VerifyAccessToken(string) (auth.SessionIdentity, error)
	ActiveSession(context.Context, auth.SessionIdentity) (auth.Principal, error)
	Logout(context.Context, auth.SessionIdentity) error
}

type authContextKey uint8

const (
	identityKey authContextKey = iota
	principalKey
)

// AuthenticatedPrincipal retrieves the verified user and active session
// attached by RequireActiveSession.
func AuthenticatedPrincipal(ctx context.Context) (auth.Principal, bool) {
	principal, ok := ctx.Value(principalKey).(auth.Principal)
	return principal, ok
}

func accessIdentity(ctx context.Context) (auth.SessionIdentity, bool) {
	identity, ok := ctx.Value(identityKey).(auth.SessionIdentity)
	return identity, ok
}

func authenticationRequired(w http.ResponseWriter) {
	w.Header().Set("WWW-Authenticate", `Bearer realm="namobudh-api"`)
	failure(w, http.StatusUnauthorized, "AUTHENTICATION_REQUIRED", "Sign in to continue.")
}

// requireAccessToken authenticates the signed bearer identity only.
// It is used for idempotent logout and as the first step of active-session
// authentication. Feature routes must use RequireActiveSession.
func requireAccessToken(service sessionService, logger *slog.Logger, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		headers := r.Header.Values("Authorization")
		if len(headers) == 0 {
			authenticationRequired(w)
			return
		}
		if len(headers) != 1 || len(headers[0]) > 4103 {
			authFailure(w, logger, auth.ErrInvalidAccessToken)
			return
		}
		parts := strings.Fields(headers[0])
		if len(parts) != 2 || !strings.EqualFold(parts[0], "Bearer") {
			authFailure(w, logger, auth.ErrInvalidAccessToken)
			return
		}
		identity, err := service.VerifyAccessToken(parts[1])
		if err != nil {
			authFailure(w, logger, err)
			return
		}
		ctx := context.WithValue(r.Context(), identityKey, identity)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// RequireActiveSession verifies the JWT, checks authoritative session state
// and passes the authenticated principal to the protected handler.
func RequireActiveSession(service sessionService, logger *slog.Logger, next http.Handler) http.Handler {
	return requireAccessToken(service, logger, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		identity, ok := accessIdentity(r.Context())
		if !ok {
			authenticationRequired(w)
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
		principal, err := service.ActiveSession(ctx, identity)
		cancel()
		if err != nil {
			authFailure(w, logger, err)
			return
		}
		ctx = context.WithValue(r.Context(), principalKey, principal)
		next.ServeHTTP(w, r.WithContext(ctx))
	}))
}
