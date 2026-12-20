BEGIN;
ALTER TABLE submissions ALTER COLUMN circle_id DROP NOT NULL,
 DROP CONSTRAINT submissions_kind_check, DROP CONSTRAINT submissions_state_check,
 ADD CHECK(kind IN ('question','post','reply','event')),
 ADD CHECK((circle_id IS NULL)=(kind='event')),
 ADD CHECK(state IN ('pending','published','rejected','removed','cancelled'));
CREATE TABLE events (
 id uuid PRIMARY KEY REFERENCES submissions, title text NOT NULL, venue text NOT NULL,
 starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL CHECK(ends_at>starts_at),
 entry text NOT NULL CHECK(entry IN ('open','registration','restricted','unknown')),
 capacity integer CHECK(capacity BETWEEN 1 AND 100000),
 CHECK((entry='registration')=(capacity IS NOT NULL))
);
CREATE INDEX village_feed ON submissions(village_id,kind,id) WHERE state='published';
CREATE TABLE event_guests (
 event_id uuid REFERENCES events, user_id uuid REFERENCES auth_users ON DELETE CASCADE,
 joined_at timestamptz DEFAULT now(), PRIMARY KEY(event_id,user_id)
);
CREATE INDEX guest_events ON event_guests(user_id,event_id);
CREATE TABLE saved_events (
 user_id uuid REFERENCES auth_users ON DELETE CASCADE,event_id uuid REFERENCES events,PRIMARY KEY(user_id,event_id)
);
CREATE VIEW review_details AS SELECT s.*,to_jsonb(e) event FROM submissions s LEFT JOIN events e ON e.id=s.id;
COMMIT;
