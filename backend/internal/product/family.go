package product

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"time"

	"github.com/jackc/pgx/v5"
)

type FamilyInput struct {
	Forwardable bool      `json:"accept_forwarding"`
	Title       string    `json:"title"`
	Start       time.Time `json:"starts_at"`
	Reference   string    `json:"reference"`
	Audience    string    `json:"audience"`
}

func FamilyRequest(ctx context.Context, tx pgx.Tx, r Request, in FamilyInput) (Result, error) {
	if in.Audience == "unlisted" && !in.Forwardable {
		return nil, Invalid
	}
	if !valid(in.Title, 120) || !valid(in.Reference, 100) || !in.Start.After(time.Now()) {
		return nil, Invalid
	}
	return one(ctx, tx, `insert into family_programmes(centre_id,host,title,starts_at,reference,audience)
 select id,$1,$3,$4,$5,$6 from centres where status='approved' and id=$2 and member_of($1,village_id) returning json_build_object('id',id,'version',version)`, r.Actor, r.ID, in.Title, in.Start, in.Reference, in.Audience)
}

func VenueChecks(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select id,starts_at,reference,version from family_programmes where has_grant($1,centre_id,'venue') and id>`+after+` and centre_id=$3 and host<>$1 and status='pending' and starts_at>now() order by id`, r.Actor, r.Before, r.ID)
}

func VerifyVenue(ctx context.Context, tx pgx.Tx, r Request, in Decision) (Result, error) {
	if in.Decision != "approved" && in.Decision != "rejected" {
		return nil, Invalid
	}
	return one(ctx, tx, `update family_programmes set verifier=$1,status=$3,version=version+1 where id=$2 and host<>$1 and version=$4 and status='pending' and starts_at>now() and has_grant($1,centre_id,'venue') returning json_build_object('version',version)`, r.Actor, r.ID, in.Decision, in.Version)
}

func FamilyList(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select p.id,p.title,p.centre_id,p.starts_at,p.version,p.status,p.audience,p.host=$1 is_host from family_programmes p
 where p.id>`+after+` and (p.host=$1 or (p.status='approved' and p.starts_at>now() and not blocked($1,p.host) and exists(select from family_guests g where g.programme=p.id and guest=$1 and g.status='approved'))) order by p.id`, r.Actor, r.Before)
}

func Rotate(ctx context.Context, tx pgx.Tx, r Request, in Revision) (Result, error) {
	// Never put the plaintext invite into the retry receipt or request URL.
	var secret [32]byte
	rand.Read(secret[:])
	digest := sha256.Sum256(secret[:])
	var version int
	err := tx.QueryRow(ctx, `update family_programmes set link_digest=$3,version=version+1 where host=$1 and id=$2 and version=$4 and status='approved' and audience in ('private','unlisted') and starts_at>now() returning version`, r.Actor, r.ID, digest[:], in.Version).Scan(&version)
	if err != nil {
		return nil, err
	}
	return json.Marshal(map[string]any{"token": hex.EncodeToString(secret[:]), "version": version})
}

func RevokeLink(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `update family_programmes set link_digest=null,version=version+1 where host=$1 and id=$2 returning json_build_object('version',version)`, r.Actor, r.ID)
}

type Invite struct {
	Token string `json:"token"`
}

func RequestGuest(ctx context.Context, tx pgx.Tx, r Request, in Invite) (Result, error) {
	raw, err := hex.DecodeString(in.Token)
	if err != nil || len(raw) != 32 {
		return nil, Hidden
	}
	digest := sha256.Sum256(raw)
	return one(ctx, tx, `with p as (select id from family_programmes where link_digest=$2 and audience='private' and status='approved' and starts_at>now() and host<>$1 and not blocked(host,$1) for share)
 insert into family_guests(programme,guest) select id,$1 from p on conflict(programme,guest) do update set guest=excluded.guest where family_guests.status<>'revoked' returning json_build_object('requested',true)`, r.Actor, digest[:])
}

func GuestQueue(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return list(ctx, tx, `select guest id,g.status,display_name from family_guests g join family_programmes p on p.id=g.programme left join user_profiles u on u.user_id=g.guest where p.host=$1 and guest>`+after+` and p.id=$3 and not blocked(host,guest) order by guest`, r.Actor, r.Before, r.ID)
}

func DecideGuest(ctx context.Context, tx pgx.Tx, r Request, in MemberDecision) (Result, error) {
	if !uuid.MatchString(in.User) || in.Decision != "approved" && in.Decision != "revoked" {
		return nil, Invalid
	}
	return one(ctx, tx, `update family_guests g set status=$4 from family_programmes p where p.id=g.programme and p.host=$1 and p.id=$2 and g.guest=$3 and p.status='approved' and not blocked(host,guest) and (g.status='pending' or $4='revoked') returning json_build_object('ok',true)`, r.Actor, r.ID, in.User, in.Decision)
}

func CancelFamily(ctx context.Context, tx pgx.Tx, r Request, _ Empty) (Result, error) {
	return one(ctx, tx, `update family_programmes set status='cancelled',link_digest=null,version=version+1 where id=$2 and host=$1 returning json_build_object('ok',true)`, r.Actor, r.ID)
}

// OpenUnlisted checks the current secret on every read. No guest record or receipt persists it.
func OpenUnlisted(ctx context.Context, tx pgx.Tx, r Request, in Invite) (Result, error) {
	raw, err := hex.DecodeString(in.Token)
	if err != nil || len(raw) != 32 {
		return nil, Hidden
	}
	digest := sha256.Sum256(raw)
	return one(ctx, tx, `select json_build_object('title',title,'centre_id',centre_id,'starts_at',starts_at)
 from family_programmes where link_digest=$2 and status='approved' and audience='unlisted' and starts_at>now() and not blocked(host,$1)`, r.Actor, digest[:])
}
