# Backend delivery phases

Use [the ERD](backend-erd.md), [admin access guide](admin-api.md) and [backend tracker](backend-roadmap.md) together. All changes are on the product branch. Nothing here implies a production release.

## 1. Hardening

Admin commands require scoped authorization and recent sessions. Account closures keep the requester separate from the processor. New database indexes support review queues and session checks. Each response receives a server-generated X-Request-ID. Failure and slow-request logs include only the route template, status, duration and generated ID. Panic recovery sends a generic failure before headers are committed. HTTP error formatting remains centralized. Use distinct migration and runtime database roles. Keep audit table access append-only for the runtime role. Operational review still includes production retention, MFA for staff and independent security testing.

## 2. Infrastructure

PostgreSQL transactions coordinate state changes and in-app notifications. The maintenance worker expires old data and issues digest notifications. JPEG uploads are bounded and normalized. Keep current authorization checks for every private read. Validate any Redis cache with measured plans and TTLs first. Replace database blobs with private OCI object storage when a bucket and identity are available.

## 3. Verification

Run backend/scripts/check-backend.sh against a disposable migrated PostgreSQL database. This exercises concurrent writes, revoked sessions, administrative restrictions and collection shape. Synthetic single-host runs do not establish production concurrency.

## 4. Deployment

The target Oracle host, API domain, TLS termination and secrets need environment-specific configuration. Keep production credentials out of source control and client builds.

## 5. Mobile handoff

The existing Expo application is still local. Its integration requires mobile work after the backend-only phase. Use secure session storage, single-flight refresh, per-account offline queues and explicit cache invalidation on logout. The admin panel UI is deferred.

### Expo transport

Register after OS opt-in via PUT /v1/notifications/devices with token. Use DELETE /v1/notifications/devices/{id} to unregister. The API accepts up to five Expo devices per user. Revoked sessions drop registrations and pending sends. New inbox records queue an opaque, generic alert. Workers use expiring leases and skip locked rows, retry up to five times and recheck eligibility before sending. Only enable after provisioning the Expo project, access token and testing on actual devices. Set EXPO_PUSH_ACCESS_TOKEN in server secrets and enable the push switch separately. GET /v1/admin/push shows queue counts. Old entries expire after a day. Acceptance means provider acceptance, not confirmed device delivery. A crash between acceptance and settlement can duplicate a notification. Receipt polling, mobile token lifecycle and live device validation remain open.

### Local read baseline

Run NB_LOCAL_LOAD=1 go test -mod=vendor -count=1 -run '^TestLocalReadLoad$' -v ./internal/httpapi with TEST_DATABASE_URL set to an isolated migrated database. The first local run used PostgreSQL 18.6, four synthetic accounts, 32 goroutines and 1,000 total reads of notifications, villages, active sessions and settings. It returned zero errors. The median was 1.56 ms, p95 was 3.03 ms and p99 was 9.11 ms. This brief in-process sample includes JWT validation and PostgreSQL, with no network, TLS, SMS, media or external provider load.

Before claiming capacity, use isolated staging with realistic cardinalities. Ramp separate scenarios for reads, sign-in and concurrent writes. Start at 1k connected users and assess 5k, 10k, 25k and 50k only after reviewing connection waits, DB CPU, memory, queue lag, errors and latency at the prior level. Measure active requests and arrival rates separately from connected clients. Stop on sustained saturation or integrity failures.

### Deployment checks

[Release package](../backend/deploy/README.md) includes a scratch image, restricted Compose service, host Caddy template, backup and isolated restore scripts. The pull request workflow verifies migrations, generated diagrams, tests and an amd64 image. Local Docker Desktop built the arm64 image and ran its version entrypoint offline as UID 65532. Local Compose validation passed. pg_restore recovered synthetic data in a new drill database. Live cloud deployment, CI execution, TLS and scheduling remain unverified.
