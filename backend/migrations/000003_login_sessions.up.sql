BEGIN;

CREATE TABLE auth_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
    refresh_token_hash bytea NOT NULL UNIQUE CHECK (octet_length(refresh_token_hash) = 32),
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    CONSTRAINT auth_sessions_valid_expiry CHECK (expires_at > created_at)
);

CREATE INDEX auth_sessions_user_idx ON auth_sessions (user_id, created_at DESC);
CREATE INDEX auth_sessions_expiry_idx ON auth_sessions (expires_at);

CREATE TABLE auth_login_limits (
    email_key bytea PRIMARY KEY CHECK (octet_length(email_key) = 32),
    attempts integer NOT NULL CHECK (attempts BETWEEN 1 AND 10),
    expires_at timestamptz NOT NULL
);

CREATE INDEX auth_login_limits_expiry_idx ON auth_login_limits (expires_at);

COMMIT;
