package product

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
)

type Event struct {
	Centre      string    `json:"centre_id"`
	Language    string    `json:"language"`
	Organiser   string    `json:"organiser"`
	Village     string    `json:"village_id"`
	Title       string    `json:"title"`
	Description string    `json:"description"`
	Venue       string    `json:"venue"`
	Start       time.Time `json:"starts_at"`
	End         time.Time `json:"ends_at"`
	Entry       string    `json:"entry"`
	Capacity    *int      `json:"capacity"`
}

func CreateEvent(ctx context.Context, tx pgx.Tx, r Request, e Event) (Result, error) {
	if !uuid.MatchString(e.Village) || !valid(e.Title, 120) || !valid(e.Description, 2000) || !valid(e.Venue, 180) || !e.Start.After(time.Now()) || !e.End.After(e.Start) {
		return nil, Invalid
	}
	if e.Centre != "" && (!uuid.MatchString(e.Centre) || !valid(e.Language, 50) || !valid(e.Organiser, 120)) {
		return nil, Invalid
	}
	return one(ctx, tx, `with s as (insert into submissions(village_id,author,kind,body) select $1,$2,'event',$3 where member_of($2,$1) and ($10='' or exists(select from centres where id=nullif($10,'')::uuid and village_id=$1 and has_grant($2,id,'publish'))) returning id)
 insert into events(id,title,venue,starts_at,ends_at,entry,capacity,centre_id,language,organiser) select id,$4,$5,$6,$7,$8,$9,nullif($10,'')::uuid,$11,$12 from s returning json_build_object('id',id,'version',1)`, e.Village, r.Actor, e.Description, e.Title, e.Venue, e.Start, e.End, e.Entry, e.Capacity, e.Centre, e.Language, e.Organiser)
}

const eventQuery = `select e.*,s.author,s.body description,s.version,
 case when s.state='cancelled' then s.state when e.ends_at<=now() then 'completed' else s.state end status,
 exists(select from saved_events where event_id=e.id and user_id=$1) saved,
 exists(select from event_guests where event_id=e.id and user_id=$1) joined,
 (select count(*) from event_guests where event_id=e.id) participant_count
 from events e join submissions s using(id) where not blocked($1,s.author) and s.state in ('published','cancelled')`

func Events(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, eventQuery+" and e.id>"+after+" and s.village_id=$3 and e.ends_at>now() order by e.id", r.Actor, r.Before, r.ID)
}

func EventDetail(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, "select row_to_json(d) from ("+eventQuery+" and e.id=$2) d", r.Actor, r.ID)
}

func MyEvents(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, eventQuery+" and e.id>"+after+` and (exists(select from saved_events where event_id=e.id and user_id=$1) or exists(select from event_guests where event_id=e.id and user_id=$1)) order by e.id`, r.Actor, r.Before)
}

func SaveEvent(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `insert into saved_events select $1,id from submissions where id=$2 and kind='event' and state='published' and not blocked($1,author) on conflict(user_id,event_id) do update set user_id=excluded.user_id returning json_build_object('saved',true)`, r.Actor, r.ID)
}

func UnsaveEvent(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return ack(ctx, tx, "delete from saved_events where user_id=$1 and event_id=$2", r.Actor, r.ID)
}

func RSVP(join bool) Action[Empty] {
	return func(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
		// Serialize on the occurrence before taking a fresh READ COMMITTED snapshot for counting.
		var capacity *int
		var eligible bool
		err := tx.QueryRow(ctx, `select capacity,state='published' and starts_at>clock_timestamp() and member_of($1,village_id) and not blocked($1,author)
 from submissions join events using(id) where id=$2 for update of submissions,events`, r.Actor, r.ID).Scan(&capacity, &eligible)
		if err != nil {
			return nil, err
		}
		if join {
			if !eligible {
				return nil, Hidden
			}
			if capacity == nil {
				return nil, Conflict
			}
			var full bool
			err = tx.QueryRow(ctx, `select count(*) >= $3 and count(*) filter(where user_id=$1)=0 from event_guests where event_id=$2`, r.Actor, r.ID, *capacity).Scan(&full)
			if err != nil {
				return nil, err
			}
			if full {
				return nil, Conflict
			}
			_, err = tx.Exec(ctx, "insert into event_guests(event_id,user_id) values($1,$2) on conflict do nothing", r.ID, r.Actor)
		} else {
			_, err = tx.Exec(ctx, "delete from event_guests where event_id=$1 and user_id=$2", r.ID, r.Actor)
		}
		if err != nil {
			return nil, err
		}
		if !eligible {
			return Result(`{"joined":false}`), nil
		}
		return EventDetail(ctx, tx, r, Empty{})
	}
}

// Calendar uses Indian calendar boundaries, independently of the database timezone.
func Calendar(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	month, err := time.ParseInLocation("2006-01", r.Month, time.FixedZone("IST", 19800))
	if err != nil || month.Year() < 1900 || month.Year() > 9998 {
		return nil, Invalid
	}
	switch r.Entry {
	case "", "open", "registration", "restricted", "unknown":
	default:
		return nil, Invalid
	}
	return list(ctx, tx, eventQuery+` and s.village_id=$3 and e.starts_at>=$4 and e.starts_at<$5 and ($6='' or e.entry=$6)
 and (nullif($2,'') is null or (e.starts_at,e.id)>(select starts_at,id from events where id=nullif($2,'')::uuid))
 order by e.starts_at,e.id`, r.Actor, r.Before, r.ID, month, month.AddDate(0, 1, 0), r.Entry)
}
