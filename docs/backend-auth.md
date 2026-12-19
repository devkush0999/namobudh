# Pillar 08 · Backend and Auth

## Status

20 December 2026. Go backend email registration, verification email requests and verified account creation are implemented and locally tested. The mobile application currently uses its existing frontend authentication flow. Integration will begin once account verification and session APIs are available. Oracle Cloud remains the planned backend hosting environment.

## Architecture

```mermaid
flowchart LR
  A[Expo app] --> B[Go HTTP handler]
  B --> C[Auth service]
  C --> D[Argon2id password hashing]
  C --> E[Auth repository]
  E --> F[(PostgreSQL)]
  F --> G[Verification delivery worker]
  G --> H[SMTP inbox]
```

The HTTP layer owns the request and response contract. The service validates inputs and coordinates the registration. The repository owns parameterized SQL. The entry point wires these layers and manages database connections and graceful shutdown. Go's standard HTTP server is sufficient for the initial API. Database access uses pgx and its connection pool.

## API 01 · Email registration

`POST /v1/auth/register`, with `Content-Type: application/json`.

```json
{
  "email": "learner@example.org",
  "password": "sample password for local tests"
}
```

| Status | Meaning |
| --- | --- |
| 202 | Registration received, including repeat requests for the same pending email |
| 400 | Malformed JSON or unexpected fields |
| 413 | Request body exceeds 4 KiB |
| 415 | Unsupported content type |
| 422 | Invalid email or password |
| 429 | Per-IP request limit reached |
| 503 | Hash capacity exhausted, request cancelled, or service unavailable |

Success response:

```json
{"data":{"status":"registration_received","next_step":"verify_email"}}
```

Errors use `{"error":{"code":"INVALID_EMAIL","message":"Enter a valid email address."}}`. Expo can map stable error codes to localized English and Marathi strings.

