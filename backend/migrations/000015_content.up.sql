BEGIN;
CREATE TABLE content_editors(user_id uuid PRIMARY KEY REFERENCES auth_users,expires_at timestamptz NOT NULL);
CREATE TABLE content_revisions(
 id uuid,revision integer CHECK(revision>0),locale text NOT NULL CHECK(locale IN ('mr','en')),
 kind text NOT NULL CHECK(kind IN ('practice','vandana','lesson','quiz','scholarship','babasaheb','guide','article')),
 title text NOT NULL,body text NOT NULL,source text NOT NULL,licence text NOT NULL,original_language text NOT NULL,
 author uuid NOT NULL REFERENCES auth_users,reviewer uuid REFERENCES auth_users,review_due timestamptz NOT NULL,
 published_at timestamptz, withdrawn_at timestamptz,
 PRIMARY KEY(id,revision),CHECK(author<>reviewer)
);
CREATE UNIQUE INDEX current_revision ON content_revisions(id) WHERE published_at IS NOT NULL AND withdrawn_at IS NULL;
CREATE INDEX content_catalogue ON content_revisions(locale,kind,id,revision DESC) WHERE published_at IS NOT NULL;
CREATE FUNCTION editor(a uuid) RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT EXISTS(SELECT FROM content_editors WHERE user_id=a AND expires_at>clock_timestamp())
$$;
CREATE VIEW published_content AS
 SELECT DISTINCT ON(id) id,revision,locale,kind,title,body,source,licence,original_language,published_at,
 withdrawn_at IS NOT NULL OR review_due<=now() AS withdrawn
 FROM content_revisions WHERE published_at IS NOT NULL ORDER BY id,revision DESC;
COMMIT;
