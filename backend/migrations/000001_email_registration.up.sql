BEGIN;
CREATE TABLE auth_registrations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL UNIQUE,
    password_hash text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    CONSTRAINT auth_registrations_email_canonical CHECK (email = lower(btrim(email)) AND char_length(email) <= 254),
    CONSTRAINT auth_registrations_valid_expiry CHECK (expires_at > created_at)
);
CREATE INDEX auth_registrations_expires_at_idx ON auth_registrations (expires_at);
COMMIT;
