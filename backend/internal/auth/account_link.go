package auth

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"errors"
	"time"
)

var (
	ErrInvalidLinkMethod    = errors.New("invalid account-link method")
	ErrRecentSignInRequired = errors.New("recent sign-in required")
	ErrLinkConflict         = errors.New("login method already linked")
	ErrInvalidLinkChallenge = errors.New("invalid or expired account-link challenge")
)

const LinkRecentLifetime = 15 * time.Minute
const LinkEmailLifetime = 15 * time.Minute

type LinkedAccount struct {
	Method     string    `json:"method"`
	Identifier string    `json:"identifier,omitempty"`
	LinkedAt   time.Time `json:"linked_at"`
}

type AccountLinkRepository interface {
	List(context.Context, string) ([]LinkedAccount, error)
	RequestContact(context.Context, SessionIdentity, string, string) error
	ContactChallenge(context.Context, SessionIdentity, string, string) (string, error)
	CompleteContact(context.Context, SessionIdentity, string, string, string, bool, string) error
	CreateSocialLinkChallenge(context.Context, SessionIdentity, string, [32]byte) error
	CompleteSocialLink(context.Context, SessionIdentity, SocialIdentity, [32]byte) error
}

type AccountLinkService struct {
	repo        AccountLinkRepository
	emailTokens EmailChallengeTokens
	phoneTokens PhoneOTPTokens
	passwords   *Service
	social      SocialVerifier
}

func NewAccountLinkService(repo AccountLinkRepository, emailTokens EmailChallengeTokens, phoneTokens PhoneOTPTokens, passwords *Service, social SocialVerifier) *AccountLinkService {
	return &AccountLinkService{repo: repo, emailTokens: emailTokens, phoneTokens: phoneTokens, passwords: passwords, social: social}
}

func (s *AccountLinkService) List(ctx context.Context, userID string) ([]LinkedAccount, error) {
	return s.repo.List(ctx, userID)
}

func linkDestination(method, value string) (string, error) {
	switch method {
	case "email":
		return canonicalEmail(value)
	case "phone":
		return canonicalPhone(value)
	default:
		return "", ErrInvalidLinkMethod
	}
}
func (s *AccountLinkService) RequestContact(ctx context.Context, owner SessionIdentity, method, value string) error {
	dest, err := linkDestination(method, value)
	if err != nil {
		return err
	}
	return s.repo.RequestContact(ctx, owner, method, dest)
}

type ConfirmLinkInput struct {
	Method, Destination, Code, Password string
}

func (s *AccountLinkService) ConfirmContact(ctx context.Context, owner SessionIdentity, input ConfirmLinkInput) error {
	dest, err := linkDestination(input.Method, input.Destination)
	if err != nil {
		return err
	}
	challenge, err := s.repo.ContactChallenge(ctx, owner, input.Method, dest)
	if err != nil {
		return err
	}
	if input.Method == "phone" {
		if len(input.Code) != 6 || !asciiDigits(input.Code) {
			return ErrInvalidLinkChallenge
		}
		matches := hmac.Equal([]byte(input.Code), []byte(s.phoneTokens.Issue(dest, challenge)))
		return s.repo.CompleteContact(ctx, owner, "phone", dest, challenge, matches, "")
	}
	signed, valid := s.emailTokens.challenge(dest, input.Code)
	if !valid || signed != challenge {
		return ErrInvalidLinkChallenge
	}
	hash, err := s.passwords.hashPassword(ctx, input.Password)
	if err != nil {
		return err
	}
	return s.repo.CompleteContact(ctx, owner, "email", dest, challenge, true, hash)
}

func (s *AccountLinkService) SocialChallenge(ctx context.Context, owner SessionIdentity, provider string) (string, error) {
	if err := s.social.Available(provider); err != nil {
		return "", err
	}
	nonce, digest, err := newOpaqueToken()
	if err != nil {
		return "", err
	}
	if err := s.repo.CreateSocialLinkChallenge(ctx, owner, provider, digest); err != nil {
		return "", err
	}
	return nonce, nil
}

func (s *AccountLinkService) ConfirmSocial(ctx context.Context, owner SessionIdentity, provider, raw string) error {
	verified, err := s.social.Verify(ctx, provider, raw)
	if err != nil {
		return err
	}
	return s.repo.CompleteSocialLink(ctx, owner, verified, sha256.Sum256([]byte(verified.Nonce)))
}
