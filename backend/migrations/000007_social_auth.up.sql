BEGIN;

ALTER TABLE auth_users ADD COLUMN social_verified_at timestamptz;
ALTER TABLE auth_users DROP CONSTRAINT auth_users_verified_identity;
ALTER TABLE auth_users ADD CONSTRAINT auth_users_verified_identity CHECK (
    email_verified_at IS NOT NULL OR phone_verified_at IS NOT NULL OR social_verified_at IS NOT NULL
);

CREATE TABLE auth_social_identities (
    provider text NOT NULL CHECK (provider IN ('google','apple')),
    subject text NOT NULL CHECK (char_length(subject) BETWEEN 1 AND 255),
    user_id uuid NOT NULL UNIQUE REFERENCES auth_users(id) ON DELETE CASCADE,
    provider_email text,
    email_verified boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    last_login_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (provider,subject),
    CONSTRAINT auth_social_verified_email CHECK (NOT email_verified OR provider_email IS NOT NULL)
);

CREATE INDEX auth_social_email_idx ON auth_social_identities (provider_email) WHERE email_verified;

CREATE TABLE auth_social_challenges (
    nonce_hash bytea PRIMARY KEY CHECK (octet_length(nonce_hash)=32),
    provider text NOT NULL CHECK (provider IN ('google','apple')),
    expires_at timestamptz NOT NULL,
    consumed_at timestamptz
);
CREATE INDEX auth_social_challenges_expiry_idx ON auth_social_challenges (expires_at);

COMMIT;
