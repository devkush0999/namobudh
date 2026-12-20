BEGIN;
ALTER TABLE auth_users DROP CONSTRAINT auth_users_verified_identity, ADD deleted_at timestamptz,
 ADD CONSTRAINT auth_users_verified_identity CHECK(
 (deleted_at IS NULL AND (email_verified_at IS NOT NULL OR phone_verified_at IS NOT NULL OR social_verified_at IS NOT NULL))
 OR (deleted_at IS NOT NULL AND suspended_at IS NOT NULL AND email IS NULL AND phone_number IS NULL AND social_verified_at IS NULL));
CREATE TABLE account_deletions(
 id uuid PRIMARY KEY DEFAULT uuidv7(), user_id uuid NOT NULL REFERENCES auth_users,requested_at timestamptz NOT NULL DEFAULT now(),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','cancelled','completed')),
 resolved_at timestamptz, reviewer uuid REFERENCES auth_users, CHECK(reviewer<>user_id)
);
CREATE UNIQUE INDEX one_deletion_request ON account_deletions(user_id) WHERE status='pending';
CREATE INDEX deletion_queue ON account_deletions(id) WHERE status='pending';
CREATE INDEX account_deletion_history ON account_deletions(user_id,id DESC);
COMMIT;
