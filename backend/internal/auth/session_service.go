package auth

import (
	"context"
	"encoding/hex"
	"errors"
	"strings"
)

var ErrInactiveSession = errors.New("inactive session")

type SessionIdentity struct {
	UserID    string
	SessionID string
}

// Principal contains the verified identity loaded from an active session.
// Feature handlers use this value instead of accepting a user ID from clients.
type Principal struct {
	SessionID string      `json:"session_id"`
	User      SessionUser `json:"user"`
}

type SessionRepository interface {
	FindActiveSession(context.Context, SessionIdentity) (Principal, error)
	RevokeSession(context.Context, SessionIdentity) error
}

type SessionService struct {
	repo   SessionRepository
	access AccessTokens
}

func NewSessionService(repo SessionRepository, access AccessTokens) *SessionService {
	return &SessionService{repo: repo, access: access}
}

func (s *SessionService) VerifyAccessToken(raw string) (SessionIdentity, error) {
	if len(raw) == 0 || len(raw) > 4096 {
		return SessionIdentity{}, ErrInvalidAccessToken
	}
	claims, err := s.access.Verify(raw)
	if err != nil || !validUUID(claims.Subject) || !validUUID(claims.SessionID) {
		return SessionIdentity{}, ErrInvalidAccessToken
	}
	return SessionIdentity{UserID: claims.Subject, SessionID: claims.SessionID}, nil
}

func validUUID(value string) bool {
	if len(value) != 36 || value[8] != '-' || value[13] != '-' || value[18] != '-' || value[23] != '-' {
		return false
	}
	digits := strings.ReplaceAll(value, "-", "")
	if len(digits) != 32 {
		return false
	}
	_, err := hex.DecodeString(digits)
	return err == nil
}

func (s *SessionService) ActiveSession(ctx context.Context, identity SessionIdentity) (Principal, error) {
	return s.repo.FindActiveSession(ctx, identity)
}

func (s *SessionService) Logout(ctx context.Context, identity SessionIdentity) error {
	return s.repo.RevokeSession(ctx, identity)
}
