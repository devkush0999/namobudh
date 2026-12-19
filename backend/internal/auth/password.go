package auth

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/base64"
	"errors"
	"fmt"
	"strings"

	"golang.org/x/crypto/argon2"
)

const (
	argonMemory      = 19 * 1024 // KiB
	argonIterations  = 2
	argonParallelism = 1
	argonSaltLength  = 16
	argonHashLength  = 32
)

type Argon2Hasher struct{}

func argonProfile() string {
	return fmt.Sprintf("$argon2id$v=%d$m=%d,t=%d,p=%d$", argon2.Version, argonMemory, argonIterations, argonParallelism)
}

func (Argon2Hasher) Hash(password string) (string, error) {
	salt := make([]byte, argonSaltLength)
	if _, err := rand.Read(salt); err != nil {
		return "", err
	}
	digest := argon2.IDKey([]byte(password), salt, argonIterations, argonMemory, argonParallelism, argonHashLength)
	encode := base64.RawStdEncoding.EncodeToString
	return argonProfile() + encode(salt) + "$" + encode(digest), nil
}

// Verify accepts the exact bounded Argon2id profile used by existing accounts.
// Reject unsupported parameters before allocating memory.
func (Argon2Hasher) Verify(password, encoded string) (bool, error) {
	payload, ok := strings.CutPrefix(encoded, argonProfile())
	if !ok {
		return false, errors.New("unsupported password hash profile")
	}
	encodedSalt, encodedDigest, ok := strings.Cut(payload, "$")
	if !ok {
		return false, errors.New("invalid password hash format")
	}
	if len(encodedSalt) != base64.RawStdEncoding.EncodedLen(argonSaltLength) || len(encodedDigest) != base64.RawStdEncoding.EncodedLen(argonHashLength) {
		return false, errors.New("invalid password hash length")
	}
	salt, err := base64.RawStdEncoding.Strict().DecodeString(encodedSalt)
	if err != nil || len(salt) != argonSaltLength {
		return false, errors.New("invalid password salt")
	}
	digest, err := base64.RawStdEncoding.Strict().DecodeString(encodedDigest)
	if err != nil || len(digest) != argonHashLength {
		return false, errors.New("invalid password digest")
	}
	computed := argon2.IDKey([]byte(password), salt, argonIterations, argonMemory, argonParallelism, argonHashLength)
	return subtle.ConstantTimeCompare(digest, computed) == 1, nil
}
