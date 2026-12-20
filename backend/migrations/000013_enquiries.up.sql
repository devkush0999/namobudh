BEGIN;
CREATE TABLE enquiries(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), service_id uuid NOT NULL REFERENCES services,
 service_version int NOT NULL, requester uuid NOT NULL REFERENCES auth_users, provider uuid NOT NULL REFERENCES auth_users,
 requested_date date NOT NULL, requirement text NOT NULL, version int NOT NULL DEFAULT 1,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','estimated','declined','withdrawn','helped','unresolved','expired','closed')),
 expires_at timestamptz NOT NULL DEFAULT now()+interval '7 days',
 CHECK(provider<>requester)
);
CREATE UNIQUE INDEX active_request ON enquiries(requester,service_id) WHERE status IN ('pending','accepted','estimated');
CREATE INDEX customer_requests ON enquiries(requester,id);
CREATE INDEX provider_requests ON enquiries(provider,id);
CREATE INDEX expiring_requests ON enquiries(expires_at) WHERE status IN ('pending','accepted','estimated');
CREATE TABLE estimates(
 enquiry_id uuid PRIMARY KEY REFERENCES enquiries, scope text NOT NULL,
 min_paise bigint NOT NULL CHECK(min_paise>=0), max_paise bigint NOT NULL CHECK(max_paise BETWEEN min_paise AND 100000000000),
 currency text NOT NULL DEFAULT 'INR', valid_until timestamptz NOT NULL
);
CREATE TABLE contact_grants(
 enquiry_id uuid REFERENCES enquiries, actor uuid REFERENCES auth_users, channel text NOT NULL CHECK(channel IN ('email','phone')),
 PRIMARY KEY(enquiry_id,actor)
);
CREATE FUNCTION close_blocked_requests() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 WITH closed AS (
 UPDATE enquiries SET status='closed',version=version+1
 WHERE status IN ('pending','accepted','estimated') AND
 ((requester=NEW.actor AND provider=NEW.target) OR (requester=NEW.target AND provider=NEW.actor)) RETURNING id)
 DELETE FROM contact_grants WHERE enquiry_id IN (SELECT id FROM closed);
 RETURN NEW;
END $$;
CREATE TRIGGER revoke_on_block AFTER INSERT ON user_blocks FOR EACH ROW EXECUTE FUNCTION close_blocked_requests();
CREATE VIEW enquiry_inbox AS SELECT e.*,to_jsonb(o) estimate,
 CASE WHEN e.expires_at<=now() AND status IN ('pending','accepted','estimated') THEN 'expired' ELSE status END current_status
 FROM enquiries e LEFT JOIN estimates o ON e.id=o.enquiry_id;
COMMIT;
