package auth

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"strings"
)

var ErrInvalidVerification = errors.New("invalid or expired verification token")

type VerificationRepository interface {
	RequestVerification(ctx context.Context, email string) error
	VerificationPending(ctx context.Context, email, challengeID string) (bool, error)
	ConfirmVerification(ctx context.Context, email, challengeID, passwordHash string) (string, error)
}

type VerificationService struct {
	repo      VerificationRepository
	passwords *Service
	tokens    VerificationTokens
}

func NewVerificationService(repo VerificationRepository, passwords *Service, tokens VerificationTokens) *VerificationService {
	return &VerificationService{repo: repo, passwords: passwords, tokens: tokens}
}

// The delivery worker can reconstruct a token from the challenge UUID and
// email without storing the bearer credential in the database.
type VerificationTokens struct{ key []byte }

func NewVerificationTokens(key []byte) VerificationTokens {
	return VerificationTokens{key: append([]byte(nil), key...)}
}

func (t VerificationTokens) Issue(email, challengeID string) string {
	mac := hmac.New(sha256.New, t.key)
	mac.Write([]byte("namo:email-verification:v1\x00" + challengeID + "\x00" + email))
	return challengeID + "." + base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
}

func (t VerificationTokens) challenge(email, token string) (string, bool) {
	id, signature, ok := strings.Cut(token, ".")
	if !ok || len(id) != 36 || len(signature) != 43 {
		return "", false
	}
	return id, hmac.Equal([]byte(t.Issue(email, id)), []byte(token))
}

func (s *VerificationService) Request(ctx context.Context, rawEmail string) error {
	email, err := canonicalEmail(rawEmail)
	if err != nil {
		return err
	}
	return s.repo.RequestVerification(ctx, email)
}

type VerifyInput struct {
	Email    string
	Token    string
	Password string
}

func (s *VerificationService) Verify(ctx context.Context, input VerifyInput) (string, error) {
	email, err := canonicalEmail(input.Email)
	if err != nil {
		return "", err
	}
	if !validPassword(input.Password) {
		return "", ErrInvalidPassword
	}
	id, valid := s.tokens.challenge(email, input.Token)
	if !valid {
		return "", ErrInvalidVerification
	}
	pending, err := s.repo.VerificationPending(ctx, email, id)
	if err != nil {
		return "", err
	}
	if !pending {
		return "", ErrInvalidVerification
	}
	// Password chosen by the owner when confirming the email. Never activate
	// the password from an unverified registration submitted by a third party.
	hash, err := s.passwords.hashPassword(ctx, input.Password)
	if err != nil {
		return "", err
	}
	return s.repo.ConfirmVerification(ctx, email, id, hash)
}
