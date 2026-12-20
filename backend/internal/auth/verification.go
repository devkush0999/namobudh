package auth

import (
	"context"
	"errors"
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
	tokens    EmailChallengeTokens
}

func NewVerificationService(repo VerificationRepository, passwords *Service, tokens EmailChallengeTokens) *VerificationService {
	return &VerificationService{repo: repo, passwords: passwords, tokens: tokens}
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
