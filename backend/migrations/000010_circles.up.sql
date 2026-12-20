BEGIN;
CREATE TABLE circles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), village_id uuid NOT NULL REFERENCES villages,
 name text NOT NULL, restricted boolean NOT NULL DEFAULT false, UNIQUE(village_id,name), UNIQUE(id,village_id)
);
CREATE TABLE circle_members (
 circle_id uuid REFERENCES circles, user_id uuid REFERENCES auth_users ON DELETE CASCADE,
 active boolean NOT NULL, PRIMARY KEY(circle_id,user_id)
);
CREATE INDEX joined_circles ON circle_members(user_id,circle_id);
CREATE FUNCTION in_circle(a uuid,c uuid) RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT EXISTS(SELECT FROM circle_members m JOIN circles g ON g.id=m.circle_id
 WHERE m.user_id=a AND m.active AND g.id=c AND member_of(a,g.village_id))
$$;
CREATE FUNCTION leave_circles() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 DELETE FROM circle_members m USING circles c WHERE m.circle_id=c.id AND c.village_id=OLD.village_id AND m.user_id=OLD.user_id;
 RETURN OLD;
END $$;
CREATE TRIGGER leave_circles AFTER DELETE ON village_members FOR EACH ROW EXECUTE FUNCTION leave_circles();
CREATE TABLE submissions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), village_id uuid NOT NULL REFERENCES villages,
 author uuid NOT NULL REFERENCES auth_users, kind text NOT NULL CHECK(kind IN ('question','post','reply')),
 circle_id uuid NOT NULL, parent uuid REFERENCES submissions, body text NOT NULL CHECK(length(body) BETWEEN 1 AND 2000),
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','published','rejected','removed')),
 version integer NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(circle_id,village_id) REFERENCES circles(id,village_id),
 CHECK((parent IS NOT NULL)=(kind='reply'))
);
CREATE INDEX review_queue ON submissions(village_id,id) WHERE state='pending';
CREATE INDEX thread_feed ON submissions(circle_id,parent,id) WHERE state='published';
CREATE INDEX author_submissions ON submissions(author,id);
CREATE TABLE review_history (
 submission uuid REFERENCES submissions, version integer, reviewer uuid NOT NULL REFERENCES auth_users,
 decision text NOT NULL, decided_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(submission,version)
);
COMMIT;
