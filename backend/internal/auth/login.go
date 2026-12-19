package auth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"time"
)

var (
	ErrInvalidCredentials = errors.New("invalid credentials")
	ErrLoginRateLimited   = errors.New("login rate limited")
)

type LoginCredential struct {
	UserID       string
	PasswordHash string
}

type LoginRepository interface {
	ReserveLoginAttempt(context.Context, [32]byte) (bool, error)
	FindLoginCredential(context.Context, string) (*LoginCredential, error)
	CreateLoginSession(context.Context, LoginCredential, [32]byte) (string, error)
}

type PasswordVerifier interface {
	Verify(password, encoded string) (bool, error)
}

type LoginService struct {
	repo      LoginRepository
	passwords *Service
	verifier  PasswordVerifier
	dummyHash string
	access    AccessTokens
}

func NewLoginService(ctx context.Context, repo LoginRepository, passwords *Service, verifier PasswordVerifier, access AccessTokens) (*LoginService, error) {
	// A real Argon2id computation is performed for unknown accounts as well.
	dummyHash, err := passwords.hashPassword(ctx, "dummy password for account enumeration protection")
	if err != nil {
		return nil, err
	}
	return &LoginService{repo: repo, passwords: passwords, verifier: verifier, dummyHash: dummyHash, access: access}, nil
}

type LoginInput struct {
	Email    string
	Password string
}

type LoginUser struct {
	ID            string `json:"id"`
	Email         string `json:"email"`
	EmailVerified bool   `json:"email_verified"`
}

type LoginResult struct {
	AccessToken      string    `json:"access_token"`
	RefreshToken     string    `json:"refresh_token"`
	TokenType        string    `json:"token_type"`
	ExpiresIn        int64     `json:"expires_in"`
	RefreshExpiresIn int64     `json:"refresh_expires_in"`
	SessionID        string    `json:"session_id"`
	User             LoginUser `json:"user"`
}

func (s *LoginService) Login(ctx context.Context, input LoginInput) (LoginResult, error) {
	email, err := canonicalEmail(input.Email)
	if err != nil || !validPassword(input.Password) {
		return LoginResult{}, ErrInvalidCredentials
	}

	allowed, err := s.repo.ReserveLoginAttempt(ctx, sha256.Sum256([]byte(email)))
	if err != nil {
		return LoginResult{}, err
	}
	if !allowed {
		return LoginResult{}, ErrLoginRateLimited
	}

	credential, err := s.repo.FindLoginCredential(ctx, email)
	if err != nil {
		return LoginResult{}, err
	}
	hash := s.dummyHash
	if credential != nil {
		hash = credential.PasswordHash
	}
	matches, err := s.verifyPassword(ctx, input.Password, hash)
	if err != nil {
		return LoginResult{}, err
	}
	if credential == nil || !matches {
		return LoginResult{}, ErrInvalidCredentials
	}

	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		return LoginResult{}, err
	}
	refresh := base64.RawURLEncoding.EncodeToString(raw)
	digest := sha256.Sum256([]byte(refresh))
	sessionID, err := s.repo.CreateLoginSession(ctx, *credential, digest)
	if err != nil {
		return LoginResult{}, err
	}
	access, err := s.access.Issue(credential.UserID, sessionID, time.Now())
	if err != nil {
		return LoginResult{}, err
	}
	return LoginResult{
		AccessToken: access, RefreshToken: refresh, TokenType: "Bearer",
		ExpiresIn: int64(AccessTokenLifetime / time.Second), RefreshExpiresIn: int64(RefreshTokenLifetime / time.Second),
		SessionID: sessionID, User: LoginUser{ID: credential.UserID, Email: email, EmailVerified: true},
	}, nil
}

func (s *LoginService) verifyPassword(ctx context.Context, password, hash string) (bool, error) {
	release, err := s.passwords.acquireHashSlot(ctx)
	if err != nil {
		return false, err
	}
	defer release()
	matches, err := s.verifier.Verify(password, hash)
	if err != nil {
		// Corrupt stored credentials must fail closed and still consume the
		// normal password-verification work before returning a generic error.
		_, _ = s.verifier.Verify(password, s.dummyHash)
		return false, ErrInvalidCredentials
	}
	if err := ctx.Err(); err != nil {
		return false, err
	}
	return matches, nil
}
