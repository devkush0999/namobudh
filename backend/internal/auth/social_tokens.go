package auth

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

var (
	ErrInvalidSocialProvider     = errors.New("unsupported social provider")
	ErrSocialProviderUnavailable = errors.New("social provider unavailable")
	ErrInvalidSocialToken        = errors.New("invalid or expired provider token")
	ErrInvalidSocialChallenge    = errors.New("invalid or expired social challenge")
	ErrAccountLinkRequired       = errors.New("existing account requires explicit linking")
)

type SocialIdentity struct {
	Provider, Subject, Email, Nonce string
	EmailVerified                   bool
}

type socialClaims struct {
	Nonce           string          `json:"nonce"`
	AuthorizedParty string          `json:"azp"`
	Email           string          `json:"email"`
	EmailVerified   json.RawMessage `json:"email_verified"`
	jwt.RegisteredClaims
}

type providerConfig struct {
	audiences []string
	issuers   []string
	keys      *providerKeys
}

type SocialTokenVerifier struct {
	providers map[string]providerConfig
}

func NewSocialTokenVerifier(googleClientIDs, appleClientIDs []string, client *http.Client) *SocialTokenVerifier {
	if client == nil {
		client = &http.Client{Timeout: 5 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	}
	return &SocialTokenVerifier{providers: map[string]providerConfig{
		"google": {audiences: append([]string(nil), googleClientIDs...), issuers: []string{"https://accounts.google.com", "accounts.google.com"}, keys: newProviderKeys("https://www.googleapis.com/oauth2/v3/certs", client)},
		"apple":  {audiences: append([]string(nil), appleClientIDs...), issuers: []string{"https://appleid.apple.com"}, keys: newProviderKeys("https://appleid.apple.com/auth/keys", client)},
	}}
}

func (v *SocialTokenVerifier) Available(provider string) error {
	config, ok := v.providers[provider]
	if !ok {
		return ErrInvalidSocialProvider
	}
	if len(config.audiences) == 0 {
		return ErrSocialProviderUnavailable
	}
	return nil
}

func (v *SocialTokenVerifier) Verify(ctx context.Context, provider, raw string) (SocialIdentity, error) {
	if err := v.Available(provider); err != nil {
		return SocialIdentity{}, err
	}
	if len(raw) == 0 || len(raw) > 12*1024 {
		return SocialIdentity{}, ErrInvalidSocialToken
	}
	config := v.providers[provider]
	claims := &socialClaims{}
	token, err := jwt.ParseWithClaims(raw, claims, func(token *jwt.Token) (any, error) {
		kid, ok := token.Header["kid"].(string)
		if !ok {
			return nil, ErrInvalidSocialToken
		}
		return config.keys.Key(ctx, kid)
	}, jwt.WithValidMethods([]string{"RS256"}), jwt.WithAudience(config.audiences...),
		jwt.WithExpirationRequired(), jwt.WithIssuedAt(), jwt.WithLeeway(30*time.Second), jwt.WithStrictDecoding())
	if errors.Is(err, ErrSocialProviderUnavailable) {
		return SocialIdentity{}, ErrSocialProviderUnavailable
	}
	if errors.Is(err, context.Canceled) || errors.Is(err, context.DeadlineExceeded) {
		return SocialIdentity{}, err
	}
	if err != nil || !token.Valid || claims.IssuedAt == nil || !contains(config.issuers, claims.Issuer) || len(claims.Subject) == 0 || len(claims.Subject) > 255 || strings.TrimSpace(claims.Subject) != claims.Subject || strings.ContainsRune(claims.Subject, '\x00') {
		return SocialIdentity{}, ErrInvalidSocialToken
	}
	if (len(claims.Audience) > 1 && claims.AuthorizedParty == "") || (claims.AuthorizedParty != "" && !contains(config.audiences, claims.AuthorizedParty)) {
		return SocialIdentity{}, ErrInvalidSocialToken
	}
	// Nonce must have the exact format of a server-issued random challenge.
	nonce, err := base64.RawURLEncoding.Strict().DecodeString(claims.Nonce)
	if err != nil || len(nonce) != 32 || len(claims.Nonce) != 43 {
		return SocialIdentity{}, ErrInvalidSocialChallenge
	}
	verified := string(claims.EmailVerified) == "true" || string(claims.EmailVerified) == `"true"`
	email, err := canonicalEmail(claims.Email)
	if err != nil {
		email = ""
		verified = false
	}
	return SocialIdentity{Provider: provider, Subject: claims.Subject, Email: email, EmailVerified: verified, Nonce: claims.Nonce}, nil
}

func contains(values []string, value string) bool {
	for _, candidate := range values {
		if candidate == value {
			return true
		}
	}
	return false
}
