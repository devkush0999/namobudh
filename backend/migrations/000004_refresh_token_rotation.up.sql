BEGIN;

-- Freeze writes from the previous schema during backfill.
LOCK TABLE auth_sessions IN ACCESS EXCLUSIVE MODE;

CREATE TABLE auth_refresh_tokens (
    token_hash bytea PRIMARY KEY CHECK (octet_length(token_hash) = 32),
    session_id uuid NOT NULL REFERENCES auth_sessions(id) ON DELETE CASCADE,
    issued_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    used_at timestamptz,
    CONSTRAINT auth_refresh_tokens_valid_use CHECK (used_at IS NULL OR used_at >= issued_at)
);

CREATE INDEX auth_refresh_tokens_session_idx ON auth_refresh_tokens (session_id);
CREATE INDEX auth_refresh_tokens_recent_use_idx
    ON auth_refresh_tokens (session_id, used_at DESC) WHERE used_at IS NOT NULL;
CREATE UNIQUE INDEX auth_refresh_tokens_one_current_idx
    ON auth_refresh_tokens (session_id) WHERE used_at IS NULL;

-- Existing refresh credentials remain usable until their original expiry.
INSERT INTO auth_refresh_tokens (token_hash, session_id, issued_at)
SELECT refresh_token_hash, id, created_at FROM auth_sessions;

ALTER TABLE auth_sessions DROP COLUMN refresh_token_hash;

COMMIT;
