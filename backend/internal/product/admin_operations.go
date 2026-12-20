package product

import (
	"context"
	"strings"

	"github.com/jackc/pgx/v5"
)

type VillageInput struct {
	Code     string `json:"code"`
	Name     string `json:"name"`
	District string `json:"district"`
	State    string `json:"state"`
	Version  int    `json:"expected_version"`
	Reason   string `json:"reason"`
}

func ManageVillage(ctx context.Context, tx pgx.Tx, r Request, in VillageInput) (Result, error) {
	in.Code = strings.TrimSpace(in.Code)
	in.Name = strings.TrimSpace(in.Name)
	in.State = strings.TrimSpace(in.State)
	in.District = strings.TrimSpace(in.District)
	if !valid(in.Name, 100) || !valid(in.District, 100) || !valid(in.State, 100) || !valid(in.Code, 50) {
		return nil, Invalid
	}
	id := r.ID
	action := "village.create"
	var version int
	var err error
	if id == "" {
		if in.Version != 0 {
			return nil, Invalid
		}
		err = tx.QueryRow(ctx, `insert into villages(code,name,district,state) values($1,$2,$3,$4) returning id,admin_version`, in.Code, in.Name, in.District, in.State).Scan(&id, &version)
	} else {
		action = "village.update"
		if in.Version < 1 {
			return nil, Invalid
		}
		err = tx.QueryRow(ctx, `update villages set name=$2,district=$3,state=$4,admin_version=admin_version+1
 where id=$1 and admin_version=$5 and code=$6 returning admin_version`, id, in.Name, in.District, in.State, in.Version, in.Code).Scan(&version)
		if err == pgx.ErrNoRows {
			return nil, Conflict
		}
	}
	if err != nil {
		return nil, err
	}
	if err = audit(ctx, tx, r, action, id, in.Reason); err != nil {
		return nil, err
	}
	return one(ctx, tx, "select json_build_object('id',$1::uuid,'version',$2::int)", id, version)
}
func VillageInventory(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select v.id,code,name,district,state,admin_version version,
 (select count(*) from village_members where village_id=v.id) members,
 (select count(*) from village_moderators where village_id=v.id and expires_at>now()) moderators,
 (select count(*) from submissions where village_id=v.id and state='pending') pending
 from villages v where id>`+after+` and strpos(lower(name||' '||district||' '||code),lower($1))>0 order by id`, r.Search, r.Before)
}
func Switches(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, "select action,enabled,version from product_switches order by action")
}

type SwitchInput struct {
	Action  string `json:"action"`
	Enabled *bool  `json:"enabled"`
	Reason  string `json:"reason"`
	Version int    `json:"expected_version"`
}

func SetSwitch(ctx context.Context, tx pgx.Tx, r Request, in SwitchInput) (Result, error) {
	if in.Enabled == nil || in.Version < 1 {
		return nil, Invalid
	}
	switch in.Action {
	case "posting", "enquiries", "contact", "push":
	default:
		return nil, Invalid
	}
	result, err := one(ctx, tx, `update product_switches set enabled=$2,version=version+1 where action=$1 and version=$3
 returning json_build_object('action',action,'version',version,'enabled',enabled)`, in.Action, *in.Enabled, in.Version)
	if err == pgx.ErrNoRows {
		return nil, Conflict
	}
	if err != nil {
		return nil, err
	}
	action := "switch.disable"
	if *in.Enabled {
		action = "switch.enable"
	} else if in.Action == "contact" {
		if _, err = tx.Exec(ctx, "delete from contact_grants"); err != nil {
			return nil, err
		}
	}
	return result, audit(ctx, tx, r, action, in.Action, in.Reason)
}

func Inventory(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	switch r.Search {
	case "", "pending", "rejected", "published", "removed", "cancelled":
	default:
		return nil, Invalid
	}
	return list(ctx, tx, `select id,kind,village_id,author,state,created_at,version from submissions
 where ($1='' or state=$1) and id>`+after+` and (nullif($3,'') is null or village_id=nullif($3,'')::uuid) order by id`, r.Search, r.Before, r.Village)
}
func ReportInventory(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select r.id,r.submission,s.kind,s.village_id,s.state,s.version,r.created_at from reports r join submissions s on s.id=r.submission
 where (nullif($1,'') is null or s.village_id=nullif($1,'')::uuid) and r.id>`+after+` and r.decision is null order by r.id`, r.Village, r.Before)
}
func Intervene(ctx context.Context, tx pgx.Tx, r Request, in Intervention) (Result, error) {
	if in.Version < 1 || in.Action != "remove" && in.Action != "cancel" {
		return nil, Invalid
	}
	var version int
	var kind string
	err := tx.QueryRow(ctx, "select version,kind from submissions where id=$1 and author<>$2 and state='published' for update", r.ID, r.Actor).Scan(&version, &kind)
	if err != nil {
		return nil, err
	}
	if version != in.Version {
		return nil, Conflict
	}
	state := "removed"
	if in.Action == "cancel" {
		if kind != "event" {
			return nil, Invalid
		}
		state = "cancelled"
	}
	if err = audit(ctx, tx, r, "submission."+in.Action, r.ID, in.Reason); err != nil {
		return nil, err
	}
	return one(ctx, tx, `update submissions set state=$2,version=version+1 where id=$1 returning json_build_object('state',state,'version',version)`, r.ID, state)
}
