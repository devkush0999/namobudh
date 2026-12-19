package auth

import (
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

const (
	AccessTokenLifetime  = 15 * time.Minute
	RefreshTokenLifetime = 30 * 24 * time.Hour
	tokenIssuer          = "namobudh-api"
	tokenAudience        = "namobudh-mobile"
)

var ErrInvalidAccessToken = errors.New("invalid access token")

type AccessClaims struct {
	SessionID string `json:"sid"`
	TokenUse  string `json:"token_use"`
	jwt.RegisteredClaims
}

type AccessTokens struct{ key []byte }

func NewAccessTokens(key []byte) AccessTokens {
	return AccessTokens{key: append([]byte(nil), key...)}
}

func (t AccessTokens) Issue(userID, sessionID string, now time.Time) (string, error) {
	claims := AccessClaims{
		SessionID: sessionID, TokenUse: "access",
		RegisteredClaims: jwt.RegisteredClaims{
			Issuer: tokenIssuer, Subject: userID, Audience: jwt.ClaimStrings{tokenAudience},
			IssuedAt: jwt.NewNumericDate(now), ExpiresAt: jwt.NewNumericDate(now.Add(AccessTokenLifetime)),
		},
	}
	return jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(t.key)
}

func (t AccessTokens) Verify(raw string) (*AccessClaims, error) {
	claims := &AccessClaims{}
	token, err := jwt.ParseWithClaims(raw, claims, func(*jwt.Token) (any, error) { return t.key, nil },
		jwt.WithValidMethods([]string{jwt.SigningMethodHS256.Alg()}),
		jwt.WithIssuer(tokenIssuer), jwt.WithAudience(tokenAudience),
		jwt.WithExpirationRequired(), jwt.WithIssuedAt())
	if err != nil || !token.Valid || claims.Subject == "" || claims.SessionID == "" || claims.TokenUse != "access" || claims.IssuedAt == nil {
		return nil, ErrInvalidAccessToken
	}
	return claims, nil
}
