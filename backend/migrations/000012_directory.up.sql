BEGIN;
ALTER TABLE submissions DROP CONSTRAINT submissions_kind_check,DROP CONSTRAINT submissions_check1,
 ADD CONSTRAINT submission_types CHECK(kind IN ('question','post','reply','event','listing','service')),
 ADD CONSTRAINT circle_scope CHECK((circle_id IS NULL)=(kind IN ('event','listing','service')));
CREATE TABLE listings(
 id uuid PRIMARY KEY REFERENCES submissions, name text NOT NULL, profession text NOT NULL,
 aliases text NOT NULL, paused boolean NOT NULL DEFAULT false,
 expires_at timestamptz NOT NULL DEFAULT now()+interval '90 days'
);
CREATE TABLE services(
 id uuid PRIMARY KEY REFERENCES submissions, listing_id uuid NOT NULL REFERENCES listings,
 title text NOT NULL, min_paise bigint,max_paise bigint,
 CHECK((min_paise IS NULL AND max_paise IS NULL) OR
 (min_paise IS NOT NULL AND max_paise IS NOT NULL AND min_paise>=0 AND max_paise BETWEEN min_paise AND 100000000000))
);
CREATE INDEX catalogue ON services(listing_id,id);
CREATE OR REPLACE VIEW review_details AS SELECT s.*,to_jsonb(e) event,to_jsonb(l) listing,to_jsonb(o) service
 FROM submissions s LEFT JOIN events e ON e.id=s.id LEFT JOIN listings l ON l.id=s.id LEFT JOIN services o ON o.id=s.id;
CREATE VIEW active_listings AS
 SELECT l.*,s.village_id,s.author,s.body,s.version FROM listings l JOIN submissions s USING(id)
 WHERE s.state='published' AND NOT paused AND expires_at>now() AND member_of(s.author,s.village_id);
CREATE VIEW active_services AS
 SELECT o.*,s.version,s.body,l.name,l.profession,l.aliases,l.author,l.village_id
 FROM services o JOIN active_listings l ON l.id=o.listing_id JOIN submissions s ON s.id=o.id
 WHERE s.state='published';
COMMIT;