Email addresses are trimmed and lowercased, with ASCII support in this release. Passwords allow 15–128 characters, up to 512 UTF-8 bytes. Argon2id uses a unique random salt, 19 MiB memory, two iterations and parallelism one, following the [OWASP password storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

The `auth_registrations` table enforces unique canonical emails. Active pending records expire after 24 hours and duplicate submissions keep the original hash. Expired records can be replaced atomically, with a new identifier. Verification must establish email ownership and confirm a password chosen by the email owner before creating an account. The registration endpoint stages a pending record. The client then calls API 02 to queue a verification email. Valid duplicate requests return 202, including registrations for an existing confirmed email. Expired-record cleanup and shared ingress abuse controls are pending.

## API 02 · Request or resend email verification

`POST /v1/auth/email-verification/request`, with `Content-Type: application/json`.

```json
{"email":"learner@example.org"}
```

Success is HTTP 202.

```json
{"data":{"status":"verification_requested"}}
```

The request queues delivery for an active pending registration. The same response is returned for absent, expired, throttled, or verified email addresses to limit account enumeration. The database permits one request per email every 60 seconds and up to five requests for each pending registration. An unexpired token is reused on resends so delayed messages remain usable. A fresh token expires within 15 minutes or the remaining pending-registration lifetime, whichever comes first.

Errors use the shared envelope. HTTP 400 for malformed JSON, 413 for oversized bodies, 415 for unsupported content type, 422 with `INVALID_EMAIL`, 429 with `RATE_LIMITED`, and 503 with `AUTH_BUSY` or `UNAVAILABLE`.

### Delivery

The pending registration doubles as a durable delivery queue. PostgreSQL leases eligible rows with `FOR UPDATE SKIP LOCKED`, increments the attempt count and assigns a unique delivery lease. The worker sends through SMTP outside the database transaction. On successful SMTP acceptance it acknowledges the matching lease. Failed or abandoned deliveries are eligible for retry after 30 seconds, up to five attempts per request, within the challenge lifetime. A stale acknowledgement cannot clear a newer lease. SMTP delivery is at least once, so duplicate messages are possible after a crash between sending and acknowledgement.

The token contains a random challenge UUID and an HMAC-SHA256 signature bound to the canonical email. The database stores challenge metadata and a lease identifier. It holds no raw verification token or signing key. All replicas need the same `AUTH_VERIFICATION_SECRET`, generated with `openssl rand -base64 32`. Changing that key invalidates outstanding tokens. The SMTP worker uses a verified STARTTLS connection in production. Plain SMTP is allowed only on explicitly configured loopback IPs without credentials, for a local Mailpit inbox.

## API 03 · Verify email and create account

`POST /v1/auth/verify-email`, with `Content-Type: application/json`.

```json
{
  "email": "learner@example.org",
  "token": "<token from verification email>",
  "password": "password chosen by the email owner"
}
```

Success is HTTP 201.

```json
{"data":{"status":"email_verified","user_id":"00000000-0000-4000-8000-000000000001","next_step":"login"}}
```

The service validates the token signature and checks challenge expiry before performing Argon2id hashing. The email owner supplies the password at confirmation, preventing an attacker who previously registered another person's email from selecting that person's account password. A single database statement consumes the pending registration and creates the unique verified account in `auth_users`. Concurrent confirmations and replayed tokens produce at most one account. Login credentials are the password chosen by the owner during verification.

| Status | Error code / meaning |
| --- | --- |
| 201 | Account created |
| 400 | INVALID_JSON |
| 413 | BODY_TOO_LARGE |
| 415 | UNSUPPORTED_MEDIA_TYPE |
| 422 | INVALID_EMAIL, INVALID_PASSWORD, or INVALID_VERIFICATION_TOKEN |
| 429 | RATE_LIMITED |
| 503 | AUTH_BUSY or UNAVAILABLE |

Expired, forged, and already consumed tokens all use `INVALID_VERIFICATION_TOKEN`. A lost 201 response can be recovered by logging in once the login API is available.

## Postman collection

Import [Namo Budha API](../backend/postman/NamoBudha.postman_collection.json) and the [local environment](../backend/postman/NamoBudha-Local.postman_environment.json). Each endpoint includes a response example and assertions. The collection includes health checks, registration, request/resend, confirmation, replay rejection, invalid token, invalid email and generic unknown-email response.

Run registration and verification request, then copy the token from the local Mailpit inbox at http://127.0.0.1:8025 to the local environment's `verification_token` value. Run confirmation and negative requests. Use a fresh address per account-creation walkthrough. See [local setup](../backend/README.md) for migrations and environment configuration.

## Capacity planning for 50,000 users

Treat 50,000 simultaneous users as a workload target. Measure active sessions, registration and login requests per second, read/write traffic, and peaks separately. Four simultaneous password hashes consume roughly 76 MiB of configured Argon2 memory per instance, plus runtime overhead. A bounded semaphore rejects extra work with 503 instead of accumulating an unlimited queue.

The initial pool permits 16 PostgreSQL connections per API instance. Tune this using Oracle VM resources and database capacity, accounting for the sum of pool sizes across replicas and reserving connections for operations. PostgreSQL enforces uniqueness during concurrent registration. Each Auth route has a process-local limiter allowing five requests per IP per minute and bounding storage to 10,000 IPs. The email queue has a per-registration database cooldown and request cap that apply across replicas. Start with one delivery worker per instance; tune worker concurrency and provider quota alongside queue depth and oldest delivery age. Production ingress must apply shared rate limiting with trusted client address handling, accounting for shared IPs. The application only reads the direct peer address at present.

For production delivery, add TLS termination, deployment-managed secrets, a least-privilege database role, migration automation, and readiness checks at ingress. Measure p50/p95/p99 latency, response errors, goroutine count, CPU, RSS and DB pool wait time under realistic load. Run load and soak tests on the intended instance shape before claiming the 50,000-user capacity.

## Verification and next steps

Local verification on 19 December 2026 passed unit tests, `go vet`, dependency verification, race detection and PostgreSQL integration tests. The running HTTP API returned 202 for two registrations of the same address, and PostgreSQL retained one record with an Argon2id hash. On 20 December 2026, both migrations, unit tests, PostgreSQL challenge leasing and expiry tests, concurrent confirmation, race detection and go vet passed. A running local API delivered a token to a test SMTP receiver and returned HTTP 201 once and HTTP 422 on replay. Postman JSON and Docker Compose configuration were validated. Mailpit UI, real SMTP provider credentials, load testing, and deployment remain to be verified.

- Run `go test ./...` and `go vet ./...` from `backend/`.
- Run `go test -race ./...` to verify shared state and concurrent operations.
- Apply both migrations to a dedicated test database and provide `TEST_DATABASE_URL` to test real PostgreSQL concurrent registration and expiry.
- Continue with email/password login, access and refresh sessions, logout, password recovery, mobile OTP and Google/Apple authentication in the order selected by the product owner.

[Backend setup](../backend/README.md)
