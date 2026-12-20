package product

import (
	"context"
	"net/url"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
)

type Question struct {
	ID          string   `json:"id"`
	Prompt      string   `json:"prompt"`
	Options     []string `json:"options"`
	Correct     *int     `json:"correct_index"`
	Explanation string   `json:"explanation"`
}

func validQuestions(kind string, questions []Question) bool {
	if len(questions) == 0 {
		return kind != "quiz"
	}
	if len(questions) > 10 || kind != "lesson" && kind != "quiz" {
		return false
	}
	ids := map[string]bool{}
	for _, q := range questions {
		if !valid(q.ID, 60) || ids[q.ID] || !valid(q.Prompt, 400) || !valid(q.Explanation, 600) || len(q.Options) < 2 || len(q.Options) > 6 || q.Correct == nil || *q.Correct < 0 || *q.Correct >= len(q.Options) {
			return false
		}
		ids[q.ID] = true
		seen := map[string]bool{}
		for _, o := range q.Options {
			k := strings.ToLower(strings.TrimSpace(o))
			if !valid(o, 200) || seen[k] {
				return false
			}
			seen[k] = true
		}
	}
	return true
}

type Content struct {
	Questions []Question `json:"questions"`
	ID        string     `json:"id"`
	Version   int        `json:"expected_version"`
	Locale    string     `json:"locale"`
	Kind      string     `json:"kind"`
	Title     string     `json:"title"`
	Body      string     `json:"body"`
	Source    string     `json:"source"`
	Licence   string     `json:"licence"`
	Language  string     `json:"original_language"`
	Due       time.Time  `json:"review_due"`
}

func Draft(ctx context.Context, tx pgx.Tx, r Request, in Content) (Result, error) {
	if !validQuestions(in.Kind, in.Questions) {
		return nil, Invalid
	}
	if len(in.Questions) == 0 {
		in.Questions = nil
	}
	u, err := url.Parse(in.Source)
	if err != nil || u.Scheme != "https" || u.Hostname() == "" || u.User != nil || !valid(in.Source, 1000) || !valid(in.Title, 200) || !valid(in.Body, 10000) || !valid(in.Licence, 200) || !valid(in.Language, 30) || !in.Due.After(time.Now()) || in.Version < 0 || in.Version > 1000000 || (in.ID == "") != (in.Version == 0) || in.ID != "" && !uuid.MatchString(in.ID) {
		return nil, Invalid
	}
	return one(ctx, tx, `insert into content_revisions(id,revision,locale,kind,title,body,source,licence,original_language,author,review_due,questions)
 select coalesce(nullif($1,'')::uuid,gen_random_uuid()),$2::int+1,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12 where editor($10)
 and ($2=0 or exists(select from content_revisions where id=nullif($1,'')::uuid and revision=$2 and locale=$3 and kind=$4 and published_at is not null))
 returning json_build_object('id',id,'revision',revision)`, in.ID, in.Version, in.Locale, in.Kind, in.Title, in.Body, in.Source, in.Licence, in.Language, r.Actor, in.Due, in.Questions)
}

func Drafts(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, "select * from content_revisions where editor($1) and published_at is null and id>"+after+" order by id", r.Actor, r.Before)
}

type Revision struct {
	Version int `json:"expected_version"`
}

func Publish(ctx context.Context, tx pgx.Tx, r Request, in Revision) (Result, error) {
	if in.Version < 1 {
		return nil, Invalid
	}
	var ok bool
	err := tx.QueryRow(ctx, `select true from content_revisions where id=$1 and revision=$2 and author<>$3 and editor($3) and review_due>now() and published_at is null for update`, r.ID, in.Version, r.Actor).Scan(&ok)
	if err != nil {
		return nil, err
	}
	if _, err = tx.Exec(ctx, "update content_revisions set withdrawn_at=now() where id=$1 and published_at is not null and withdrawn_at is null", r.ID); err != nil {
		return nil, err
	}
	return one(ctx, tx, `update content_revisions set reviewer=$3,published_at=now() where id=$1 and revision=$2 and editor($3) returning json_build_object('revision',revision)`, r.ID, in.Version, r.Actor)
}

func Withdraw(ctx context.Context, tx pgx.Tx, r Request, in Revision) (Result, error) {
	return one(ctx, tx, `update content_revisions set withdrawn_at=now() where id=$1 and revision=$2 and editor($3) and published_at is not null and withdrawn_at is null returning json_build_object('withdrawn',true)`, r.ID, in.Version, r.Actor)
}

const publicContent = `case when withdrawn then jsonb_build_object('withdrawn',true,'id',id,'revision',revision) else to_jsonb(c) end`

func (s *Store) ReadContent(ctx context.Context, id, locale, kind, cursor string) (Result, error) {
	var out Result
	if id != "" {
		if !uuid.MatchString(id) {
			return nil, Invalid
		}
		err := s.Pool.QueryRow(ctx, "select "+publicContent+" from published_content c where id=$1", id).Scan(&out)
		if err == pgx.ErrNoRows {
			return nil, Hidden
		}
		return out, err
	}
	if locale != "mr" && locale != "en" || len(kind) > 25 || cursor != "" && !uuid.MatchString(cursor) {
		return nil, Invalid
	}
	err := s.Pool.QueryRow(ctx, "select coalesce(json_agg(item),'[]') from (select "+publicContent+" item from published_content c where locale=$1 and id>"+after+" and ($3='' or kind=$3) order by id limit 20) page", locale, cursor, kind).Scan(&out)
	return out, err
}

// A rejected draft never replaces an existing published revision.
func DiscardDraft(ctx context.Context, tx pgx.Tx, r Request, in Revision) (Result, error) {
	return one(ctx, tx, `delete from content_revisions where id=$1 and revision=$2 and editor($3) and published_at is null returning json_build_object('discarded',true)`, r.ID, in.Version, r.Actor)
}
