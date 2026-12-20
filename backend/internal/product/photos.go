package product

import (
	"bytes"
	"context"
	"image/jpeg"

	"github.com/jackc/pgx/v5"
)

type Photo struct {
	JPEG []byte `json:"jpeg_base64"`
}

func UploadPhoto(ctx context.Context, tx pgx.Tx, r Request, in Photo) (Result, error) {
	if len(in.JPEG) == 0 || len(in.JPEG) > 524288 {
		return nil, Invalid
	}
	cfg, err := jpeg.DecodeConfig(bytes.NewReader(in.JPEG))
	if err != nil || cfg.Width > 1280 || cfg.Height > 1280 || cfg.Width < 1 || cfg.Height < 1 {
		return nil, Invalid
	}
	var locked bool
	err = tx.QueryRow(ctx, `select true from submissions where id=$1 and author=$2 and kind='listing' and state in ('pending','published') for update`, r.ID, r.Actor).Scan(&locked)
	if err != nil {
		return nil, err
	}
	var full bool
	err = tx.QueryRow(ctx, "select count(*)>=5 from listing_photos where listing_id=$1", r.ID).Scan(&full)
	if err != nil {
		return nil, err
	}
	if full {
		return nil, Conflict
	}
	img, err := jpeg.Decode(bytes.NewReader(in.JPEG))
	if err != nil {
		return nil, Invalid
	}
	var cleaned bytes.Buffer
	if err = jpeg.Encode(&cleaned, img, &jpeg.Options{Quality: 80}); err != nil || cleaned.Len() > 524288 {
		return nil, Invalid
	}
	return one(ctx, tx, "insert into listing_photos(listing_id,data) values($1,$2) returning json_build_object('id',id)", r.ID, cleaned.Bytes())
}

func Photos(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select p.id,p.state from listing_photos p join submissions s on s.id=p.listing_id where p.id>`+after+` and p.listing_id=$3 and (s.author=$1 or (p.state='published' and not blocked($1,s.author) and exists(select from active_listings where id=$3))) order by p.id`, r.Actor, r.Before, r.ID)
}

func PhotoQueue(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select p.id,p.listing_id from listing_photos p join submissions s on s.id=p.listing_id where p.id>`+after+` and s.village_id=$3 and s.author<>$1 and moderates($1,s.village_id) and p.state='pending' order by p.id`, r.Actor, r.Before, r.ID)
}

func ReadPhoto(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `select json_build_object('jpeg_base64',replace(encode(p.data,'base64'),chr(10),'')) from listing_photos p join submissions s on s.id=p.listing_id
 where p.id=$2 and (s.author=$1 or moderates($1,s.village_id) or (p.state='published' and not blocked($1,s.author) and exists(select from active_listings where id=p.listing_id)))`, r.Actor, r.ID)
}

type PhotoDecision struct {
	Decision string `json:"decision"`
}

func DecidePhoto(ctx context.Context, tx pgx.Tx, r Request, in PhotoDecision) (Result, error) {
	var q string
	switch in.Decision {
	case "approve":
		q = "update listing_photos p set state='published',reviewer=$1 from submissions s where p.state='pending' and "
	case "reject":
		q = "delete from listing_photos p using submissions s where "
	default:
		return nil, Invalid
	}
	var village string
	err := tx.QueryRow(ctx, q+"s.id=p.listing_id and p.id=$2 and s.author<>$1 and moderates($1,s.village_id) returning s.village_id", r.Actor, r.ID).Scan(&village)
	if err != nil {
		return nil, err
	}
	return ack(ctx, tx, "insert into staff_audit(village_id,actor,resource,decision) values($1,$2,$3,$4)", village, r.Actor, r.ID, "photo_"+in.Decision)
}

func DeletePhoto(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, "delete from listing_photos p using submissions s where s.id=p.listing_id and p.id=$2 and s.author=$1 returning json_build_object('ok',true)", r.Actor, r.ID)
}
