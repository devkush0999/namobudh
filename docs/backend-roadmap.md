# Backend delivery log

Use this file for handoff together with [the pilot contract](../research/phase-1/build.md), [event rules](../research/phase-1/rules.md) and [auth](backend-auth.md). Go, pgx and PostgreSQL are the deployed API design. Expo still uses local fixtures. A pushed branch is not a deployment.

## Verification and release

Apply new backend/migrations/*.up.sql once in numerical order. Use a disposable migrated database for TEST_DATABASE_URL and run go test -race -count=1 ./... and go vet ./... inside backend. HTTP product tests use signed access tokens and a session repository stub with real PostgreSQL. They leave synthetic records in that disposable database. Auth has separate session integration tests. Never point this suite at production.

All product paths use /v1. Import the Postman collection and Local environment. Supply IDs from real responses in the environment. Private routes require access_token. Lists use 20 rows and after=<last UUID> unless documented otherwise. POST requires Idempotency-Key of 8–100 letters, digits, dots, colons, underscores or hyphens. Save one key per logical action across retries. Postman generates a fresh key on every send. A successful replay returns only the original acknowledgement. Refetch current state. Reusing the key with changed typed input returns 409. Schedule deletion of command_receipts older than the agreed retry window before enabling production writes.

## Scope

- Existing migrations 1–8 cover authentication, linking and private profiles.
- Keep chant history, timers, goals, reminders, lesson progress and answers on device per the privacy contract. Publish shared bilingual content through the API.
- Track village access, circles, moderation, events, directory, enquiries, contact consent, reporting and notifications below.
- Release gates include production village imports, moderator verification, content rights, device integration, delivery providers, operational monitoring, backup restoration, privacy drills and measured 50k concurrency testing. Family, staff, publisher and committee flows need the event rules audit. The website editorial studio remains separate.

## 09 · Villages and safety

Migration 000009 adds canonical villages, membership, expiring moderator grants, blocks and transactional POST receipts. Operators import verified villages with a unique code and grant village_moderators only after identity checks. No public role assignment. GET /villages?q= searches name, code or district. PUT /villages/{id}/membership requires adult self-attestation and rules_version 1. DELETE leaves. This is separate from the free text private profile. GET /blocks lists outgoing blocks. PUT or DELETE /blocks/{id} sets one direction. The SQL blocked function checks both directions. TestVillageAccess covers authentication, rules, rejected actor overrides and repeat membership.

## 10 · Community

Operators provision circles per village. Village members join open circles directly. Restricted circles require moderator approval. Leaving a village clears circle memberships. Submit a post or question, then a single level of replies. Only active members see approved content. The author can inspect submissions or remove one. Review locks the submission, checks expected_version and appends a decision audit atomically. Approve and reject are the only review decisions. TestCircles exercises restricted membership, concurrent-safe receipt reuse, stale reviews, self-approval denial and bilateral blocks.

## 11 · Village events

Village members submit public notices with RFC3339 dates through the same review queue. Entry can be open, restricted, unknown or registration. Only registration takes a capacity and permits member RSVP before start. Restricted is an entry label on a public notice. Never submit a private event here. Saving does not reserve a seat. DELETE /submissions/{id} by the host preserves a cancellation at the detail URL. TestEventSeat races two accounts for one seat and checks cancellation. Private invitations, host revisions and delivery reminders remain separate.

## 12 · Business directory

Submit the listing, approve it via reviews, then add services and review each separately. Use both integer paise fields or omit both for quote-only. Village search matches profession, name, aliases and service title. Owners can pause or resume with expected_version. Expired listings disappear after 90 days. TestDirectory checks Marathi aliases, invalid ranges, owner boundaries and hiding paused services. Text is public after review. Moderators must reject sensitive content. Photos, renewal and edited revisions remain open.

## 13 · Enquiries and consent

Use two member accounts. Send the current service_version and an Indian calendar requested_date (YYYY-MM-DD). Active requests are unique per customer and service for seven days. Provider decisions are accepted or declined. Estimates use INR paise and RFC3339 valid_until. The customer closes as helped, withdrawn or unresolved. Locking and expected_version protect state changes. Both parties must explicitly grant the same verified channel after acceptance or estimate. Contact is looked up on every read with no-store headers. DELETE revokes. A block closes active requests and deletes grants in the same transaction. TestEnquiries covers duplicate requests, role boundaries, version checks, consent and block followed by unblock.

## 14 · Reports and notices

Report a published submission. Only scoped reviewers other than the reporter and author can remove or dismiss with the current submission version. The reason stays in the private queue. Database triggers insert in-app notifications in the same transaction as a review, cancellation or enquiry change. Clients fetch the current resource at open time. No OS push is sent. TestReports checks visibility, takedown and recipient-only marking. Circle members can like approved posts.

## 15 · Editorial

The public GET /content?locale=mr&kind=lesson and /content/{id} endpoints support conditional ETag reads. English uses en. Kinds include practice, vandana, lesson, quiz, scholarship, babasaheb, guide and article. Store reviewed text and HTTPS source links only. Operators provision two time-limited content_editors. One submits a draft and another publishes it. Submit the same ID and expected_version to revise. Each language has its own ID. Replacing, retiring or passing review_due prevents the old body being returned. Clients must purge withdrawn items when syncing. TestContent verifies anonymous reads, separation of duties, 304 and tombstones. Editorial data and interactive quiz packs still require curation.

## 16 · Vihara and committee

Suggest and search centres by village. Follow with changes, weekly, all or mute. Local moderators review suggestions and can mark a duplicate against an approved centre in the same village. Claims use a private offline proof reference with venue or publish scope and up to one year of validity. Staff must independently verify evidence, venue, scope and expiry. Decisions use approved, rejected or suspended. Staff audit records the actor, resource and action. TestCentres checks follow preferences, missing checks, self-approval and suspension.

## 17 · Family and guest gates

Private or venue_only requests are isolated from public events. A separate venue grant verifies the reference. Rotate with PUT and current version to receive a one-time 32-byte random token. Only its digest is stored. Pass tokens in request bodies and keep them out of logs, URLs and synced environments. Guests sign in and request approval. Hosts choose approved or revoked. Revoking the link invalidates new access while preserving approved guests. GET /family shows details only to the host or a current approved guest before start. TestFamily verifies the gate, link revocation, guest removal and cancellation.

## 18 · Reviewed changes

For centre events add centre_id, language and organiser to POST /events. Publication checks the publish grant. Owners and authorised centre delegates can propose corrections. A separate moderator reviews against the current version. Existing data stays visible until approval. For events include both times and optional capacity. For listings include name, profession and aliases to renew for 90 days. For services include name and optional price pair. All proposals include body. Approval preserves the previous snapshot and updates the original ID. TestChanges checks stale edits, follower notices and publisher suspension.

## 19 · Operations and support

Provision platform_staff with support or access scope directly after offline identity checks. No client grants these global permissions. Access staff can assign a different moderator for up to one year or send user_id and revoke=true. Village moderators create circles and see aggregate outcomes. Support agents answer private tickets once. Mute prevents new inbox entries. Weekly delivery preferences are stored separately from delivery. TestOperations checks scope, revocation and muted support notices.

## 20 · Listing photos

At most five JPEGs per listing. Limit each to 1280 pixels per axis and 512 KiB before and after re-encoding. Send plain Base64 without a data URL prefix. Each photo needs independent review. Reject deletes the bytes. GET /photos/{id} checks visibility and returns jpeg_base64. TestPhotos verifies malformed input, owner checks, moderation and deletion. The pilot stores bounded media in PostgreSQL. Move blobs to private object storage behind the same authorization checks before high-volume rollout.

## 21 · Operational controls

Product writes have a database-backed fixed minute quota of 60 attempts per account after decoding. Protect ingress against unauthenticated floods separately. Operators can set enabled=false on individual product_switches rows for posting, enquiries or contact. Contact revocation remains available. For incidents revoke outstanding grants before restoring contact access.

The API starts one maintenance loop per instance. A transaction advisory lock serializes batches. The loop expires requests and links, drops expired consent and removes receipts after seven days. Weekly notifications contain counts only for opted-in accounts, based on Indian calendar weeks. Centre weekly counts cover the remaining week. TestMaintenance exercises deduplication and rate limits. Check job duration, volume and database plans under realistic traffic before scaling. No external push provider is contacted.
