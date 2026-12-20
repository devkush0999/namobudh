BEGIN;
CREATE TABLE platform_staff(
 user_id uuid REFERENCES auth_users,scope text CHECK(scope IN ('access','support')),
 expires_at timestamptz NOT NULL,PRIMARY KEY(user_id,scope)
);
CREATE FUNCTION staff(a uuid,p text) RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT EXISTS(SELECT FROM platform_staff WHERE user_id=a AND scope=p AND expires_at>clock_timestamp())
$$;
CREATE TABLE support_tickets(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),owner uuid NOT NULL REFERENCES auth_users,
 question text NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),
 response text,answered_by uuid REFERENCES auth_users,answered_at timestamptz,CHECK(owner<>answered_by)
);
CREATE INDEX tickets_by_owner ON support_tickets(owner,id);
CREATE INDEX pending_tickets ON support_tickets(id) WHERE answered_at IS NULL;
CREATE TABLE notification_settings(
 user_id uuid PRIMARY KEY REFERENCES auth_users ON DELETE CASCADE,
 mute boolean NOT NULL,weekly boolean NOT NULL
);
CREATE FUNCTION filter_notices() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF EXISTS(SELECT FROM notification_settings WHERE user_id=NEW.recipient AND mute)
 OR (NEW.actor IS NOT NULL AND blocked(NEW.actor,NEW.recipient)) THEN RETURN NULL; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER filter_notices BEFORE INSERT ON notifications FOR EACH ROW EXECUTE FUNCTION filter_notices();
COMMIT;
