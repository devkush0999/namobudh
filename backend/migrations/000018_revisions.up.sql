BEGIN;
ALTER TABLE events ADD centre_id uuid REFERENCES centres, ADD language text, ADD organiser text,
 ADD previous_start timestamptz,ADD changed_at timestamptz;
CREATE INDEX centre_schedule ON events(centre_id,id);
CREATE TABLE proposed_changes(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), target uuid NOT NULL REFERENCES submissions,
 proposer uuid NOT NULL REFERENCES auth_users, base_version integer NOT NULL,
 before_data jsonb NOT NULL, proposal jsonb NOT NULL,
 reviewer uuid REFERENCES auth_users,decision text CHECK(decision IN ('approve','reject')),
 created_at timestamptz DEFAULT now(), decided_at timestamptz,CHECK(proposer<>reviewer)
);
CREATE UNIQUE INDEX pending_change ON proposed_changes(target,base_version) WHERE decision IS NULL;
CREATE FUNCTION may_publish(a uuid,t uuid) RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT NOT EXISTS(SELECT FROM events e WHERE e.id=t AND e.centre_id IS NOT NULL AND NOT has_grant(a,e.centre_id,'publish'))
$$;
CREATE FUNCTION centre_notices() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.kind='event' AND NEW.state IN ('published','cancelled') THEN
 INSERT INTO notifications(recipient,actor,kind,resource_id,version)
 SELECT f.user_id,NEW.author,CASE WHEN NEW.state='cancelled' THEN 'event_cancelled' WHEN OLD.state='pending' THEN 'event_new' ELSE 'event_changed' END,NEW.id,NEW.version
 FROM follows f JOIN events e ON e.centre_id=f.centre_id WHERE e.id=NEW.id AND (f.alerts='all' OR (f.alerts='changes' AND OLD.state='published')) ON CONFLICT DO NOTHING;
 IF OLD.state='published' AND NEW.state='published' THEN
 INSERT INTO notifications(recipient,actor,kind,resource_id,version)
 SELECT user_id,NEW.author,'event_changed',NEW.id,NEW.version FROM
 (SELECT user_id FROM event_guests WHERE event_id=NEW.id UNION SELECT user_id FROM saved_events WHERE event_id=NEW.id) guests ON CONFLICT DO NOTHING;
 END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER z_centre_notice AFTER UPDATE OF version ON submissions FOR EACH ROW EXECUTE FUNCTION centre_notices();
COMMIT;
