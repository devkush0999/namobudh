# Backend delivery log

Use this file for handoff together with [the pilot contract](../research/phase-1/build.md), [event rules](../research/phase-1/rules.md) and [auth](backend-auth.md). The API uses Go, pgx and PostgreSQL. The [Expo app](mobile-api-integration.md) uses this API by default. A pushed branch is not a deployment.

[API and file map](backend-product-map.md) · [Postman](../backend/postman/NamoBudha.postman_collection.json) · [Local environment](../backend/postman/NamoBudha-Local.postman_environment.json)

## Verification and release

Apply new backend/migrations/*.up.sql once in numerical order. Use a disposable migrated database for TEST_DATABASE_URL and run go test -race -count=1 ./... and go vet ./... inside backend. HTTP product tests use signed access tokens and real PostgreSQL session rows. They leave synthetic records in that disposable database. Auth has separate session integration tests. Never point this suite at production.

All product paths use /v1. Import the Postman collection and Local environment. Supply IDs from real responses in the environment. Private routes require access_token. Lists use 20 rows and after=<last UUID> unless documented otherwise. POST requires Idempotency-Key of 8–100 letters, digits, dots, colons, underscores or hyphens. Save one key per logical action across retries. Postman generates a fresh key on every send. A successful replay returns only the original acknowledgement. Refetch current state. Reusing the key with changed typed input returns 409. Migration 21 and the API worker set a seven-day retry window.

## Scope

- Existing migrations 1–8 cover authentication, linking and private profiles.
- Keep chant history, timers, goals, reminders, lesson progress and answers on device per the privacy contract. Publish shared bilingual content through the API.
- Track village access, circles, moderation, events, directory, enquiries, contact consent, reporting and notifications below.
- Release gates include production village imports, moderator verification, content rights, device integration, delivery providers, operational monitoring, backup restoration, privacy drills and measured 50k concurrency testing. Family, staff, publisher and committee APIs are included below. Complete the event rules drills on real devices. The website editorial studio remains separate.

## 09 · Villages and safety

Migration 000009 adds canonical villages, membership, expiring moderator grants, blocks and transactional POST receipts. Operators import verified villages with a unique code and grant village_moderators only after identity checks. No public role assignment. GET /villages?q= searches name, code or district. PUT /villages/{id}/membership requires adult self-attestation and rules_version 1. DELETE leaves. This is separate from the free text private profile. GET /blocks lists outgoing blocks. PUT or DELETE /blocks/{id} sets one direction. The SQL blocked function checks both directions. TestVillageAccess covers authentication, rules, rejected actor overrides and repeat membership.

## 10 · Community

Operators provision circles per village. Village members join open circles directly. Restricted circles require moderator approval. Leaving a village clears circle memberships. Submit a post or question, then a single level of replies. Only active members see approved content. The author can inspect submissions or remove one. Review locks the submission, checks expected_version and appends a decision audit atomically. Approve and reject are the only review decisions. TestCircles exercises restricted membership, concurrent-safe receipt reuse, stale reviews, self-approval denial and bilateral blocks.

## 11 · Village events

Village members submit public notices with RFC3339 dates through the same review queue. Entry can be open, restricted, unknown or registration. Only registration takes a capacity and permits member RSVP before start. Restricted is an entry label on a public notice. Never submit a private event here. Saving does not reserve a seat. DELETE /submissions/{id} by the host preserves a cancellation at the detail URL. TestEventSeat races two accounts for one seat and checks cancellation. See 17 and 18 for private invitations and revisions. Device reminders remain local.

## 12 · Business directory

Submit the listing, approve it via reviews, then add services and review each separately. Use both integer paise fields or omit both for quote-only. Village search matches profession, name, aliases and service title. Owners can pause or resume with expected_version. Expired listings disappear after 90 days. TestDirectory checks Marathi aliases, invalid ranges, owner boundaries and hiding paused services. Text is public after review. Moderators must reject sensitive content. See 18 and 20 for renewals, revisions and photos.

## 13 · Enquiries and consent

Use two member accounts. Send the current service_version and an Indian calendar requested_date (YYYY-MM-DD). Active requests are unique per customer and service for seven days. Provider decisions are accepted or declined. Estimates use INR paise and RFC3339 valid_until. The customer closes as helped, withdrawn or unresolved. Locking and expected_version protect state changes. Both parties must explicitly grant the same verified channel after acceptance or estimate. Contact is looked up on every read with no-store headers. DELETE revokes. A block closes active requests and deletes grants in the same transaction. TestEnquiries covers duplicate requests, role boundaries, version checks, consent and block followed by unblock.

## 14 · Reports and notices

Report a published submission. Only scoped reviewers other than the reporter and author can remove or dismiss with the current submission version. The reason stays in the private queue. Database triggers insert in-app notifications in the same transaction as a review, cancellation or enquiry change. Clients fetch the current resource at open time. No OS push is sent. TestReports checks visibility, takedown and recipient-only marking. Circle members can like approved posts.

## 15 · Editorial

The public GET /content?locale=mr&kind=lesson and /content/{id} endpoints support conditional ETag reads. English uses en. Kinds include practice, vandana, lesson, quiz, scholarship, babasaheb, guide and article. Store reviewed text and HTTPS source links only. Operators provision two time-limited content_editors. One submits a draft and another publishes it. Submit the same ID and expected_version to revise. Each language has its own ID. Replacing, retiring or passing review_due prevents the old body being returned. Clients must purge withdrawn items when syncing. TestContent verifies anonymous reads, separation of duties, 304 and tombstones. See 23 for structured quizzes. Editorial data still requires review.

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

## 22 · Calendar and unlisted gates

Use YYYY-MM in Indian time for the calendar. Entry is optional. Use the final event ID as after for chronological paging. Notifications and threads now page newest first. Family requests with audience unlisted require accept_forwarding=true. Warn the host that every signed-in holder can open the link. The mobile client sends the token in a PUT body, never a URL. This stateless lookup returns the title, centre and start only. It has no durable receipt. Private tokens follow the separate approval path. TestCalendarAndVisibility verifies consent, separation from public discovery, paging and revocation.

## 23 · Offline education

POST /editorial accepts up to ten questions for lessons and requires them for quizzes. Each question has a stable unique ID, prompt, two to six distinct options, zero-based correct_index and explanation. The key is public for offline self-study. Never use this for a graded exam. No learner answers or progress are collected. Editors can discard unpublished drafts. TestOfflineQuiz checks duplicate answers, invalid indexes, public retrieval and preserving the last publication.

## Verification handoff

Run backend/scripts/check-backend.sh with TEST_DATABASE_URL pointing to a disposable database after applying migrations. The suite uses Go, Node.js and PostgreSQL. The collection verifier checks route coverage and parses Postman scripts. It does not contact providers or execute a collection against production. Use three independent signed-in environments for author, reviewer and reader. Do not run the entire collection against a shared environment because examples include cancellations, revocations and account changes.

The product suite now exercises real active and revoked sessions. TestConcurrentCommands sends eight identical create requests and races provider acceptance with withdrawal. TestScopedReview checks a second village and an expired grant. TestProductSessionRevocation verifies logout invalidates protected reads and writes immediately.

### Setup for an isolated pilot

1. Apply migrations once to a backed-up PostgreSQL 18 database. Never import synthetic records into production.
2. Add verified villages with a unique local code, name, district and state. Register test accounts with local Mailpit. Obtain account IDs through /v1/auth/me.
3. A trusted database operator provisions expiring platform_staff access and support scopes, plus separate content_editors accounts. Use POST /villages/{id}/moderators from the access account. Review every grant against evidence offline.
4. Select the village, accept the community rules and create a circle. Create content, test independent approval and verify the reader receives only approved data. Test block, cancellation, withdrawal and suspension before public access.
5. For migration recovery restore the pre-change backup in a separate cluster, verify it against the matching API release and reconcile writes before cutover. Forward migrations do not include destructive down scripts.

### Release boundary

The branch provides backend routes and local database tests. Remaining release work includes curated production data and rights, Expo and website integration, production TLS and secrets, provider verification, device delivery, storage scaling, backup restoration drills, observability and measured concurrency tests. Private event gate, public notices and venue-only checks are distinct. Unlisted family access is covered in 22. Live push delivery requires provider configuration. See 27.

### Historical verification at migration 23

All 23 migrations applied to an empty isolated PostgreSQL database. Go vet, full race suite, ten repetitions of the seat, retry and scope tests, module verification and Linux ARM64 compilation passed. Local HTTP smoke checks returned readiness, 401 for anonymous village access and a public Marathi content response. The collection has 182 requests, 183 parsed scripts and 125 unique routes including health. No production database, SMS or email provider was used.

The HTTP suite covered 79.4% of statements in internal/product. A local PostgreSQL 18 custom-format backup restored in an empty second database. Both had 16 event rows and four content revisions in the synthetic fixture. This checks the restore command and sample counts. Validate production RPO, RTO, complete checksums, encryption and permissions separately.

## Schema map

[Feature diagrams and column dictionary](backend-erd.md) · [Interactive explorer](backend-erd.html). Run node scripts/schema-map.mjs inside backend with PGHOST, PGPORT and PGDATABASE pointing to the migrated disposable database. Commit both generated files with every schema change.

## 24 · Admin foundation

[Admin API and bootstrap](admin-api.md) extends existing staff permissions. Admin changes are server-authorized and audited. The panel UI is deferred. See the regenerated ERD for account state and admin audit references.

## 25 · Platform controls

Admin operations now cover versioned village records, audited switch changes and intervention for published submissions. Disabling contact clears prior consent atomically. See [admin controls](admin-api.md) for the role map and destructive switch behavior. Run TestAdminVillage, TestAdminIntervention and TestAdminSwitch only on a dedicated test database.

## 26 · Account privacy

Added active session management and a two-party account closure workflow. See [retention and limitations](admin-api.md). TestAccountDeletion uses only synthetic accounts and verifies cancellation, authorization and credential removal.

[Five-phase delivery plan and verification status](backend-phases.md)

## 27 · Expo notification queue

The optional push worker is disabled by default. See [delivery configuration](backend-phases.md). TestPushQueue uses an injected sender, tests mute and duplicate suppression and never sends a real alert.

The [local performance baseline](backend-phases.md) is opt-in and uses in-process HTTP with a disposable database.

## Delivery packaging

[Oracle deployment and rollback guide](../backend/deploy/README.md) · [Verification and open work](backend-phases.md).

## Historical verification · migration 27

Migration 27 has 51 tables and 84 foreign keys. A fresh PostgreSQL 18 install through migration 27 generated the same ERD. Browser search and relationship navigation passed at 390px. All 151 unique HTTP routes including health have Postman coverage in 208 requests. The local verifier parsed 209 scripts. This checks structure, not live provider behavior. The full race suite, vet, repeated concurrency tests and module verification passed. The HTTP tests covered 75.2% of internal/product statements. Mocked Expo ticket tests separately cover acceptance, invalid registration, malformed responses and throttling.

Product writes revalidate their actor and session inside the mutation transaction to serialize with account closure. Admin routes require explicit scopes. The worker checks current event participation and follow preferences when claiming alerts. Remaining work and the local release boundary are in [backend phases](backend-phases.md).

## 28 · Cloudinary image uploads

Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the Go server only. All blank disables uploads with 503 and leaves other APIs usable. Use a dedicated Cloudinary environment with authenticated delivery and no unsigned preset. No paid features or automatic plan purchases are requested. Review provider quotas, metadata API limits and restrict upload formats and sizes at the account as well. The service limits reservations to 25 per account daily and five active images per submission. These application limits cannot prevent provider charges or rejected uploads consuming credits.

POST /v1/media/presign accepts purpose avatar or submission with submission_id. The owner posts file and returned signed fields directly to the provider, then calls POST /v1/media/{id}/confirm within 15 minutes. Provider signature lifetime is separate. Go checks remote metadata for authenticated JPEG, 1280 pixels per side maximum and 512 KiB maximum. It never trusts a client-provided URL. Private avatars are owner-only. Listing, post, question and event images require independent village review. GET /v1/media/{id}/download returns a five-minute signed link after authorization. Do not log this URL. Removal revokes new reads immediately and queues provider cleanup, including a final cleanup after signature expiry. Existing links can survive until expiry. Legacy database photos stay on their old API. No real account was used in tests.

### Expo API compatibility

Migration 28 is required. GET /v1/submissions/me includes the owner's event, listing and service fields to prefill edits, including the current listing pause state. Threads and owner submissions return has_media so text-only pages can skip per-card gallery requests. EXPO_WEB_ORIGIN optionally allows one exact HTTPS browser origin or loopback development origin. Leave it blank for native clients and same-origin web. Browser permission adds no authentication privileges.

### Current verification through migration 28

The schema has 52 tables and 87 foreign keys. The Postman verifier checks 159 routes, 216 requests and 217 scripts. Vet, race tests and repeated command, seat and review checks passed with isolated PostgreSQL. [Release tasks](release-tasks.md) tracks remaining rollout work.

### Push registration renewal

One installation owns a session. An explicit PUT /v1/notifications/devices with token registers it. The app supplies existing_id when refreshing on session restoration or a native token change. Renewal only updates an existing device in the current session and cannot recreate it after opt-out. The ID stays stable so a concurrent DELETE still addresses the same row. The background listener does not prompt for permission. It unregisters a device after detecting revoked OS permission on a subsequent check. TestPushQueue covers rotation, rejection of another account, delivery to the new token and rejection after opt-out.
