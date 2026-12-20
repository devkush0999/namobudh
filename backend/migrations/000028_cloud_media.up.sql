BEGIN;
CREATE TABLE media_assets(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL REFERENCES auth_users,
 submission_id uuid REFERENCES submissions,
 state text NOT NULL DEFAULT 'reserved' CHECK(state IN ('reserved','pending','published','deleting')),
 created_at timestamptz NOT NULL DEFAULT now(),
 cleanup_at timestamptz,
 reviewer uuid REFERENCES auth_users,
 CHECK(reviewer<>owner_id)
);
CREATE INDEX media_gallery ON media_assets(submission_id,state,id);
CREATE INDEX media_owner ON media_assets(owner_id,created_at);
CREATE UNIQUE INDEX my_avatar ON media_assets(owner_id) WHERE submission_id IS NULL AND state='published';
CREATE INDEX media_cleanup ON media_assets(cleanup_at) WHERE cleanup_at IS NOT NULL;
CREATE FUNCTION expire_media() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_TABLE_NAME='auth_users' THEN
 UPDATE media_assets SET state='deleting',cleanup_at=now() WHERE owner_id=NEW.id;
 ELSE
 UPDATE media_assets SET state='deleting',cleanup_at=now() WHERE submission_id=NEW.id;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER remove_user_media AFTER UPDATE OF deleted_at ON auth_users FOR EACH ROW WHEN (NEW.deleted_at IS NOT NULL) EXECUTE FUNCTION expire_media();
CREATE TRIGGER remove_submission_media AFTER UPDATE OF state ON submissions FOR EACH ROW WHEN (NEW.state IN ('removed','cancelled','rejected')) EXECUTE FUNCTION expire_media();
COMMIT;
