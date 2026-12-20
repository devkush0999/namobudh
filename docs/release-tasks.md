# Namo Budha release tasks

Tracking the Expo and Go integration on backend/product-apis. Each unchecked item needs evidence before release. See [integration instructions](mobile-api-integration.md) and [backend phases](backend-phases.md).

## Implementation and local verification

- [x] Add migration 28, authenticated direct Cloudinary uploads, metadata checks, review, download authorization, cleanup and optional configuration.
- [x] Update the ERD, Postman requests and environment examples. Verify all 159 routes, 216 requests and 217 scripts structurally.
- [x] Use Redux Toolkit and Redux Saga for API operations, secure native refresh storage and isolated account data.
- [x] Connect consumer and village moderator flows listed in the integration guide. Preserve the separate UI preview.
- [x] Bind push token renewal to the active registration and test stale, opted-out and wrong-account updates.
- [x] Run Go vet, PostgreSQL race tests and repeated concurrent command, seat capacity and scoped review tests.
- [x] Run the exported browser app against an isolated Go API. Exercise login, village selection and membership, catalogue reads, creation of a business and an event, profile update, disabled media and logout.
- [x] Run browser regression tests using a simulated provider for JPEG selection, upload, confirmation, session rotation, offline learning and removal of withdrawn content.
- [x] Verify TypeScript, Android, iOS and web bundle generation and the 214 preview screen checks.

## Before a pilot

- [ ] Configure the Cloudinary free account on staging. Use separate author, moderator and reader accounts to test approval, rejection, block, delete, expired link and orphan cleanup. Check quota alerts and rate limits.
- [ ] Verify real SMTP and MSG91 delivery, mobile OTP cooldowns, password recovery and account linking. Test Google and Apple with registered clients, platform redirects, provider entitlements and native builds. Resolve any platform-specific OAuth redirect or code exchange issues before enabling the buttons.
- [ ] Verify each user role across phones with Android and iOS development builds. Exercise account switching, secure session restoration, permission refusal, blocked contacts, private invitations, accessibility, Marathi labels and deep links. Check the event and business flows with independent organisers, reviewers and participants.
- [ ] Configure EAS and native push credentials. Test permission changes, token replacement, registration, mute, logout, revoked sessions, stale devices and receipt handling. Verify automatic token renewal and add receipt polling before relying on push delivery.
- [ ] Review six moderate npm audit findings in the Expo fingerprint and SVG dependency trees. Retest SDK-compatible patches. Avoid forced major downgrades.
- [ ] Import verified village codes, grant time-limited moderator roles, review bilingual content rights and retention, and verify account closure and local device data handling.
- [ ] Provision isolated Oracle staging and production databases, secrets, TLS, CORS, migrations, backups, restore drills, restricted roles, worker metrics and alerts. Verify CI in GitHub. Deploy only with target-specific approval.
- [ ] Measure separate read, upload, authentication and write workloads at increasing concurrency. Verify latency, error budgets, provider quotas, DB connections and queue depth before a 50k capacity claim.

## Follow-up product work

- [ ] Build the separately planned platform admin web UI against the existing scoped APIs. Add staff MFA and audit review before production access.
- [ ] Evaluate a persistent offline submission queue with per-account replay keys and explicit conflict handling. Current writes require connectivity.
- [ ] Validate production website links to signed mobile builds and configure store listings once available.
