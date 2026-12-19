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
	email, err := canonicalEmail(input.Email)
	if err != nil {
		return err
	}
	hash, err := s.hashPassword(ctx, input.Password)
	if err != nil {
		return err
	}
	return s.registrations.CreatePending(ctx, email, hash)
}

func canonicalEmail(raw string) (string, error) {
	email := strings.ToLower(strings.TrimSpace(raw))
	address, err := mail.ParseAddress(email)
	if err != nil || address.Address != email || len(email) > 254 || !strings.Contains(address.Address[strings.LastIndex(address.Address, "@")+1:], ".") {
		return "", ErrInvalidEmail
	}
	// This first release accepts ASCII email addresses. Passwords can be Unicode.
	for _, r := range email {
		if r > 127 {
			return "", ErrInvalidEmail
		}
	}
	return email, nil
}

func validPassword(password string) bool {
	return utf8.ValidString(password) && len(password) <= 512 && utf8.RuneCountInString(password) >= 15 && utf8.RuneCountInString(password) <= 128 && strings.TrimSpace(password) != ""
}

func (s *Service) hashPassword(ctx context.Context, password string) (string, error) {
	if !validPassword(password) {
		return "", ErrInvalidPassword
	}
	release, err := s.acquireHashSlot(ctx)
	if err != nil {
		return "", err
	}
	defer release()
	hash, err := s.passwords.Hash(password)
	if err != nil {
		return "", err
	}
	if err := ctx.Err(); err != nil {
		return "", err
	}
	return hash, nil
}

func (s *Service) acquireHashSlot(ctx context.Context) (func(), error) {
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	// Share the memory budget across registration, verification and login.
	select {
	case s.hashSlots <- struct{}{}:
		return func() { <-s.hashSlots }, nil
	default:
		return nil, ErrBusy
	}
}
