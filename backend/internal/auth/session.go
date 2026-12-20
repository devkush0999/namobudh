package auth

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
)

type SessionUser struct {
	ID                  string `json:"id"`
	Email               string `json:"email"`
	EmailVerified       bool   `json:"email_verified"`
	PhoneNumber         string `json:"phone_number,omitempty"`
	PhoneVerified       bool   `json:"phone_verified,omitempty"`
	SocialProvider      string `json:"social_provider,omitempty"`
	SocialEmail         string `json:"social_email,omitempty"`
	SocialEmailVerified bool   `json:"social_email_verified,omitempty"`
}

type SessionResult struct {
	AccessToken      string      `json:"access_token"`
	RefreshToken     string      `json:"refresh_token"`
	TokenType        string      `json:"token_type"`
	ExpiresIn        int64       `json:"expires_in"`
	RefreshExpiresIn int64       `json:"refresh_expires_in"`
	SessionID        string      `json:"session_id"`
	User             SessionUser `json:"user"`
}

// The database holds the SHA-256 digest of the randomly generated bearer token.
func newOpaqueToken() (string, [32]byte, error) {
	var raw [32]byte
	if _, err := rand.Read(raw[:]); err != nil {
		return "", [32]byte{}, err
	}
	token := base64.RawURLEncoding.EncodeToString(raw[:])
	return token, sha256.Sum256([]byte(token)), nil
}

func refreshTokenDigest(token string) ([32]byte, error) {
	if len(token) != base64.RawURLEncoding.EncodedLen(32) {
		return [32]byte{}, ErrInvalidRefreshToken
	}
	raw, err := base64.RawURLEncoding.Strict().DecodeString(token)
	if err != nil || len(raw) != 32 {
		return [32]byte{}, ErrInvalidRefreshToken
	}
	return sha256.Sum256([]byte(token)), nil
}
