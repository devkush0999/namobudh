package auth

import (
	"context"
	"errors"
	"net/mail"
	"strings"
	"unicode/utf8"
)

var (
	ErrInvalidEmail    = errors.New("invalid email")
	ErrInvalidPassword = errors.New("invalid password")
	ErrBusy            = errors.New("authentication temporarily busy")
)

type RegistrationRepository interface {
	CreatePending(ctx context.Context, email, passwordHash string) error
}

type PasswordHasher interface {
	Hash(password string) (string, error)
}

type Service struct {
	registrations RegistrationRepository
	passwords     PasswordHasher
	hashSlots     chan struct{}
}

func NewService(repo RegistrationRepository, hasher PasswordHasher, concurrentHashes int) *Service {
	return &Service{registrations: repo, passwords: hasher, hashSlots: make(chan struct{}, concurrentHashes)}
}

type RegisterInput struct {
	Email    string
	Password string
}

func (s *Service) Register(ctx context.Context, input RegisterInput) error {
	email := strings.ToLower(strings.TrimSpace(input.Email))
	address, err := mail.ParseAddress(email)
	if err != nil || address.Address != email || len(email) > 254 || !strings.Contains(address.Address[strings.LastIndex(address.Address, "@")+1:], ".") {
		return ErrInvalidEmail
	}
	// This first release accepts ASCII email addresses. Passwords can be Unicode.
	for _, r := range email {
		if r > 127 {
			return ErrInvalidEmail
		}
	}
	if !utf8.ValidString(input.Password) || len(input.Password) > 512 || utf8.RuneCountInString(input.Password) < 15 || utf8.RuneCountInString(input.Password) > 128 || strings.TrimSpace(input.Password) == "" {
		return ErrInvalidPassword
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	// Reject work above the configured memory budget; do not queue unbounded jobs.
	select {
	case s.hashSlots <- struct{}{}:
	default:
		return ErrBusy
	}
	defer func() { <-s.hashSlots }()
	hash, err := s.passwords.Hash(input.Password)
	if err != nil {
		return err
	}
	if err := ctx.Err(); err != nil {
		return err
	}
	return s.registrations.CreatePending(ctx, email, hash)
}
