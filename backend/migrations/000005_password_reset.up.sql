BEGIN;

CREATE TABLE auth_password_resets (
    user_id uuid PRIMARY KEY REFERENCES auth_users(id) ON DELETE CASCADE,
    challenge_id uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    expires_at timestamptz NOT NULL,
    requested_at timestamptz NOT NULL,
    consumed_at timestamptz,
    send_after timestamptz,
    delivery_id uuid,
    delivery_attempts integer NOT NULL DEFAULT 0,
    request_count integer NOT NULL CHECK (request_count BETWEEN 1 AND 5),
    window_expires_at timestamptz NOT NULL
);

CREATE INDEX auth_password_resets_queue_idx ON auth_password_resets (send_after)
    WHERE send_after IS NOT NULL AND consumed_at IS NULL AND delivery_attempts < 5;
CREATE INDEX auth_password_resets_cleanup_idx ON auth_password_resets (window_expires_at);

COMMIT;
