# First build | Namo Budha

[Product decisions and content](launch.md) · [Existing event rules](rules.md) · [Screen inventory](screens.csv)

This is a proposed implementation contract. The current Namo Budha folder contains research and designs. It needs its own runtime, environments and test data. The 107 frames include variants, sheets and states. Implement one home and reuse the existing design flows for sign-in, vihar events, moderation and contact requests.

## Day one and delivery order

| Work item | Owner and dependency | Demonstrable exit |
| --- | --- | --- |
| 01 · Foundation | Mobile + editorial, no backend dependency | Expo TypeScript shell, Marathi/Hindi localization keys, H01D shortcuts, local example village, synthetic data mode clearly marked |
| 02 · Practice | Mobile, reviewed text fixture | Install on Android and iOS. Start without an account in airplane mode, tap twice, interrupt, resume at 2, finish at 3 and optionally clear history |
| 03 · Education | Content + mobile, versioned text pack | Save a lesson, reopen offline, answer and retry, open official source online, update or retire a lesson |
| 04 · Shared services | API + moderation, can overlap 02–03 | PostgreSQL migrations, scoped auth, village selection, idempotent commands, approvals, report and block flow working for two test villages |
| 05 · Community | API + mobile, requires 04 | Host publishes a reading event, two users race for the last seat, one approved question receives a helpful answer, blocked user loses access |
| 06 · Directory | API + mobile, requires 04 | Self-list a tailor, approve, search using aliases, request estimate, respond, grant limited contact, close and revoke |
| 07 · Controlled pilot | Operations + QA, requires 02–06 | Two trained moderators and backups, approved starter content, permissioned listings, restore rehearsal and privacy tests pass |

**First demo script** Use a clean installed app, disable network, select नामजप → नमो तस्स → ३. Tap twice, undo once, tap again and background. Kill and reopen the process. Check paused count २. Resume, tap once, finish twice. Confirm one completion. Reopen the saved lesson and answer the question. Switch the UI to Hindi and check the original Pali line. Re-enable network and open the official source. Failure on an active-session restore takes priority over animations and new content.

## Architecture and storage

Use Expo React Native and TypeScript feature folders practice, learn, circles, events and directory. Use a typed reducer for local practice transitions, SQLite for restart-safe checkpoints, Redux Toolkit for shared UI choices and RTK Query for server records. Keep native timer handles, credentials and private contact data out of persisted Redux state. Use Node.js with Express controllers → services → Prisma repositories → PostgreSQL. Start as one deployment and an outbox worker. A new Namo Budha app can reuse HinduGhar patterns after checking its place-specific assumptions.

| Data | Key and invariant |
| --- | --- |
| Local practice session | Local UUID, practice revision, mode, goal, count, elapsed active milliseconds, state, sequence. One active or paused row per device profile. No server endpoint |
| Local lesson progress | Profile, lesson ID, edition, stable block ID and last completed check. Prune on request. A new incompatible edition asks before restarting |
| Content revision | Unique content ID + locale + revision, type, original language, source locator, reviewer, licence status, effective date, review due and withdrawn timestamp. Published revisions immutable |
| Village and circle | Canonical village ID, circle ID, owner and backup, membership policy. Unique membership by circle and account. Index active memberships by account |
| Thread and reply | Circle, author, kind, revision, visibility, moderation state, parent and resolution. Index published rows by circle, time and ID. Validate reply parent in same circle |
| Occurrence and RSVP | Reuse one occurrence per event across village and circle. Unique occurrence/account pair. Lock occurrence during join, leave and capacity edits |
| Listing and service | Owner, approved public revision, category, service villages, stale and paused status. Index village/category/listing. Service price in integer paise with minimum ≤ maximum or both absent for quote-only |
| Enquiry and estimate | Requester, provider, service, public service revision, requested day, expiry and version. Partial unique index on active requester/service pair. Store scoped estimate separately with currency and validity |
| Contact and block | Unique directional consent per request and actor with channel and revocation. Validate both grants on each read. Block in either direction wins. Public listing phone needs explicit separate consent |
| Report and outbox | Target type and ID, reporter, private reason, assigned scope, decision audit. Unique outbox key per change, recipient and channel |

