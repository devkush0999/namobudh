package auth

import (
	"context"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/binary"
	"errors"
	"fmt"
	"strings"
	"time"
)

var (
	ErrInvalidPhone = errors.New("invalid phone number")
	ErrInvalidOTP   = errors.New("invalid or expired mobile OTP")
)

const (
	PhoneOTPLifetime    = 5 * time.Minute
	PhoneOTPResendDelay = time.Minute
)

type PhoneOTPTokens struct {
	key     []byte
	purpose string
}

func NewPhoneOTPTokens(key []byte) PhoneOTPTokens {
	return PhoneOTPTokens{key: append([]byte(nil), key...), purpose: "phone-otp"}
}

func NewLinkPhoneTokens(key []byte) PhoneOTPTokens {
	return PhoneOTPTokens{key: append([]byte(nil), key...), purpose: "link-phone"}
}

// The server derives an unpredictable six-digit code from the randomly
// generated challenge UUID and a dedicated secret. No raw OTP is persisted.
func (t PhoneOTPTokens) Issue(phone, challenge string) string {
	mac := hmac.New(sha256.New, t.key)
	mac.Write([]byte("namo:" + t.purpose + ":v1\x00" + phone + "\x00" + challenge))
	value := binary.BigEndian.Uint64(mac.Sum(nil)[:8]) % 1000000
	return fmt.Sprintf("%06d", value)
}

func canonicalPhone(value string) (string, error) {
	phone := strings.TrimSpace(value)
	if strings.HasPrefix(phone, "+91") {
		phone = strings.TrimPrefix(phone, "+91")
	}
	if len(phone) != 10 || phone[0] < '6' || phone[0] > '9' || !asciiDigits(phone) {
		return "", ErrInvalidPhone
	}
	return "+91" + phone, nil
}

func asciiDigits(value string) bool {
	for i := 0; i < len(value); i++ {
		if value[i] < '0' || value[i] > '9' {
			return false
		}
	}
	return true
}

type PhoneOTPRepository interface {
	RequestOTP(context.Context, string) error
	ActiveChallenge(context.Context, string) (string, error)
	ConfirmOTP(context.Context, string, string, bool, [32]byte) (Principal, error)
}

type PhoneOTPService struct {
	repo   PhoneOTPRepository
	codes  PhoneOTPTokens
	access AccessTokens
}

func NewPhoneOTPService(repo PhoneOTPRepository, codes PhoneOTPTokens, access AccessTokens) *PhoneOTPService {
	return &PhoneOTPService{repo: repo, codes: codes, access: access}
}

func (s *PhoneOTPService) Request(ctx context.Context, rawPhone string) error {
	phone, err := canonicalPhone(rawPhone)
	if err != nil {
		return err
	}
	return s.repo.RequestOTP(ctx, phone)
}

type VerifyPhoneInput struct {
	PhoneNumber string
	OTP         string
}

func (s *PhoneOTPService) Verify(ctx context.Context, input VerifyPhoneInput) (SessionResult, error) {
	phone, err := canonicalPhone(input.PhoneNumber)
	if err != nil {
		return SessionResult{}, err
	}
	if len(input.OTP) != 6 || !asciiDigits(input.OTP) {
		return SessionResult{}, ErrInvalidOTP
	}
	challenge, err := s.repo.ActiveChallenge(ctx, phone)
	if err != nil {
		return SessionResult{}, err
	}
	matches := hmac.Equal([]byte(input.OTP), []byte(s.codes.Issue(phone, challenge)))
	var refresh string
	var digest [32]byte
	if matches {
		refresh, digest, err = newOpaqueToken()
		if err != nil {
			return SessionResult{}, err
		}
	}
	principal, err := s.repo.ConfirmOTP(ctx, phone, challenge, matches, digest)
	if err != nil {
		return SessionResult{}, err
	}
	access, err := s.access.Issue(principal.User.ID, principal.SessionID, time.Now())
	if err != nil {
		return SessionResult{}, err
	}
	return SessionResult{AccessToken: access, RefreshToken: refresh, TokenType: "Bearer",
		ExpiresIn: int64(AccessTokenLifetime / time.Second), RefreshExpiresIn: int64(RefreshTokenLifetime / time.Second),
		SessionID: principal.SessionID, User: principal.User}, nil
}
