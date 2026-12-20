package profile

import (
	"context"
	"errors"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"
)

var (
	ErrInvalidProfile     = errors.New("invalid profile fields")
	ErrProfileUnavailable = errors.New("profile unavailable")
)

type Profile struct {
	UserID      string    `json:"user_id"`
	DisplayName string    `json:"display_name"`
	Profession  string    `json:"profession"`
	Interests   string    `json:"interests"`
	District    string    `json:"district"`
	Village     string    `json:"village"`
	Language    string    `json:"language"`
	UpdatedAt   time.Time `json:"updated_at"`
}

type Patch struct {
	DisplayName *string `json:"display_name"`
	Profession  *string `json:"profession"`
	Interests   *string `json:"interests"`
	District    *string `json:"district"`
	Village     *string `json:"village"`
	Language    *string `json:"language"`
}

type Repository interface {
	Get(context.Context, string) (Profile, error)
	Patch(context.Context, string, Patch) (Profile, error)
}

type Service struct{ repo Repository }

func NewService(repo Repository) *Service { return &Service{repo: repo} }
func (s *Service) Get(ctx context.Context, userID string) (Profile, error) {
	return s.repo.Get(ctx, userID)
}

func (s *Service) Update(ctx context.Context, userID string, input Patch) (Profile, error) {
	// Update only the supplied fields. Unicode length matches the
	// English/Marathi editor, and empty optional text clears that field.
	fields := []*string{input.DisplayName, input.Profession, input.Interests, input.District, input.Village, input.Language}
	supplied := false
	for _, field := range fields {
		if field == nil {
			continue
		}
		supplied = true
		*field = strings.TrimSpace(*field)
		if !utf8.ValidString(*field) || utf8.RuneCountInString(*field) > 90 || strings.IndexFunc(*field, unicode.IsControl) >= 0 {
			return Profile{}, ErrInvalidProfile
		}
	}
	if !supplied || (input.DisplayName != nil && *input.DisplayName == "") ||
		(input.Language != nil && *input.Language != "en" && *input.Language != "mr") {
		return Profile{}, ErrInvalidProfile
	}
	return s.repo.Patch(ctx, userID, input)
}
