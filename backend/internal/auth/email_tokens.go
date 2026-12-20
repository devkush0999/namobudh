package auth

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"strings"
)

// The delivery worker can reconstruct a token from the challenge UUID and
// email without storing the bearer credential in the database.
type EmailChallengeTokens struct {
	key     []byte
	purpose string
}

func NewVerificationTokens(key []byte) EmailChallengeTokens {
	return EmailChallengeTokens{key: append([]byte(nil), key...), purpose: "email-verification"}
}
func NewLinkEmailTokens(key []byte) EmailChallengeTokens {
	return EmailChallengeTokens{key: append([]byte(nil), key...), purpose: "link-email"}
}

func NewPasswordResetTokens(key []byte) EmailChallengeTokens {
	return EmailChallengeTokens{key: append([]byte(nil), key...), purpose: "password-reset"}
}

func (t EmailChallengeTokens) Issue(email, challengeID string) string {
	mac := hmac.New(sha256.New, t.key)
	mac.Write([]byte("namo:" + t.purpose + ":v1\x00" + challengeID + "\x00" + email))
	return challengeID + "." + base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
}

func (t EmailChallengeTokens) challenge(email, token string) (string, bool) {
	id, signature, ok := strings.Cut(token, ".")
	if !ok || !validUUID(id) || len(signature) != 43 {
		return "", false
	}
	return id, hmac.Equal([]byte(t.Issue(email, id)), []byte(token))
}
