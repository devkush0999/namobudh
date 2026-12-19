package auth

import (
	"context"
	"errors"
	"time"
)

var (
	ErrInvalidRefreshToken = errors.New("invalid or expired refresh token")
	ErrRefreshReplay       = errors.New("refresh token replay detected")
	ErrRefreshRateLimited  = errors.New("refresh rate limited")
)

type RefreshSession struct {
	ID        string
	User      SessionUser
	ExpiresAt time.Time
}

type RefreshRepository interface {
	RotateRefreshToken(ctx context.Context, current, next [32]byte) (RefreshSession, error)
}

type RefreshService struct {
	repo   RefreshRepository
	access AccessTokens
}

func NewRefreshService(repo RefreshRepository, access AccessTokens) *RefreshService {
	return &RefreshService{repo: repo, access: access}
}

func (s *RefreshService) Refresh(ctx context.Context, token string) (SessionResult, error) {
	current, err := refreshTokenDigest(token)
	if err != nil {
		return SessionResult{}, err
	}
	nextToken, nextDigest, err := newRefreshToken()
	if err != nil {
		return SessionResult{}, err
	}
	session, err := s.repo.RotateRefreshToken(ctx, current, nextDigest)
	if err != nil {
		return SessionResult{}, err
	}
	now := time.Now().UTC().Truncate(time.Second)
	sessionExpiry := session.ExpiresAt.UTC().Truncate(time.Second)
	if !sessionExpiry.After(now) {
		return SessionResult{}, ErrInvalidRefreshToken
	}
	accessExpiry := now.Add(AccessTokenLifetime)
	if accessExpiry.After(sessionExpiry) {
		accessExpiry = sessionExpiry
	}
	access, err := s.access.issue(session.User.ID, session.ID, now, accessExpiry)
	if err != nil {
		return SessionResult{}, err
	}
	return SessionResult{
		AccessToken: access, RefreshToken: nextToken, TokenType: "Bearer",
		ExpiresIn: int64(accessExpiry.Sub(now) / time.Second), RefreshExpiresIn: int64(sessionExpiry.Sub(now) / time.Second),
		SessionID: session.ID, User: session.User,
	}, nil
}
