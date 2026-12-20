package auth

import (
	"context"
	"errors"
)

var ErrInvalidResetToken = errors.New("invalid or expired password reset token")

type PasswordResetRepository interface {
	RequestReset(context.Context, string) error
	ResetPending(context.Context, string, string) (bool, error)
	ResetPassword(context.Context, string, string, string) error
}

type PasswordResetService struct {
	repo      PasswordResetRepository
	passwords *Service
	tokens    EmailChallengeTokens
}

func NewPasswordResetService(repo PasswordResetRepository, passwords *Service, tokens EmailChallengeTokens) *PasswordResetService {
	return &PasswordResetService{repo: repo, passwords: passwords, tokens: tokens}
}

func (s *PasswordResetService) ForgotPassword(ctx context.Context, rawEmail string) error {
	email, err := canonicalEmail(rawEmail)
	if err != nil {
		return err
	}
	return s.repo.RequestReset(ctx, email)
}

type ResetPasswordInput struct {
	Email       string
	Token       string
	NewPassword string
}

func (s *PasswordResetService) ResetPassword(ctx context.Context, input ResetPasswordInput) error {
	email, err := canonicalEmail(input.Email)
	if err != nil {
		return err
	}
	if !validPassword(input.NewPassword) {
		return ErrInvalidPassword
	}
	challenge, valid := s.tokens.challenge(email, input.Token)
	if !valid {
		return ErrInvalidResetToken
	}
	pending, err := s.repo.ResetPending(ctx, email, challenge)
	if err != nil {
		return err
	}
	if !pending {
		return ErrInvalidResetToken
	}
	// Hash before starting the transaction. The repository consumes the
	// challenge atomically and revokes all sessions for the verified account.
	hash, err := s.passwords.hashPassword(ctx, input.NewPassword)
	if err != nil {
		return err
	}
	return s.repo.ResetPassword(ctx, email, challenge, hash)
}
