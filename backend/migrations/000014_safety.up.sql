BEGIN;
CREATE TABLE reports (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), submission uuid NOT NULL REFERENCES submissions,
 reporter uuid NOT NULL REFERENCES auth_users,reason text NOT NULL, decision text CHECK(decision IN ('dismiss','remove')),
 reviewer uuid REFERENCES auth_users,created_at timestamptz NOT NULL DEFAULT now(), decided_at timestamptz
);
CREATE UNIQUE INDEX open_report ON reports(submission,reporter) WHERE decision IS NULL;
CREATE INDEX report_history ON reports(reporter,id);
CREATE TABLE notifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),recipient uuid NOT NULL REFERENCES auth_users,
 actor uuid REFERENCES auth_users,kind text NOT NULL,resource_id uuid NOT NULL,version int NOT NULL,
 created_at timestamptz DEFAULT now(),read_at timestamptz,UNIQUE(recipient,kind,resource_id,version)
);
CREATE INDEX inbox_page ON notifications(recipient,id);
CREATE FUNCTION notify_submission() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.state IN ('published','rejected') OR (NEW.state='removed' AND OLD.state='published') THEN
 INSERT INTO notifications(recipient,kind,resource_id,version) VALUES(NEW.author,'submission_'||NEW.state,NEW.id,NEW.version);
 END IF;
 IF NEW.state='published' AND NEW.kind='reply' THEN
 INSERT INTO notifications(recipient,actor,kind,resource_id,version)
 SELECT author,NEW.author,'reply',NEW.id,NEW.version FROM submissions WHERE id=NEW.parent AND author<>NEW.author
 ON CONFLICT DO NOTHING;
 END IF;
 IF NEW.state='cancelled' THEN
 INSERT INTO notifications(recipient,actor,kind,resource_id,version)
 SELECT user_id,NEW.author,'event_cancelled',NEW.id,NEW.version FROM
 (SELECT user_id FROM event_guests WHERE event_id=NEW.id UNION SELECT user_id FROM saved_events WHERE event_id=NEW.id) guests;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER submission_notice AFTER UPDATE OF state ON submissions FOR EACH ROW EXECUTE FUNCTION notify_submission();
CREATE FUNCTION notify_request() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.status IN ('closed','expired') THEN RETURN NEW; END IF;
 INSERT INTO notifications(recipient,actor,kind,resource_id,version)
 SELECT CASE WHEN customer_action THEN NEW.provider ELSE NEW.requester END,
 CASE WHEN customer_action THEN NEW.requester ELSE NEW.provider END,
 'enquiry_'||NEW.status,NEW.id,NEW.version FROM (SELECT NEW.status IN ('pending','helped','unresolved','withdrawn') customer_action) d;
 RETURN NEW;
END $$;
CREATE TRIGGER enquiry_notice AFTER INSERT OR UPDATE OF status ON enquiries FOR EACH ROW EXECUTE FUNCTION notify_request();
CREATE TABLE thread_likes(
 submission uuid REFERENCES submissions,user_id uuid REFERENCES auth_users ON DELETE CASCADE,PRIMARY KEY(submission,user_id)
);
COMMIT;
