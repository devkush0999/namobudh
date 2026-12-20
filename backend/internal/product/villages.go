package product

import (
	"context"

	"github.com/jackc/pgx/v5"
)

type Agreement struct {
	Adult bool `json:"adult"`
	Rules int  `json:"rules_version"`
}

func Villages(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select id,name,district,state,code,member_of($1,id) joined,moderates($1,id) moderator from villages
 where id>coalesce(nullif($2,'')::uuid,'00000000-0000-0000-0000-000000000000')
 and strpos(lower(name||' '||district||' '||code),lower($3))>0 order by id`, r.Actor, r.Before, r.Search)
}

func JoinVillage(ctx context.Context, tx pgx.Tx, r Request, in Agreement) (Result, error) {
	if !in.Adult || in.Rules != 1 {
		return nil, Forbidden
	}
	return ack(ctx, tx, `insert into village_members(village_id,user_id,rules_version) values($1,$2,$3)
 on conflict(village_id,user_id) do update set rules_version=excluded.rules_version`, r.ID, r.Actor, in.Rules)
}

func LeaveVillage(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return ack(ctx, tx, "delete from village_members where village_id=$1 and user_id=$2", r.ID, r.Actor)
}

func Block(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	if r.Actor == r.ID {
		return nil, Invalid
	}
	return ack(ctx, tx, "insert into user_blocks(actor,target) values($1,$2) on conflict do nothing", r.Actor, r.ID)
}

func Unblock(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return ack(ctx, tx, "delete from user_blocks where actor=$1 and target=$2", r.Actor, r.ID)
}

func Blocks(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, "select target id from user_blocks where actor=$1 and (nullif($2,'')::uuid is null or target>nullif($2,'')::uuid) order by target", r.Actor, r.Before)
}
