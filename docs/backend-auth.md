# Pillar 08 · Backend and Auth

## Status

20 December 2026. Go backend email registration, verification email requests, verified account creation, and email/password login with session issuance are implemented and locally tested. The mobile application currently uses its existing frontend authentication flow. Integration will begin once account verification and session APIs are available. Oracle Cloud remains the planned backend hosting environment.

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

Expired, forged, and already consumed tokens all use `INVALID_VERIFICATION_TOKEN`. A lost 201 response can be recovered by logging in with the verified account password.

## API 04 · Email and password login

`POST /v1/auth/login`, with `Content-Type: application/json`. Use the email and password established during API 03.

```json
{
  "email": "learner@example.org",
  "password": "password chosen by the email owner"
}
```

Success is HTTP 200.

```json
{
  "data": {
    "access_token": "<signed access JWT>",
    "refresh_token": "<opaque refresh token>",
    "token_type": "Bearer",
    "expires_in": 900,
    "refresh_expires_in": 2592000,
    "session_id": "00000000-0000-4000-8000-000000000002",
    "user": {
      "id": "00000000-0000-4000-8000-000000000001",
      "email": "learner@example.org",
      "email_verified": true
    }
  }
}
```

| HTTP | Error code / meaning |
| --- | --- |
| 200 | Verified credentials, new session created |
| 400 | INVALID_JSON |
| 401 | INVALID_CREDENTIALS |
| 413 | BODY_TOO_LARGE |
| 415 | UNSUPPORTED_MEDIA_TYPE |
| 429 | RATE_LIMITED |
| 503 | AUTH_BUSY or UNAVAILABLE |

The 401 response has the same code and message for wrong passwords, missing accounts, pending registrations and malformed credential values.

```json
{"error":{"code":"INVALID_CREDENTIALS","message":"Email or password is incorrect."}}
```

```mermaid
sequenceDiagram
    participant M as Expo / Postman
    participant H as HTTP handler
    participant S as Login service
    participant P as PostgreSQL
    M->>H: POST /v1/auth/login
    H->>S: Valid credential payload
    S->>P: Reserve attempt and find verified account
    P-->>S: Account hash or absent
    Note over S: Bounded Argon2id verification
    alt credentials valid
        S->>P: Store refresh digest and create session
        P-->>S: Session ID
        S->>S: Sign 15-minute access JWT
        S-->>M: 200 tokens and verified identity
    else credentials invalid
        S-->>M: 401 INVALID_CREDENTIALS
    end
```

### Password verification and throttling

Existing Argon2id PHC hashes are parsed with the supported 19 MiB, two-iteration, parallelism-one profile and compared in constant time. Unsupported parameters are rejected before allocating memory. Unknown accounts perform a dummy password verification with an actual Argon2id hash. Registration, confirmation and login share the same configurable hash semaphore. This reduces timing differences and prevents unbounded password-hashing concurrency. The generic errors and throttling follow the [OWASP authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html).

The new `auth_login_limits` table uses a SHA-256 digest of the canonical email as its key. These short-lived keys are pseudonymous. Atomic upserts reserve at most 10 valid-shaped attempts per email during a five-minute fixed window across all replicas, including successful attempts and attempts during saturation. The existing route limiter caps requests per direct-peer IP at five per minute per process. Both limits emit HTTP 429 and a Retry-After header. For the email bucket, Retry-After is a conservative 300 seconds. For shared village networks, tune trusted ingress IP limits using realistic traffic and keep the email throttle coordinated across replicas. A background job removes expired buckets in batches. Evaluate lockout abuse and add additional risk-based protections as traffic grows.

### Session and token lifecycle

Migration 000003 creates `auth_sessions` and `auth_login_limits`. Each successful login creates a separate session, with a unique UUID, verified user foreign key, SHA-256 refresh-token digest, creation time, 30-day absolute expiry, and nullable revocation time. The refresh credential is 32 random bytes encoded as URL-safe base64. Only its digest is stored. The insert rechecks the account hash under a row share lock to avoid issuing a session using a password changed before the insert. The cleanup worker removes expired session rows in bounded batches.

