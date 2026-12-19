BEGIN;

CREATE TABLE auth_users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL UNIQUE,
    password_hash text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    email_verified_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT auth_users_email_canonical CHECK (email = lower(btrim(email)) AND char_length(email) <= 254)
);

ALTER TABLE auth_registrations
    ADD COLUMN verification_id uuid,
    ADD COLUMN verification_expires_at timestamptz,
    ADD COLUMN verification_requested_at timestamptz,
    ADD COLUMN verification_send_after timestamptz,
    ADD COLUMN verification_attempts integer NOT NULL DEFAULT 0,
    ADD COLUMN verification_request_count integer NOT NULL DEFAULT 0,
    ADD COLUMN verification_delivery_id uuid;

CREATE INDEX auth_registrations_verification_queue_idx
    ON auth_registrations (verification_send_after)
    WHERE verification_send_after IS NOT NULL AND verification_attempts < 5;

COMMIT;
