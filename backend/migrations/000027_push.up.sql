BEGIN;
CREATE TABLE push_devices(
 id uuid PRIMARY KEY DEFAULT uuidv7(), user_id uuid NOT NULL REFERENCES auth_users ON DELETE CASCADE,
 token text UNIQUE NOT NULL, session_id uuid NOT NULL REFERENCES auth_sessions ON DELETE CASCADE,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX devices_by_user ON push_devices(user_id);
CREATE INDEX devices_by_session ON push_devices(session_id);
CREATE TABLE push_outbox(
 id uuid PRIMARY KEY DEFAULT uuidv7(), device_id uuid NOT NULL REFERENCES push_devices ON DELETE CASCADE,
 notification_id uuid NOT NULL REFERENCES notifications ON DELETE CASCADE,
 send_after timestamptz DEFAULT now(), attempts int NOT NULL DEFAULT 0 CHECK(attempts BETWEEN 0 AND 5),
 lease uuid,accepted_at timestamptz, UNIQUE(device_id,notification_id)
);
CREATE INDEX push_ready ON push_outbox(send_after,id) WHERE accepted_at IS NULL AND attempts<5;
CREATE INDEX push_notice ON push_outbox(notification_id);
CREATE FUNCTION enqueue_push() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 INSERT INTO push_outbox(device_id,notification_id)
 SELECT id,NEW.id FROM push_devices WHERE user_id=NEW.recipient;
 RETURN NEW;
END $$;
CREATE TRIGGER enqueue_push AFTER INSERT ON notifications FOR EACH ROW EXECUTE FUNCTION enqueue_push();
CREATE FUNCTION clear_session_devices() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 DELETE FROM push_devices WHERE session_id=NEW.id;
 RETURN NEW;
END $$;
CREATE TRIGGER clear_session_devices AFTER UPDATE OF revoked_at ON auth_sessions
 FOR EACH ROW WHEN (NEW.revoked_at IS NOT NULL) EXECUTE FUNCTION clear_session_devices();
INSERT INTO product_switches(action,enabled) VALUES ('push',false);
COMMIT;
