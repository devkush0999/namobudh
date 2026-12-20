BEGIN;

ALTER TABLE auth_social_identities DROP CONSTRAINT auth_social_identities_user_id_key;
ALTER TABLE auth_social_identities ADD CONSTRAINT auth_social_identities_user_provider_unique UNIQUE (user_id,provider);

ALTER TABLE auth_social_challenges
    ADD COLUMN link_user_id uuid REFERENCES auth_users(id) ON DELETE CASCADE,
    ADD COLUMN link_session_id uuid REFERENCES auth_sessions(id) ON DELETE CASCADE,
    ADD CONSTRAINT auth_social_challenges_link_binding CHECK (
        (link_user_id IS NULL AND link_session_id IS NULL) OR
        (link_user_id IS NOT NULL AND link_session_id IS NOT NULL)
    );
CREATE INDEX auth_social_challenges_link_session_idx ON auth_social_challenges (link_session_id) WHERE link_session_id IS NOT NULL;
CREATE INDEX auth_social_challenges_link_user_idx ON auth_social_challenges (link_user_id) WHERE link_user_id IS NOT NULL;

CREATE TABLE auth_contact_links (
    method text NOT NULL CHECK (method IN ('email','phone')),
    destination text NOT NULL,
    user_id uuid NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
    session_id uuid NOT NULL REFERENCES auth_sessions(id) ON DELETE CASCADE,
    challenge_id uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    requested_at timestamptz NOT NULL,
    expires_at timestamptz NOT NULL,
    consumed_at timestamptz,
    failed_attempts integer NOT NULL DEFAULT 0 CHECK (failed_attempts BETWEEN 0 AND 5),
    send_after timestamptz,
    delivery_id uuid,
    delivery_attempts integer NOT NULL DEFAULT 0 CHECK (delivery_attempts BETWEEN 0 AND 5),
    request_count integer NOT NULL CHECK (request_count BETWEEN 1 AND 5),
    window_expires_at timestamptz NOT NULL,
    PRIMARY KEY (method,destination),
    CHECK ((method='phone' AND destination ~ '^[+]91[6-9][0-9]{9}$') OR
           (method='email' AND destination=lower(btrim(destination)) AND char_length(destination) BETWEEN 3 AND 254))
);
CREATE INDEX auth_contact_links_queue_idx ON auth_contact_links (method,send_after)
    WHERE send_after IS NOT NULL AND consumed_at IS NULL AND failed_attempts<5 AND delivery_attempts<5;
CREATE INDEX auth_contact_links_expiry_idx ON auth_contact_links (window_expires_at);
CREATE INDEX auth_contact_links_user_idx ON auth_contact_links (user_id);
CREATE INDEX auth_contact_links_session_idx ON auth_contact_links (session_id);

CREATE TABLE auth_contact_link_limits (
    user_id uuid NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
    method text NOT NULL CHECK (method IN ('email','phone')),
    requests integer NOT NULL CHECK (requests BETWEEN 1 AND 5),
    expires_at timestamptz NOT NULL,
    PRIMARY KEY (user_id,method)
);
CREATE INDEX auth_contact_link_limits_expiry_idx ON auth_contact_link_limits (expires_at);

CREATE TABLE user_profiles (
    user_id uuid PRIMARY KEY REFERENCES auth_users(id) ON DELETE CASCADE,
    display_name text NOT NULL DEFAULT '' CHECK (char_length(display_name)<=90),
    profession text NOT NULL DEFAULT '' CHECK (char_length(profession)<=90),
    interests text NOT NULL DEFAULT '' CHECK (char_length(interests)<=90),
    district text NOT NULL DEFAULT '' CHECK (char_length(district)<=90),
    village text NOT NULL DEFAULT '' CHECK (char_length(village)<=90),
    language text NOT NULL DEFAULT 'mr' CHECK (language IN ('en','mr')),
    updated_at timestamptz NOT NULL DEFAULT now()
);

COMMIT;