The signed JWT uses HS256 through the [golang-jwt library](https://pkg.go.dev/github.com/golang-jwt/jwt/v5). It includes issuer `namobudh-api`, audience `namobudh-mobile`, subject user ID, `sid`, `token_use=access`, issue time and expiry. The token verifier enforces the algorithm, signature, issuer, audience, lifetime and token purpose. A separate 32-byte secret in `AUTH_ACCESS_SECRET` is required on all replicas. Keep it independent of `AUTH_VERIFICATION_SECRET`. The JWT provides a stateless verification path for future authenticated routes. Auth middleware and session revocation enforcement are upcoming work.

Expo should keep the access token in memory and persist the refresh token using secure device storage. Never log either token or persist them in ordinary Redux state. Login issues the initial refresh credential. The next API will exchange and rotate it, retaining evidence of previously used refresh tokens to detect replay. Logout and password-reset revocation will follow. Review [refresh-token rotation guidance in RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14.2) for the next session API.

## Postman collection

Import [Namo Budha API](../backend/postman/NamoBudha.postman_collection.json) and the [local environment](../backend/postman/NamoBudha-Local.postman_environment.json). Each endpoint includes a response example and assertions. The collection includes health checks, registration, request/resend, confirmation, replay rejection, invalid token, invalid email and generic unknown-email response, successful login, wrong password and unknown-account login. The login success request asserts token lifetimes and verified user data and stores the local access token, refresh token and session ID.

Run registration and verification request, then copy the token from the local Mailpit inbox at http://127.0.0.1:8025 to the local environment's `verification_token` value. Run confirmation, then the Auth / Login folder and negative requests. Use a fresh address per account-creation walkthrough. See [local setup](../backend/README.md) for migrations and environment configuration.

## Capacity planning for 50,000 users

Treat 50,000 simultaneous users as a workload target. Measure active sessions, registration and login requests per second, read/write traffic, and peaks separately. Four simultaneous password hashes consume roughly 76 MiB of configured Argon2 memory per instance, plus runtime overhead. A bounded semaphore rejects extra work with 503 instead of accumulating an unlimited queue.

The initial pool permits 16 PostgreSQL connections per API instance. Tune this using Oracle VM resources and database capacity, accounting for the sum of pool sizes across replicas and reserving connections for operations. PostgreSQL enforces uniqueness during concurrent registration. Each Auth route has a process-local limiter allowing five requests per IP per minute and bounding storage to 10,000 IPs. The email queue has a per-registration database cooldown and request cap that apply across replicas. Login adds an indexed email lookup, one shared throttle write and a successful session insert. Future protected reads can use JWT verification without a database connection per request, subject to the chosen revocation policy. Start with one delivery worker per instance; tune worker concurrency and provider quota alongside queue depth and oldest delivery age. Production ingress must apply shared rate limiting with trusted client address handling, accounting for shared IPs. The application only reads the direct peer address at present.

For production delivery, add TLS termination, deployment-managed secrets, a least-privilege database role, migration automation, and readiness checks at ingress. Measure p50/p95/p99 latency, response errors, goroutine count, CPU, RSS and DB pool wait time under realistic load. Run load and soak tests on the intended instance shape before claiming the 50,000-user capacity.

## Verification and next steps

Local verification on 19 December 2026 passed unit tests, `go vet`, dependency verification, race detection and PostgreSQL integration tests. The running HTTP API returned 202 for two registrations of the same address, and PostgreSQL retained one record with an Argon2id hash. On 20 December 2026, both migrations, unit tests, PostgreSQL challenge leasing and expiry tests, concurrent confirmation, race detection and go vet passed. A running local API delivered a token to a test SMTP receiver and returned HTTP 201 once and HTTP 422 on replay. Postman JSON and Docker Compose configuration were validated. Login verification on 20 December 2026 passed all three migrations, Argon2id comparisons, JWT validation (expiry, audience, algorithm and signature), PostgreSQL session persistence, cross-replica throttle concurrency, cleanup, race tests and go vet. A running HTTP API completed registration and SMTP verification, then executed the Postman login request bodies with 200/401/401 and confirmed JWT signature and the persisted refresh digest. HTTP throttling returned 429. Mailpit UI, real SMTP provider credentials, load testing, and deployment remain to be verified.

- Run `go test ./...` and `go vet ./...` from `backend/`.
- Run `go test -race ./...` to verify shared state and concurrent operations.
- Apply all three migrations to a dedicated test database and provide `TEST_DATABASE_URL` to test registration, verification, login, session persistence and concurrent throttling.
- Continue with refresh-token rotation and replay detection, logout, password recovery, mobile OTP and Google/Apple authentication in the order selected by the product owner.

[Backend setup](../backend/README.md)
