package auth

import (
	"context"
	"errors"
	"strings"
	"testing"
)

type repoFunc func(context.Context, string, string) error

func (f repoFunc) CreatePending(ctx context.Context, email, hash string) error {
	return f(ctx, email, hash)
}

type hashFunc func(string) (string, error)

func (f hashFunc) Hash(password string) (string, error) { return f(password) }

func TestRegister(t *testing.T) {
	called := 0
	svc := NewService(repoFunc(func(_ context.Context, email, hash string) error {
		called++
		if email != "test@example.org" || hash != "hashed" {
			t.Fatalf("unexpected persistence values")
		}
		return nil
	}), hashFunc(func(string) (string, error) { return "hashed", nil }), 1)
	for _, tc := range []struct {
		email, password string
		want            error
	}{
		{" Test@Example.org ", "a valid sample password", nil},
		{"invalid", "a valid sample password", ErrInvalidEmail},
		{"test@example.org", "short", ErrInvalidPassword},
		{"test@example.org", strings.Repeat("x", 129), ErrInvalidPassword},
	} {
		if err := svc.Register(context.Background(), RegisterInput{Email: tc.email, Password: tc.password}); !errors.Is(err, tc.want) {
			t.Fatalf("got %v, want %v", err, tc.want)
		}
	}
	if called != 1 {
		t.Fatalf("persisted %d registrations", called)
	}
}

func TestRegisterBoundsHashConcurrency(t *testing.T) {
	entered, release, done := make(chan struct{}), make(chan struct{}), make(chan error, 1)
	svc := NewService(repoFunc(func(context.Context, string, string) error { return nil }), hashFunc(func(string) (string, error) { close(entered); <-release; return "hashed", nil }), 1)
	input := RegisterInput{Email: "test@example.org", Password: "a valid sample password"}
	go func() { done <- svc.Register(context.Background(), input) }()
	<-entered
	err := svc.Register(context.Background(), input)
	close(release)
	if !errors.Is(err, ErrBusy) {
		t.Fatalf("got %v, want busy", err)
	}
	if err := <-done; err != nil {
		t.Fatal(err)
	}
}

func TestArgon2Hasher(t *testing.T) {
	first, err := (Argon2Hasher{}).Hash("a valid sample password")
	if err != nil {
		t.Fatal(err)
	}
	second, err := (Argon2Hasher{}).Hash("a valid sample password")
	if err != nil {
		t.Fatal(err)
	}
	if first == second || !strings.HasPrefix(first, "$argon2id$v=19$m=19456,t=2,p=1$") || strings.Contains(first, "a valid sample password") {
		t.Fatal("unexpected password hash")
	}
}
