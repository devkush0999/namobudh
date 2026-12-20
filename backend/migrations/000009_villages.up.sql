BEGIN;
CREATE TABLE villages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 district text NOT NULL, name text NOT NULL, state text NOT NULL,
 code text UNIQUE NOT NULL
);
CREATE INDEX villages_search ON villages(district,name,id);
CREATE TABLE village_members (
 village_id uuid REFERENCES villages, user_id uuid REFERENCES auth_users ON DELETE CASCADE,
 rules_version integer NOT NULL CHECK(rules_version>0),
 joined_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(village_id,user_id)
);
CREATE INDEX member_villages ON village_members(user_id,village_id);
CREATE TABLE village_moderators (
 village_id uuid REFERENCES villages, user_id uuid REFERENCES auth_users ON DELETE CASCADE,
 expires_at timestamptz NOT NULL, PRIMARY KEY(village_id,user_id)
);
CREATE TABLE user_blocks (
 actor uuid REFERENCES auth_users ON DELETE CASCADE, target uuid REFERENCES auth_users ON DELETE CASCADE,
 PRIMARY KEY(actor,target), CHECK(actor<>target)
);
CREATE FUNCTION blocked(a uuid,b uuid) RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT EXISTS(SELECT FROM user_blocks WHERE (actor=a AND target=b) OR (actor=b AND target=a))
$$;
CREATE FUNCTION member_of(a uuid,v uuid) RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT EXISTS(SELECT FROM village_members WHERE user_id=a AND village_id=v AND rules_version=1)
$$;
CREATE FUNCTION moderates(a uuid,v uuid) RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT EXISTS(SELECT FROM village_moderators WHERE user_id=a AND village_id=v AND expires_at>clock_timestamp())
$$;
CREATE TABLE command_receipts (
 actor uuid REFERENCES auth_users ON DELETE CASCADE, operation text, key text,
 digest bytea NOT NULL, result jsonb, created_at timestamptz DEFAULT now() NOT NULL,
 PRIMARY KEY(actor,operation,key)
);
CREATE INDEX receipt_cleanup ON command_receipts(created_at);
COMMIT;
