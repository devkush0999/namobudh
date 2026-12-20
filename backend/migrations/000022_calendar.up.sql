BEGIN;
ALTER TABLE family_programmes DROP CONSTRAINT family_programmes_audience_check,
 ADD CHECK(audience IN ('private','venue_only','unlisted'));
CREATE INDEX event_calendar ON events(starts_at,id);
CREATE INDEX notice_chronology ON notifications(recipient,created_at DESC,id DESC);
CREATE INDEX thread_chronology ON submissions(circle_id,created_at DESC,id DESC) WHERE state='published' AND parent IS NULL;
COMMIT;
