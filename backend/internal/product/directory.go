package product

import (
	"context"

	"github.com/jackc/pgx/v5"
)

type Listing struct {
	Village    string `json:"village_id"`
	Name       string `json:"name"`
	Profession string `json:"profession"`
	Aliases    string `json:"aliases"`
	Body       string `json:"description"`
}

func CreateListing(ctx context.Context, tx pgx.Tx, r Request, in Listing) (Result, error) {
	if !uuid.MatchString(in.Village) || !valid(in.Name, 100) || !valid(in.Profession, 90) || len(in.Aliases) > 500 || !valid(in.Body, 1200) {
		return nil, Invalid
	}
	return one(ctx, tx, `with s as (insert into submissions(village_id,author,kind,body) select $1,$2,'listing',$3 where member_of($2,$1) returning id)
 insert into listings(id,name,profession,aliases) select id,$4,$5,$6 from s returning json_build_object('id',id,'version',1)`, in.Village, r.Actor, in.Body, in.Name, in.Profession, in.Aliases)
}

type Service struct {
	Title string `json:"title"`
	Body  string `json:"description"`
	Min   *int64 `json:"min_paise"`
	Max   *int64 `json:"max_paise"`
}

func CreateService(ctx context.Context, tx pgx.Tx, r Request, in Service) (Result, error) {
	if !valid(in.Title, 120) || !valid(in.Body, 1200) {
		return nil, Invalid
	}
	return one(ctx, tx, `with s as (insert into submissions(village_id,author,kind,body)
 select village_id,author,'service',$3 from active_listings where author=$1 and id=$2 returning id)
 insert into services(id,listing_id,title,min_paise,max_paise) select id,$2,$4,$5,$6 from s returning json_build_object('id',id,'version',1)`, r.Actor, r.ID, in.Body, in.Title, in.Min, in.Max)
}

func Directory(services bool) Action[Empty] {
	return func(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
		if r.Village == "" {
			return nil, Invalid
		}
		source := "active_listings"
		extra := ""
		if services {
			source = "active_services"
			extra = "||' '||title"
		}
		return list(ctx, tx, "select * from "+source+" where not blocked($1,author) and id>"+after+" and village_id=$3 and strpos(lower(name||' '||profession||' '||aliases"+extra+"),lower($4))>0 order by id", r.Actor, r.Before, r.Village, r.Search)
	}
}

func ListingDetail(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `select to_jsonb(l)||jsonb_build_object('services',(select coalesce(json_agg(o),'[]') from (select * from active_services where listing_id=l.id order by id limit 20) o)) from active_listings l where id=$2 and not blocked($1,author)`, r.Actor, r.ID)
}

type Availability struct {
	Paused  *bool `json:"paused"`
	Version int   `json:"expected_version"`
}

func AvailabilityChange(ctx context.Context, tx pgx.Tx, r Request, in Availability) (Result, error) {
	if in.Paused == nil || in.Version < 1 {
		return nil, Invalid
	}
	var version int
	err := tx.QueryRow(ctx, `select version from submissions where author=$1 and id=$2 and state='published' and kind='listing' for update`, r.Actor, r.ID).Scan(&version)
	if err != nil {
		return nil, err
	}
	if version != in.Version {
		return nil, Conflict
	}
	return one(ctx, tx, `with s as (update submissions set version=version+1 where id=$1 returning version)
 update listings set paused=$2 from s where id=$1 returning json_build_object('version',s.version,'paused',paused)`, r.ID, *in.Paused)
}
