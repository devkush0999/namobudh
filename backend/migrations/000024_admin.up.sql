BEGIN;
ALTER TABLE platform_staff DROP CONSTRAINT platform_staff_scope_check,
 ADD CHECK(scope IN ('owner','access','support','trust','operations','audit'));
CREATE TABLE admin_audit(
 id uuid PRIMARY KEY DEFAULT uuidv7(),actor uuid NOT NULL REFERENCES auth_users,
 action text NOT NULL,resource text NOT NULL,reason text NOT NULL CHECK(char_length(reason) BETWEEN 3 AND 300),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX admin_history ON admin_audit(actor,id DESC);
CREATE INDEX admin_resource ON admin_audit(resource,id DESC);
CREATE FUNCTION immutable_admin_audit() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'admin audit is append only'; END $$;
CREATE TRIGGER immutable_admin_audit BEFORE UPDATE OR DELETE OR TRUNCATE ON admin_audit
 FOR EACH STATEMENT EXECUTE FUNCTION immutable_admin_audit();
ALTER TABLE auth_users ADD suspended_at timestamptz, ADD admin_version integer NOT NULL DEFAULT 1;
CREATE INDEX suspended_accounts ON auth_users(id) WHERE suspended_at IS NOT NULL;
CREATE INDEX current_user_sessions ON auth_sessions(user_id,expires_at) WHERE revoked_at IS NULL;
COMMIT;
