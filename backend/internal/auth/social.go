package auth

import (
	"context"
	"crypto/sha256"
	"time"
)

const SocialChallengeLifetime = 5 * time.Minute

type SocialVerifier interface {
	Available(string) error
	Verify(context.Context, string, string) (SocialIdentity, error)
}
type SocialRepository interface {
	CreateChallenge(context.Context, string, [32]byte) error
	SignIn(context.Context, SocialIdentity, [32]byte, [32]byte) (Principal, error)
}

type SocialService struct {
	repo     SocialRepository
	verifier SocialVerifier
	access   AccessTokens
}

func NewSocialService(repo SocialRepository, verifier SocialVerifier, access AccessTokens) *SocialService {
	return &SocialService{repo: repo, verifier: verifier, access: access}
}

func (s *SocialService) Challenge(ctx context.Context, provider string) (string, error) {
	if err := s.verifier.Available(provider); err != nil {
		return "", err
	}
	nonce, digest, err := newOpaqueToken()
	if err != nil {
		return "", err
	}
	if err := s.repo.CreateChallenge(ctx, provider, digest); err != nil {
		return "", err
	}
	return nonce, nil
}

func (s *SocialService) SignIn(ctx context.Context, provider, idToken string) (SessionResult, error) {
	identity, err := s.verifier.Verify(ctx, provider, idToken)
	if err != nil {
		return SessionResult{}, err
	}
	nonce := sha256.Sum256([]byte(identity.Nonce))
	refresh, digest, err := newOpaqueToken()
	if err != nil {
		return SessionResult{}, err
	}
	principal, err := s.repo.SignIn(ctx, identity, nonce, digest)
	if err != nil {
		return SessionResult{}, err
	}
	access, err := s.access.Issue(principal.User.ID, principal.SessionID, time.Now())
	if err != nil {
		return SessionResult{}, err
	}
	return SessionResult{AccessToken: access, RefreshToken: refresh, TokenType: "Bearer",
		ExpiresIn: int64(AccessTokenLifetime / time.Second), RefreshExpiresIn: int64(RefreshTokenLifetime / time.Second),
		SessionID: principal.SessionID, User: principal.User}, nil
}
