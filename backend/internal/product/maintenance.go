package product

import (
	"context"
	"log/slog"
	"time"

	"github.com/jackc/pgx/v5"
)

// The quota update commits separately so failed attempts also consume budget.
func (s *Store) allow(ctx context.Context, actor string) error {
	tag, err := s.Pool.Exec(ctx, `insert into product_limits(actor,bucket,writes) values($1,date_trunc('minute',now()),1)
 on conflict(actor) do update set bucket=excluded.bucket,writes=case when product_limits.bucket=excluded.bucket then product_limits.writes+1 else 1 end
 where product_limits.bucket<>excluded.bucket or product_limits.writes<60`, actor)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return Limited
	}
	return nil
}

func (s *Store) Maintain(ctx context.Context) error {
	return pgx.BeginFunc(ctx, s.Pool, func(tx pgx.Tx) error {
		var leader bool
		if err := tx.QueryRow(ctx, "select pg_try_advisory_xact_lock(724611009)").Scan(&leader); err != nil || !leader {
			return err
		}
		for _, q := range []string{
			`delete from push_outbox where id in (select o.id from push_outbox o join notifications n on n.id=o.notification_id where n.read_at is not null or n.created_at<=now()-interval '24 hours' limit 1000 for update of o skip locked)`,
			`delete from command_receipts where ctid in (select ctid from command_receipts where created_at<now()-interval '7 days' order by created_at limit 5000 for update skip locked)`,
			`with batch as (select id from enquiries where status in ('pending','accepted','estimated') and expires_at<=now() limit 500 for update skip locked)
 update enquiries set status='expired',version=version+1 where id in (select id from batch)`,
			`delete from contact_grants where ctid in (select g.ctid from contact_grants g join enquiries e on e.id=g.enquiry_id where e.expires_at<=now() limit 1000)`,
			`update family_programmes set link_digest=null where id in (select id from family_programmes where starts_at<=now() and link_digest is not null limit 500 for update skip locked)`,
			`with period as (select date_trunc('week',now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata' start_at),
 weekly as (select user_id from notification_settings where weekly and not mute)
 insert into notifications(recipient,kind,resource_id,version,summary_count)
 select w.user_id,'weekly',w.user_id,to_char(p.start_at at time zone 'Asia/Kolkata','IYYYIW')::int,count(*)::int
 from weekly w cross join period p join notifications n on n.recipient=w.user_id and n.created_at>=p.start_at-interval '7 days' and n.created_at<p.start_at and n.kind<>'weekly'
 where (n.actor is null or not blocked(w.user_id,n.actor)) and not exists(select from notifications done where done.recipient=w.user_id and done.kind='weekly' and done.created_at>=p.start_at)
 group by w.user_id,p.start_at limit 500 on conflict do nothing`,
			`with period as (select date_trunc('week',now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata' start_at)
 insert into notifications(recipient,kind,resource_id,version,summary_count)
 select f.user_id,'centre_week',f.centre_id,to_char(p.start_at at time zone 'Asia/Kolkata','IYYYIW')::int,count(*)::int
 from follows f cross join period p join events e on e.centre_id=f.centre_id join submissions s on s.id=e.id
 where f.alerts='weekly' and s.state='published' and not blocked(f.user_id,s.author) and e.starts_at>now() and e.starts_at<p.start_at+interval '7 days'
 and not exists(select from notification_settings where user_id=f.user_id and mute)
 and not exists(select from notifications done where done.recipient=f.user_id and done.resource_id=f.centre_id and done.kind='centre_week' and done.created_at>=p.start_at)
 group by f.user_id,f.centre_id,p.start_at limit 500 on conflict do nothing`,
		} {
			if _, err := tx.Exec(ctx, q); err != nil {
				return err
			}
		}
		return nil
	})
}

func (s *Store) RunMaintenance(ctx context.Context, logger *slog.Logger) {
	tick := time.NewTicker(time.Minute)
	defer tick.Stop()
	for {
		job, cancel := context.WithTimeout(ctx, 10*time.Second)
		if err := s.Maintain(job); err != nil && ctx.Err() == nil {
			logger.Error("product maintenance failed")
		}
		cancel()
		select {
		case <-ctx.Done():
			return
		case <-tick.C:
		}
	}
}
