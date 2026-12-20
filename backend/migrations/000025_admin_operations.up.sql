BEGIN;
ALTER TABLE villages ADD admin_version integer NOT NULL DEFAULT 1;
ALTER TABLE product_switches ADD version integer NOT NULL DEFAULT 1;
CREATE INDEX admin_submission_state ON submissions(state,id);
CREATE INDEX pending_reports ON reports(id) WHERE decision IS NULL;
CREATE INDEX active_village_claims ON centre_claims(status,centre_id);
CREATE INDEX admin_support ON support_tickets(created_at) WHERE answered_at IS NULL;
CREATE INDEX auth_user_created ON auth_users(created_at);
COMMIT;
