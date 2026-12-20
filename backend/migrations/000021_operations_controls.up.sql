BEGIN;
CREATE TABLE product_limits(
 actor uuid PRIMARY KEY REFERENCES auth_users ON DELETE CASCADE,
 bucket timestamptz NOT NULL,writes integer NOT NULL CHECK(writes BETWEEN 1 AND 60)
);
CREATE TABLE product_switches(
 action text PRIMARY KEY, enabled boolean NOT NULL DEFAULT true
);
INSERT INTO product_switches(action) VALUES ('posting'),('enquiries'),('contact');
ALTER TABLE notifications ADD summary_count integer;
CREATE INDEX notice_date ON notifications(recipient,created_at);
CREATE INDEX pending_venue ON family_programmes(starts_at) WHERE link_digest IS NOT NULL;
CREATE INDEX queued_members ON circle_members(circle_id,user_id) WHERE NOT active;
COMMIT;
