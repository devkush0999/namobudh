BEGIN;
CREATE TABLE listing_photos(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),listing_id uuid NOT NULL REFERENCES listings,
 data bytea NOT NULL CHECK(octet_length(data) BETWEEN 1 AND 524288),
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','published')),
 created_at timestamptz NOT NULL DEFAULT now(),reviewer uuid REFERENCES auth_users
);
CREATE INDEX listing_gallery ON listing_photos(listing_id,state,id);
COMMIT;
