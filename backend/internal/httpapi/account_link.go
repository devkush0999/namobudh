package httpapi

import (
	"context"
	"log/slog"
	"net/http"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/auth"
)

type accountLinkService interface {
	List(context.Context, string) ([]auth.LinkedAccount, error)
	RequestContact(context.Context, auth.SessionIdentity, string, string) error
	ConfirmContact(context.Context, auth.SessionIdentity, auth.ConfirmLinkInput) error
	SocialChallenge(context.Context, auth.SessionIdentity, string) (string, error)
	ConfirmSocial(context.Context, auth.SessionIdentity, string, string) error
}

func linkOwner(r *http.Request) (auth.SessionIdentity, bool) {
	principal, ok := AuthenticatedPrincipal(r.Context())
	return auth.SessionIdentity{UserID: principal.User.ID, SessionID: principal.SessionID}, ok
}

func linkedAccounts(service accountLinkService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		owner, ok := linkOwner(r)
		if !ok {
			authenticationRequired(w)
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		accounts, err := service.List(ctx, owner.UserID)
		if err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusOK, map[string]any{"data": accounts})
	}
}
func requestContactLink(service accountLinkService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		owner, ok := linkOwner(r)
		if !ok {
			authenticationRequired(w)
			return
		}
		var req struct {
			Method      string `json:"method"`
			Destination string `json:"destination"`
		}
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		if err := service.RequestContact(ctx, owner, req.Method, req.Destination); err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusAccepted, map[string]any{"data": map[string]any{"status": "link_requested", "resend_after": 60}})
	}
}
func confirmContactLink(service accountLinkService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		owner, ok := linkOwner(r)
		if !ok {
			authenticationRequired(w)
			return
		}
		var req struct {
			Method      string `json:"method"`
			Destination string `json:"destination"`
			Code        string `json:"code"`
			Password    string `json:"password"`
		}
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		if err := service.ConfirmContact(ctx, owner, auth.ConfirmLinkInput{Method: req.Method, Destination: req.Destination, Code: req.Code, Password: req.Password}); err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusOK, map[string]any{"data": map[string]string{"status": "account_linked", "method": req.Method}})
	}
}
func requestSocialLink(service accountLinkService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		owner, ok := linkOwner(r)
		if !ok {
			authenticationRequired(w)
			return
		}
		var req struct {
			Provider string `json:"provider"`
		}
		if !decodeJSON(w, r, &req) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		nonce, err := service.SocialChallenge(ctx, owner, req.Provider)
		if err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusCreated, map[string]any{"data": map[string]any{"nonce": nonce, "expires_in": int(auth.SocialChallengeLifetime / time.Second)}})
	}
}
func confirmSocialLink(service accountLinkService, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		owner, ok := linkOwner(r)
		if !ok {
			authenticationRequired(w)
			return
		}
		var req struct {
			Provider string `json:"provider"`
			IDToken  string `json:"id_token"`
		}
		if !decodeJSONLimit(w, r, &req, 16*1024) {
			return
		}
		ctx, cancel := context.WithTimeout(r.Context(), 8*time.Second)
		defer cancel()
		if err := service.ConfirmSocial(ctx, owner, req.Provider, req.IDToken); err != nil {
			authFailure(w, logger, err)
			return
		}
		jsonResponse(w, http.StatusOK, map[string]any{"data": map[string]string{"status": "account_linked", "method": req.Provider}})
	}
}