**Practice reducer** Idle → active → paused → active or finished. An interrupted active checkpoint starts paused. Use monotonic time for foreground intervals, checkpoint elapsed on pause and periodically in time mode, and cap time at target. Never calculate elapsed time from the gap between process runs. Write tap and undo to a serialized local transaction before acknowledging the new count. Unique session ID and sequence prevent duplicate persistence. Finish and history insert share one transaction. On storage failure keep the last committed count visible with retry. When history is off, erase the final checkpoint after displaying the summary. Keep backups of private local data disabled where supported.

## Proposed API surface

All routes use /v1. Parse and validate IDs, payload sizes, dates and enums at the boundary. Actor and scope come from the session. For writes accept Idempotency-Key and expectedVersion where a record exists. Scope stored keys by actor, operation and resource. Reusing the key with a different payload returns 409. Use 401 for missing login, 403 for insufficient roles, generic 404 for protected resources, 409 for stale writes or full events, 422 for invalid input and 429 for throttling.

| Endpoint | Contract |
| --- | --- |
| GET /content and GET /content/{id} | Filter by type, locale and revision. Public ETag and tombstones for withdrawn entries. No individual practice history |
| GET /villages/{id}/circles and POST /circles/{id}/memberships | Return safe summary. Join or request once. A separate DELETE /circles/{id}/memberships/me leaves the group |
| POST /circles/{id}/threads and POST /threads/{id}/replies | Require adult, active membership and rules version. Validate text and put in scoped review queue |
| POST /events and PUT or DELETE /events/{id}/rsvp/me | Reuse VE04–06 moderation. Return actual participation state, count and updated capacity after commit |
| GET /services and POST /listings/{id}/services | Search approved records by village, service and cursor. Only owner submits an edit for review |
| POST /services/{id}/enquiries | Accept villageId, requestedDate, short requirement and serviceVersion. Refuse self-enquiries, stale profiles, blocks or duplicates |
| POST /enquiries/{id}/estimates | Provider-only response with minPaise, maxPaise, scope, validUntil and expectedVersion. Reject after closure or expiry |
| PUT or DELETE /enquiries/{id}/contact/me | Grant a named channel or withdraw. A private GET /enquiries/{id}/contact checks both consents, status and blocks on every request |
| POST /enquiries/{id}/close | Requester marks helped, unresolved or withdrawn. Provider can decline through a separate decision. Stop reminders on closure |
| POST /reports, PUT /blocks/{accountId}, POST /reviews/{id}/decision | Require scoped authority for review. Disallow self-approval and cross-village actions. Block immediately even while a report is pending |

Example interaction with fictional values. Two retries of the same enquiry return the same ID. The server must never derive the requester from a submitted account field.

~~~http
POST /v1/services/svc_tailor_01/enquiries
Idempotency-Key: demo-req-001
Content-Type: application/json

{"villageId":"demo_songaon","requestedDate":"2027-01-23","requirement":"दोन कुर्त्यांची लांबी कमी करायची आहे.","serviceVersion":3}
~~~

~~~json
{"id":"enq_demo_01","status":"pending","version":1,"contactAvailable":false}
~~~

**Race test** Provider accepts while sender withdraws. Lock the enquiry, check current status and version, then update the decision and outbox together. A withdrawal or block must invalidate access even when a prior acceptance was committed. Notification workers recheck eligibility and send only a generic status update. Scheduled jobs expire overdue requests and hide stale listings. Search results should recheck publication visibility before display.

## Production gates for the pilot

- Verify the four journeys using synthetic fixtures, stale revisions, expired tokens, two villages with identical names, shared devices, Marathi text at 200%, VoiceOver and TalkBack. Test low-end Android cold start and iOS background recovery. Instrument render latency and slow queries. Load the first 20 records with thumbnails using keyset pagination.
- Keep public learning packs versioned and cached. Refresh withdrawal records on reconnect. Private routes use no-store. Clear private screens, device caches and pending account-bound actions on logout. Log request IDs and error codes without chant choices, lesson answers, addresses, phone numbers or message text.
- Use separate staging and production API, database, push and storage settings. GitHub Actions checks TypeScript, reducer tests, PostgreSQL concurrency and role tests, migration dry runs and mobile smoke tests. EAS internal builds on both platforms precede any public release.
- Flag posting, new enquiries and contact release independently. In a privacy incident disable the affected action server-side, revoke grants, stop queued sends, review the audit and rerun the failing scenario. Keep previously confirmed cancellation notices accessible.
