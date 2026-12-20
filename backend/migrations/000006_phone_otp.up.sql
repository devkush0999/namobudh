BEGIN;

-- Existing email identities stay intact; phone-only accounts have no email credential.
ALTER TABLE auth_users ALTER COLUMN email DROP NOT NULL,
    ALTER COLUMN password_hash DROP NOT NULL,
    ALTER COLUMN email_verified_at DROP NOT NULL,
    ADD COLUMN phone_number text UNIQUE,
    ADD COLUMN phone_verified_at timestamptz,
    ADD CONSTRAINT auth_users_email_credential CHECK (
        (email IS NULL AND password_hash IS NULL AND email_verified_at IS NULL)
        OR (email IS NOT NULL AND password_hash IS NOT NULL AND email_verified_at IS NOT NULL)
    ),
    ADD CONSTRAINT auth_users_phone_credential CHECK (
        (phone_number IS NULL AND phone_verified_at IS NULL)
        OR (phone_number IS NOT NULL AND phone_number ~ '^[+]91[6-9][0-9]{9}$' AND phone_verified_at IS NOT NULL)
    ),
    ADD CONSTRAINT auth_users_verified_identity CHECK (
        email_verified_at IS NOT NULL OR phone_verified_at IS NOT NULL
    );

CREATE TABLE auth_phone_otps (
    phone_number text PRIMARY KEY CHECK (phone_number ~ '^[+]91[6-9][0-9]{9}$'),
    challenge_id uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    expires_at timestamptz NOT NULL,
    requested_at timestamptz NOT NULL,
    consumed_at timestamptz,
    failed_attempts integer NOT NULL DEFAULT 0 CHECK (failed_attempts BETWEEN 0 AND 5),
    send_after timestamptz,
    delivery_id uuid,
    delivery_attempts integer NOT NULL DEFAULT 0,
    request_count integer NOT NULL CHECK (request_count BETWEEN 1 AND 5),
    window_expires_at timestamptz NOT NULL
);

CREATE INDEX auth_phone_otps_queue_idx ON auth_phone_otps (send_after)
    WHERE send_after IS NOT NULL AND consumed_at IS NULL AND delivery_attempts < 5 AND failed_attempts < 5;
CREATE INDEX auth_phone_otps_cleanup_idx ON auth_phone_otps (window_expires_at);

COMMIT;
