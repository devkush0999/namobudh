package product

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"

	"regexp"
	"strings"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

type CloudMedia interface {
	Upload(string) map[string]any
	Verify(context.Context, string) error
	Download(string) string
	Destroy(context.Context, string) error
}
type Store struct {
	Pool  *pgxpool.Pool
	Cloud CloudMedia
}
type Request struct{ Actor, ID, Village, Before, Search, Key, Operation, Switch, Month, Entry, Session, Scope string }
type Result = json.RawMessage
type Action[T any] func(context.Context, pgx.Tx, Request, T) (Result, error)
type Empty struct{}

var (
	Recent     = errors.New("recent sign-in required")
	Limited    = errors.New("write quota reached")
	Invalid    = errors.New("invalid input")
	Conflict   = errors.New("state conflict")
	Hidden     = errors.New("record unavailable")
	Forbidden  = errors.New("permission denied")
	uuid       = regexp.MustCompile("^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$")
	keyPattern = regexp.MustCompile("^[A-Za-z0-9._:-]{8,100}$")
)

func valid(s string, max int) bool {
	return strings.TrimSpace(s) != "" && utf8.RuneCountInString(s) <= max && !strings.ContainsRune(s, 0)
}

func Run[T any](ctx context.Context, s *Store, r Request, in T, fn Action[T]) (Result, error) {
	for _, id := range []string{r.ID, r.Village, r.Before} {
		if id != "" && !uuid.MatchString(id) {
			return nil, Invalid
		}
	}
	if len(r.Search) > 160 || strings.ContainsRune(r.Search, 0) {
		return nil, Invalid
	}
	create := strings.HasPrefix(r.Operation, "POST ")
	if create && !keyPattern.MatchString(r.Key) {
		return nil, Invalid
	}
	write := !strings.HasPrefix(r.Operation, "GET ") && !strings.HasPrefix(r.Operation, "HEAD ")
	if write {
		if err := s.allow(ctx, r.Actor); err != nil {
			return nil, err
		}
	}
	var out Result
	err := pgx.BeginFunc(ctx, s.Pool, func(tx pgx.Tx) error {
		if write {
			// Serialize against closure and suspension. An earlier middleware check
			// alone could allow a waiting write to recreate data after deletion.
			var active bool
			err := tx.QueryRow(ctx, `select true from auth_users u join auth_sessions s on u.id=s.user_id
 where u.id=$1 and u.suspended_at is null and s.id=$2 and s.revoked_at is null and s.expires_at>clock_timestamp()
 for key share of u for share of s`, r.Actor, r.Session).Scan(&active)
			if errors.Is(err, pgx.ErrNoRows) {
				return Forbidden
			}
			if err != nil {
				return err
			}
		}
		if r.Scope != "" {
			if err := authorizeAdmin(ctx, tx, r, create); err != nil {
				return err
			}
		}
		if r.Switch != "" {
			var enabled bool
			if err := tx.QueryRow(ctx, "select enabled from product_switches where action=$1 for share", r.Switch).Scan(&enabled); err != nil {
				return err
			}
			if !enabled {
				return Forbidden
			}
		}
		if create {
			// Unique insert waits for concurrent retries. Only mutation acknowledgements are cached.
			payload, err := json.Marshal(in)
			if err != nil {
				return err
			}
			hash := sha256.Sum256(payload)
			tag, err := tx.Exec(ctx, "insert into command_receipts(actor,operation,key,digest) values($1,$2,$3,$4) on conflict do nothing", r.Actor, r.Operation, r.Key, hash[:])
			if err != nil {
				return err
			}
			if tag.RowsAffected() == 0 {
				err = tx.QueryRow(ctx, "select result from command_receipts where actor=$1 and operation=$2 and key=$3 and digest=$4", r.Actor, r.Operation, r.Key, hash[:]).Scan(&out)
				if errors.Is(err, pgx.ErrNoRows) {
					return Conflict
				}
				return err
			}
		}
		var err error
		out, err = fn(ctx, tx, r, in)
		if err != nil {
			return err
		}
		if create {
			_, err = tx.Exec(ctx, "update command_receipts set result=$4 where actor=$1 and operation=$2 and key=$3", r.Actor, r.Operation, r.Key, out)
		}
		return err
	})
	var pg *pgconn.PgError
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		return nil, Hidden
	case errors.As(err, &pg):
		switch pg.Code {
		case "23505", "40001", "40P01":
			return nil, Conflict
		case "23503":
			return nil, Hidden
		case "23514", "22007", "22008", "22P02":
			return nil, Invalid
		}
	}
	return out, err
}

func one(ctx context.Context, tx pgx.Tx, q string, args ...any) (Result, error) {
	var out Result
	err := tx.QueryRow(ctx, q, args...).Scan(&out)
	return out, err
}

// Only static SQL from the repository is passed here. Bind all caller input.
func list(ctx context.Context, tx pgx.Tx, q string, args ...any) (Result, error) {
	return one(ctx, tx, "select coalesce(json_agg(page),'[]') from ("+q+" limit 20) page", args...)
}

func ack(ctx context.Context, tx pgx.Tx, q string, args ...any) (Result, error) {
	_, err := tx.Exec(ctx, q, args...)
	return Result(`{"ok":true}`), err
}
