BEGIN;
CREATE TABLE family_programmes(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), centre_id uuid NOT NULL REFERENCES centres,
 host uuid NOT NULL REFERENCES auth_users, title text NOT NULL, starts_at timestamptz NOT NULL,
 reference text NOT NULL, audience text NOT NULL CHECK(audience IN ('private','venue_only')),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','cancelled')),
 verifier uuid REFERENCES auth_users, link_digest bytea UNIQUE,version int DEFAULT 1 NOT NULL,
 CHECK(host<>verifier)
);
CREATE INDEX host_programmes ON family_programmes(host,id);
CREATE INDEX venue_checks ON family_programmes(centre_id,id) WHERE status='pending';
CREATE TABLE family_guests (
 programme uuid REFERENCES family_programmes,guest uuid REFERENCES auth_users,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','revoked')),
 PRIMARY KEY(programme,guest)
);
CREATE INDEX guest_programmes ON family_guests(guest,programme);
COMMIT;
