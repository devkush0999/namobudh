BEGIN;
CREATE TABLE centres(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),village_id uuid NOT NULL REFERENCES villages,
 name text NOT NULL,locality text NOT NULL,landmark text NOT NULL,
 suggested_by uuid NOT NULL REFERENCES auth_users, reviewed_by uuid REFERENCES auth_users,
 status text DEFAULT 'pending' NOT NULL CHECK(status IN ('pending','approved','rejected','duplicate')),
 duplicate_of uuid REFERENCES centres, CHECK(suggested_by<>reviewed_by)
);
CREATE INDEX centre_directory ON centres(village_id,status,id);
CREATE TABLE follows(
 user_id uuid REFERENCES auth_users,centre_id uuid REFERENCES centres,
 alerts text NOT NULL CHECK(alerts IN ('changes','weekly','all','mute')),PRIMARY KEY(user_id,centre_id)
);
CREATE INDEX centre_followers ON follows(centre_id,user_id);
CREATE TABLE centre_claims(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),centre_id uuid NOT NULL REFERENCES centres,
 applicant uuid NOT NULL REFERENCES auth_users,proof text NOT NULL,scope text NOT NULL CHECK(scope IN ('publish','venue')),
 expires_at timestamptz NOT NULL, reviewer uuid REFERENCES auth_users,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','suspended')),
 CHECK(reviewer<>applicant)
);
CREATE INDEX centre_permissions ON centre_claims(centre_id,applicant,scope,status);
CREATE TABLE staff_audit(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),village_id uuid NOT NULL REFERENCES villages,
 actor uuid NOT NULL REFERENCES auth_users,resource uuid NOT NULL,decision text NOT NULL,created_at timestamptz DEFAULT now()
);
CREATE INDEX staff_scope ON staff_audit(village_id,id);
CREATE FUNCTION has_grant(a uuid,c uuid,p text) RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT EXISTS(SELECT FROM centre_claims WHERE applicant=a AND centre_id=c AND scope=p AND status='approved' AND expires_at>clock_timestamp())
$$;
CREATE UNIQUE INDEX one_active_claim ON centre_claims(centre_id,applicant,scope) WHERE status IN ('pending','approved');
COMMIT;
