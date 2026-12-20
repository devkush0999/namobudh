package product

import (
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"time"

	"github.com/devkush0999/namobudh/backend/internal/cloudinary"
	"github.com/jackc/pgx/v5"
)

type MediaInput struct {
	Submission string `json:"submission_id"`
	Purpose    string `json:"purpose"`
}

func (s *Store) Presign(ctx context.Context, tx pgx.Tx, r Request, in MediaInput) (Result, error) {
	if s.Cloud == nil {
		return nil, cloudinary.ErrUnavailable
	}
	if in.Purpose == "submission" && uuid.MatchString(in.Submission) {
		var ok bool
		if err := tx.QueryRow(ctx, `select true from submissions where id=$1 and author=$2 and kind in ('listing','event','post','question') and state in ('pending','published') for update`, in.Submission, r.Actor).Scan(&ok); err != nil {
			return nil, err
		}
	} else if in.Purpose != "avatar" || in.Submission != "" {
		return nil, Invalid
	}
	// Serialize reservations across replicas, including avatar replacement.
	var active bool
	if err := tx.QueryRow(ctx, "select true from auth_users where id=$1 for no key update", r.Actor).Scan(&active); err != nil {
		return nil, err
	}
	var id string
	err := tx.QueryRow(ctx, `insert into media_assets(owner_id,submission_id,cleanup_at)
 select $1,nullif($2,'')::uuid,now()+interval '15 minutes'
 where (select count(*) from media_assets where owner_id=$1 and created_at>now()-interval '1 day')<25
 and (select count(*) from media_assets where owner_id=$1 and submission_id is not distinct from nullif($2,'')::uuid and state<>'deleting'
 and (state<>'reserved' or cleanup_at>now()))<5 returning id`, r.Actor, in.Submission).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, Limited
	}
	if err != nil {
		return nil, err
	}
	return json.Marshal(s.Cloud.Upload(id))
}
func (s *Store) ConfirmMedia(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	if s.Cloud == nil {
		return nil, cloudinary.ErrUnavailable
	}
	var avatar bool
	err := tx.QueryRow(ctx, `select submission_id is null from media_assets where id=$1 and owner_id=$2 and state='reserved' and cleanup_at>now()`, r.ID, r.Actor).Scan(&avatar)
	if err != nil {
		return nil, err
	}
	if err = s.Cloud.Verify(ctx, r.ID); err != nil {
		if errors.Is(err, cloudinary.ErrInvalid) {
			return nil, Invalid
		}
		return nil, err
	}
	state := "pending"
	if avatar {
		state = "published"
		if _, err = tx.Exec(ctx, "update media_assets set state='deleting',cleanup_at=now() where owner_id=$1 and submission_id is null and state='published'", r.Actor); err != nil {
			return nil, err
		}
	}
	return one(ctx, tx, `update media_assets set state=$3,cleanup_at=null where id=$1 and owner_id=$2 and state='reserved' and cleanup_at>clock_timestamp() returning json_build_object('id',id,'state',state)`, r.ID, r.Actor, state)
}

const visibleMedia = ` from media_assets m left join submissions s on m.submission_id=s.id
 where m.state in ('pending','published') and (m.owner_id=$1 or moderates($1,s.village_id)
 or (m.state='published' and s.state='published' and not blocked($1,m.owner_id)
 and (s.kind='event' or (s.kind='listing' and exists(select from active_listings where id=s.id))
 or in_circle($1,s.circle_id))))`

func Gallery(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, "select m.id,m.state"+visibleMedia+" and m.submission_id=$2 order by m.id", r.Actor, r.ID)
}
func (s *Store) MediaLink(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	if s.Cloud == nil {
		return nil, cloudinary.ErrUnavailable
	}
	var id string
	err := tx.QueryRow(ctx, "select m.id"+visibleMedia+" and m.id=$2", r.Actor, r.ID).Scan(&id)
	if err != nil {
		return nil, err
	}
	return json.Marshal(map[string]string{"url": s.Cloud.Download(id)})
}
func Avatar(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `select json_build_object('id',(select id from media_assets where owner_id=$1 and submission_id is null and state='published'))`, r.Actor)
}
func RemoveMedia(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, "update media_assets set state='deleting',cleanup_at=now() where owner_id=$1 and id=$2 returning json_build_object('ok',true)", r.Actor, r.ID)
}
func MediaQueue(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select m.id,m.submission_id,s.kind from media_assets m join submissions s on m.submission_id=s.id where moderates($1,s.village_id) and m.owner_id<>$1 and m.id>`+after+" and s.village_id=$3 and m.state='pending' order by m.id", r.Actor, r.Before, r.ID)
}
func ReviewMedia(ctx context.Context, tx pgx.Tx, r Request, in PhotoDecision) (Result, error) {
	if in.Decision != "approve" && in.Decision != "reject" {
		return nil, Invalid
	}
	return one(ctx, tx, `with reviewed as (update media_assets m set reviewer=$1,state=case when $3='approve' then 'published' else 'deleting' end,
 cleanup_at=case when $3='reject' then now() end from submissions s where s.id=m.submission_id and m.id=$2 and m.owner_id<>$1 and m.state='pending' and moderates($1,s.village_id)
 returning s.village_id,m.id) insert into staff_audit(village_id,actor,resource,decision) select village_id,$1,id,'media_'||$3 from reviewed returning json_build_object('ok',true)`, r.Actor, r.ID, in.Decision)
}
func (s *Store) RunMediaCleanup(ctx context.Context, logger *slog.Logger) {
	if s.Cloud == nil {
		return
	}
	for ctx.Err() == nil {
		var id string
		// Keep a tombstone until the provider's upload signature can no longer be replayed.
		err := s.Pool.QueryRow(ctx, `with due as (select id from media_assets where cleanup_at<=now() order by cleanup_at limit 1 for update skip locked)
 update media_assets m set state='deleting',cleanup_at=now()+interval '5 minutes' from due where m.id=due.id returning m.id`).Scan(&id)
		if err == nil {
			if err = s.Cloud.Destroy(ctx, id); err == nil {
				_, err = s.Pool.Exec(ctx, "delete from media_assets where id=$1 and state='deleting' and created_at<now()-interval '70 minutes'", id)
				if err == nil {
					_, err = s.Pool.Exec(ctx, "update media_assets set cleanup_at=created_at+interval '71 minutes' where id=$1", id)
				}
			}
		}
		if err != nil && !errors.Is(err, pgx.ErrNoRows) && ctx.Err() == nil {
			logger.Warn("media cleanup deferred")
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(10 * time.Second):
		}
	}
}
