BEGIN;
ALTER TABLE content_revisions ADD questions jsonb CHECK(questions IS NULL OR
 (kind IN ('quiz','lesson') AND jsonb_typeof(questions)='array' AND jsonb_array_length(questions) BETWEEN 1 AND 10));
CREATE OR REPLACE VIEW published_content AS
 SELECT DISTINCT ON(id) id,revision,locale,kind,title,body,source,licence,original_language,published_at,
 withdrawn_at IS NOT NULL OR review_due<=now() AS withdrawn,questions
 FROM content_revisions WHERE published_at IS NOT NULL ORDER BY id,revision DESC;
CREATE INDEX editorial_pending ON content_revisions(id) WHERE published_at IS NULL;
COMMIT;
