# Pillar 08 · Backend and Auth

## Status

20 December 2026. Go backend email registration, verification email requests, verified account creation, email/password login, refresh-token rotation with replay detection, active-session authentication, current-session logout, password recovery and Indian mobile-number OTP authentication, and Google/Apple native ID-token sign-in, authenticated account linking, and private user profiles are implemented and locally tested. MSG91 is the selected production SMS provider. Go 1.27.5 and audited vendored dependencies support reproducible builds. The mobile application currently uses its existing frontend authentication flow. Integration will begin once account verification and session APIs are available. Oracle Cloud remains the planned backend hosting environment.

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

Migration 000003 creates `auth_sessions` and `auth_login_limits`. Each successful login creates a separate session with a unique UUID, verified user foreign key, creation time, 30-day absolute expiry, and nullable revocation time. Migration 000004 moves the refresh-token digest into the related auth_refresh_tokens table; initial session creation and token insertion now happen in one SQL statement. The refresh credential is 32 random bytes encoded as URL-safe base64. Only its digest is stored. The insert rechecks the account hash under a row share lock to avoid issuing a session using a password changed before the insert. The cleanup worker removes expired session rows in bounded batches.

The signed JWT uses HS256 through the [golang-jwt library](https://pkg.go.dev/github.com/golang-jwt/jwt/v5). It includes issuer `namobudh-api`, audience `namobudh-mobile`, subject user ID, `sid`, `token_use=access`, unique `jti`, issue time and expiry. The token verifier enforces the algorithm, signature, issuer, audience, lifetime and token purpose. A separate 32-byte secret in `AUTH_ACCESS_SECRET` is required on all replicas. Keep it independent of `AUTH_VERIFICATION_SECRET`. The JWT provides signature verification before protected-route middleware checks current session state. APIs 06 and 07 enforce active-session authentication and explicit revocation.

Expo should keep the access token in memory and persist the refresh token using secure device storage. Never log either token or persist them in ordinary Redux state. Login issues the initial refresh credential. API 05 exchanges and rotates it using retained digests to detect replay. API 07 supports explicit current-session logout. APIs 08 and 09 support email-based password recovery and all-device revocation.

## API 05 · Refresh-token rotation

`POST /v1/auth/refresh`, with `Content-Type: application/json`. Send the latest refresh token returned by login or a prior refresh. An access JWT is unnecessary for this request.

```json
{
  "refresh_token": "<current opaque refresh token>"
}
```

Success is HTTP 200 with the same response shape as login.

```json
{
  "data": {
    "access_token": "<new signed access JWT>",
    "refresh_token": "<new opaque refresh token>",
    "token_type": "Bearer",
    "expires_in": 900,
    "refresh_expires_in": 2591100,
    "session_id": "00000000-0000-4000-8000-000000000002",
    "user": {
      "id": "00000000-0000-4000-8000-000000000001",
      "email": "learner@example.org",
      "email_verified": true
    }
  }
}
```

The session ID and user identity are preserved. Each exchange generates a new random refresh token and a distinct access JWT with a unique `jti`. The remaining refresh lifetime is computed in seconds from the original session expiry. The absolute 30-day lifetime is established at login and is never extended by rotation. Access tokens ordinarily expire in 15 minutes and are capped at the remaining session lifetime.

| HTTP | Error code / meaning |
| --- | --- |
| 200 | New token pair issued and old refresh token consumed |
| 400 | INVALID_JSON |
| 401 | INVALID_REFRESH_TOKEN |
| 413 | BODY_TOO_LARGE |
| 415 | UNSUPPORTED_MEDIA_TYPE |
| 429 | RATE_LIMITED |
| 503 | AUTH_BUSY or UNAVAILABLE |

Malformed, unknown, expired, revoked and replayed refresh tokens return the same generic 401.

```json
{"error":{"code":"INVALID_REFRESH_TOKEN","message":"Refresh token is invalid or expired."}}
```

### Database migration and transactional rotation

Migration 000004 creates `auth_refresh_tokens` using the SHA-256 token digest as the primary key, with a session foreign key, issue time and nullable use time. The partial unique index permits only one unconsumed token per session. The session index supports history lookup and expiry cleanup. A second partial index supports recent-use throttling. The migration acquires an exclusive lock, copies existing login-session digests and creation times, and drops the original digest column in the same transaction. Existing credentials keep their original session ID and expiry. Stop the previous API while applying this migration and start the updated API afterward because the login insert uses the new schema.

```mermaid
sequenceDiagram
    participant M as Expo / Postman
    participant S as Refresh service
    participant P as PostgreSQL
    M->>S: POST /v1/auth/refresh
    S->>P: Begin transaction and locate token digest
    S->>P: Lock session row FOR UPDATE
    S->>P: Re-read token state and session lifetime
    alt active unused token within rate limit
        S->>P: Mark old token used and insert new digest
        S->>P: Commit
        S-->>M: 200 new token pair
    else consumed token in active family
        S->>P: Revoke session and commit
        S-->>M: 401 INVALID_REFRESH_TOKEN
    else unknown, expired, revoked, or throttled
        S->>P: Roll back
        S-->>M: 401 or 429
    end
```

All exchanges belonging to a session serialize on the same PostgreSQL row lock. Under READ COMMITTED the token is re-read after acquiring that lock, so concurrent requests across replicas observe the committed rotation result. If inserting the new digest fails, the transaction rolls back the consumed marker. When a consumed token is presented again while its session is active, the revocation is committed before the error is returned. Tokens belonging to other device sessions remain usable. This follows the token-family replay detection model in [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14.2), with transactional behavior based on [PostgreSQL row locking](https://www.postgresql.org/docs/current/explicit-locking.html).

### Client flow and security

Use a single-flight refresh exchange across concurrent Expo requests. Redux Saga should coordinate refresh, atomically replace the saved credential pair on success, and retry eligible pending requests once with the returned access token. In a strict single-use flow, two refresh requests with the same token cause one rotation followed by replay revocation. If a refresh response is lost or the network outcome is ambiguous, require a new login instead of resubmitting the consumed credential. A 401 clears the local session and returns to authentication. A 429 must respect Retry-After; the current token remains eligible when the throttle window permits it.

Revocation prevents subsequent refresh exchanges and causes the active-session middleware to reject access JWTs belonging to that session, even before their signed expiry. The middleware reads committed session state for each protected request. Use HTTPS for bearer token transport and device-secure storage for refresh credentials. Keep tokens out of logs and ordinary Redux persistence.

The route retains five requests per direct-peer IP per minute per process. PostgreSQL also permits at most five successful refresh exchanges per session in a rolling five-minute window across replicas. A rejected throttle request does not consume the token. A replay reaching the service takes precedence over the session throttle and revokes the active family. Token history is retained until the original session expires, even after revocation. The cleanup worker first prunes expired token histories in 1,000-row batches and then removes empty expired sessions, avoiding large cascading deletions during routine expiry.

## API 06 · Current authenticated identity

`GET /v1/auth/me`

Header: `Authorization: Bearer <access_token>`. No request body.

Success is HTTP 200.

```json
{
  "data": {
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
| 200 | Active verified account and session |
| 401 | AUTHENTICATION_REQUIRED, INVALID_ACCESS_TOKEN or SESSION_INACTIVE |
| 503 | AUTH_BUSY or UNAVAILABLE |

A validly signed JWT with a missing, expired, revoked, non-matching or deleted session receives HTTP 401 with the following response.

```json
{"error":{"code":"SESSION_INACTIVE","message":"Session is inactive. Sign in again."}}
```

The reusable `RequireActiveSession` middleware accepts exactly one Authorization header with a Bearer credential, bounds its size, verifies JWT signature, HS256 algorithm, issuer, audience, expiry, issued-at time and access purpose, and validates the UUID-shaped subject and session ID. Invalid tokens are rejected before querying PostgreSQL. It then loads the session by primary key with a matching user ID, requiring unrevoked status, unexpired lifetime and a verified user. The database check has a two-second deadline and fails closed. It attaches the typed `auth.Principal` to the original request context; authenticated feature handlers obtain it through `httpapi.AuthenticatedPrincipal`. Only the identity from the signed token and verified database record is trusted. Requests with a missing bearer header receive a standard Bearer challenge, and invalid or inactive tokens receive the invalid-token challenge according to [RFC 6750](https://www.rfc-editor.org/rfc/rfc6750.html#section-3).

```mermaid
sequenceDiagram
    participant M as Expo / Postman
    participant A as Auth middleware
    participant P as PostgreSQL
    participant H as Protected handler
    M->>A: Authorization Bearer access JWT
    A->>A: Verify signature, claims and IDs
    A->>P: Read session by ID and user
    alt verified and active
        P-->>A: Principal
        A->>H: Principal in request context
        H-->>M: 200 verified user
    else invalid or inactive session
        A-->>M: 401
    else database unavailable
        A-->>M: 503
    end
```

This establishes authentication for future profile, education, community, events and business routes. Each feature must separately enforce ownership and permissions on its own resources. The route wiring uses named AuthServices dependencies so additional Auth endpoints can be registered without positional service arguments.

## API 07 · Logout current session

`POST /v1/auth/logout`

Header: `Authorization: Bearer <access_token>`. No request body.

Success is HTTP 204 with an empty response body.

| HTTP | Error code / meaning |
| --- | --- |
| 204 | Current session revoked or already absent/revoked |
| 401 | AUTHENTICATION_REQUIRED or INVALID_ACCESS_TOKEN |
| 503 | AUTH_BUSY or UNAVAILABLE |

Logout uses the signed user and session identity to execute a conditional PostgreSQL update of `auth_sessions.revoked_at`. A client cannot select a different device session by providing a body, query parameter or header containing a different user ID. The update requires matching session and owner IDs and a null revocation timestamp. Repeating logout with the same unexpired signed JWT returns 204 and preserves the original revocation timestamp, including when the session was already removed. This is why logout requires the signed-access middleware but intentionally permits an already revoked session. Other device sessions remain active.

The update takes the same database row lock used by refresh rotation. If refresh commits before logout, the resulting pair is unusable against subsequent protected endpoints or refresh exchanges after logout commits. If logout commits first, the pending refresh fails. An already-authenticated request that started before revocation can finish; requests whose database session check starts after the revocation commit reject the token. No migration or new signing key is required.

For Expo, use the current access token for logout. When the access token is expired, the existing single-flight refresh flow can obtain an access token before logout; if the refresh credential is rejected, clear the inactive local session. On confirmed logout or inactive-session response, clear secure refresh credentials, access token and Redux session state, then reset navigation to Auth. Keep access-token expiry handling distinct from SESSION_INACTIVE, which requires signing in again. If logout returns 503, retry with the same unexpired token so the server can confirm revocation.

## API 08 · Forgot password

`POST /v1/auth/forgot-password`, with `Content-Type: application/json`.

```json
{"email":"learner@example.org"}
```

HTTP 202 confirms that the request was accepted.

```json
{"data":{"status":"password_reset_requested"}}
```

The response is identical for verified, unknown, pending and throttled email addresses. Only verified accounts can create a recovery challenge. Email delivery happens asynchronously through the existing SMTP and durable lease worker infrastructure.

Each verified account can request one reset email every 60 seconds and up to five requests in a 24-hour fixed window, enforced in PostgreSQL across replicas. An active challenge is reused on resend without extending expiry. A consumed or expired challenge is replaced on the next eligible request. Each challenge expires within 15 minutes. Delivery leases retry after 30 seconds for up to five attempts per request; duplicate email delivery is possible after a sender crash. The direct-peer route limiter also caps requests at five per minute. This helps limit enumeration and email abuse. The same generic HTTP response and asynchronous delivery minimize differences in response behavior.

The token uses a random challenge UUID and purpose-separated HMAC-SHA256 signature bound to the email. A separate 32-byte `AUTH_PASSWORD_RESET_SECRET` is required. The database holds only challenge metadata. Verification-email tokens cannot reset passwords, even if signing keys were mistakenly reused; startup also rejects reused keys. See [OWASP forgot-password guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html).

| HTTP | Error code / meaning |
| --- | --- |
| 202 | Generic request acknowledgement |
| 400 | INVALID_JSON |
| 413 | BODY_TOO_LARGE |
| 415 | UNSUPPORTED_MEDIA_TYPE |
| 422 | INVALID_EMAIL |
| 429 | RATE_LIMITED |
| 503 | AUTH_BUSY or UNAVAILABLE |

## API 09 · Reset password

`POST /v1/auth/reset-password`, with `Content-Type: application/json`.

```json
{
  "email": "learner@example.org",
  "token": "<token received in the password reset email>",
  "new_password": "new password chosen by the account owner"
}
```

HTTP 200 confirms completion.

```json
{"data":{"status":"password_reset","next_step":"login"}}
```

| HTTP | Error code / meaning |
| --- | --- |
| 200 | Password changed and all prior sessions revoked |
| 400 | INVALID_JSON |
| 413 | BODY_TOO_LARGE |
| 415 | UNSUPPORTED_MEDIA_TYPE |
| 422 | INVALID_EMAIL, INVALID_PASSWORD or INVALID_RESET_TOKEN |
| 429 | RATE_LIMITED |
| 503 | AUTH_BUSY or UNAVAILABLE |

The same INVALID_RESET_TOKEN error covers malformed, forged, expired and consumed challenges. A reset token is single-use. After reset, the user signs in again with the new password.

### Transaction and session revocation

Migration 000005 creates auth_password_resets, one row per verified user, with a unique challenge identifier, expiry, consumed timestamp, request-window counter and durable delivery leases. The cleanup worker removes expired recovery rows after both challenge and throttle-window expiry. Existing account and session records are retained.

```mermaid
sequenceDiagram
    participant M as Expo / Postman
    participant S as Reset service
    participant P as PostgreSQL
    M->>S: Forgot password
    S->>P: Queue recovery challenge
    S-->>M: 202 generic acknowledgement
    Note over P: Background worker sends token by SMTP
    M->>S: Reset with token and new password
    S->>S: Validate signature and bounded Argon2id
    S->>P: Begin transaction, lock verified user
    S->>P: Consume active challenge
    S->>P: Update password hash
    S->>P: Revoke every user session
    S->>P: Commit
    S-->>M: 200, login required
```

The service checks challenge validity before expensive hashing and rechecks the token inside the transaction. The user row is locked before reset-row and session writes, coordinating with login's credential recheck. If an old-password login precedes the reset, its session is revoked; if it enters after the reset, its stale password hash fails the insert condition. Concurrent confirm requests consume the token at most once. All existing access JWTs and refresh tokens fail subsequent active-session checks, including on other devices. Unrelated accounts remain untouched.

The reset response does not issue a session. The client clears stale credentials and navigates to login. Account-security email notification after a successful password change is a separate follow-up. Production SMTP, abuse tuning and device integration remain pending.

## API 10 · Request mobile OTP

`POST /v1/auth/mobile/otp/request`, with `Content-Type: application/json`.

```json
{"phone_number":"9000000000"}
```

The input accepts a ten-digit Indian mobile number beginning with 6–9 or its +91 E.164 representation. Leading and trailing spaces are trimmed. The service canonicalizes both forms to the same +91 value.

HTTP 202 acknowledges the request.

```json
{"data":{"status":"otp_requested","otp_ttl_seconds":300,"resend_after":60}}
```

The response is generic for existing numbers, new numbers and throttled requests. The TTL is the maximum original challenge lifetime; resending an unexpired code never extends it. The repository allows one eligible request every 60 seconds and five per phone in a 24-hour fixed window. No account is created at request time.

| HTTP | Error code / meaning |
| --- | --- |
| 202 | OTP request received |
| 400 | INVALID_JSON |
| 413 | BODY_TOO_LARGE |
| 415 | UNSUPPORTED_MEDIA_TYPE |
| 422 | INVALID_PHONE_NUMBER |
| 429 | RATE_LIMITED |
| 503 | AUTH_BUSY or UNAVAILABLE |

## API 11 · Verify mobile OTP and sign in

`POST /v1/auth/mobile/otp/verify`, with `Content-Type: application/json`. Send OTP as a six-character string to preserve leading zeros.

```json
{
  "phone_number": "+919000000000",
  "otp": "<six-digit code received via SMS>"
}
```

HTTP 200 returns the normal Auth session envelope.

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
      "email": "",
      "email_verified": false,
      "phone_number": "+919000000000",
      "phone_verified": true
    }
  }
}
```

| HTTP | Error code / meaning |
| --- | --- |
| 200 | Phone verified; account and session ready |
| 400 | INVALID_JSON |
| 413 | BODY_TOO_LARGE |
| 415 | UNSUPPORTED_MEDIA_TYPE |
| 422 | INVALID_PHONE_NUMBER or INVALID_OTP |
| 429 | RATE_LIMITED |
| 503 | AUTH_BUSY or UNAVAILABLE |

An expired, missing, incorrect, locked or consumed challenge returns INVALID_OTP. A challenge permits at most five wrong six-digit guesses. Incorrect guesses commit the database counter. A resend preserves the failed-attempt count; a locked challenge may be replaced only after expiry and subject to the request limits. One successful verification consumes the challenge and creates one session.

### Database and sequence

Migration 000006 adds unique phone_number and phone_verified_at fields to auth_users and makes the email credential fields nullable as a group. CHECK constraints require at least one complete verified identity. Existing email accounts stay intact. A verified mobile sign-in creates one user per canonical phone, with no email password credential. Subsequent sign-ins use the same user ID. The authenticated linking APIs associate separately verified email and phone credentials with the same existing account.

The auth_phone_otps table has one row per canonical phone, indexed challenge UUID, expiry, consumed timestamp, failure counter, daily request window and durable SMS delivery lease. The secret-derived HMAC-SHA256 code is six decimal digits, using the randomly generated PostgreSQL challenge UUID and canonical phone. No raw OTP is stored or returned by an HTTP endpoint. AUTH_PHONE_OTP_SECRET is separate from the three existing Auth secrets. The database records failures under the challenge row's atomic update, so multiple API replicas share the same limit.

```mermaid
sequenceDiagram
    participant E as Expo / Postman
    participant H as HTTP handler
    participant S as Phone OTP service
    participant P as PostgreSQL
    participant W as Delivery worker
    E->>H: Request OTP
    H->>S: Normalize phone
    S->>P: UPSERT challenge and queue
    H-->>E: 202 accepted
    W->>P: Claim eligible row with SKIP LOCKED
    W->>W: Derive code with dedicated HMAC key
    W-->>E: SMS or local Mailpit capture
    E->>H: Verify phone and OTP
    H->>S: Validate six-digit string
    S->>P: Read active challenge
    S->>S: Constant-time OTP comparison
    S->>P: Begin transaction, conditional row update
    alt correct unused challenge
        P->>P: Consume OTP, upsert user, insert session and refresh hash
        P-->>S: Commit and return identity
        H-->>E: 200 access and refresh tokens
    else wrong OTP
        P->>P: Increment attempt count and commit
        H-->>E: 422 INVALID_OTP
    end
```

The conditional UPDATE checks challenge ID, expiry, consumed status and failure count atomically. PostgreSQL row locking serializes competing verifications across replicas, and the unique phone constraint prevents duplicate accounts. User creation, OTP consumption, and the initial session/refresh-token insert are one transaction. Failed session insertion rolls back OTP consumption, allowing a safe retry. The existing refresh, active-session and logout APIs accept both verified identity types and use exactly the same JWT/session process.

### Code walkthrough and learning notes

| File | Responsibility and Go concept |
| --- | --- |
| internal/httpapi/phone_otp.go | Handler reads a typed JSON request, validates content type/body through the common decoder, creates a bounded context and maps service results onto HTTP statuses. |
| internal/auth/phone_otp.go | Service normalizes phone numbers, derives a six-digit HMAC code, performs constant-time comparison and issues the common access JWT. The repository interface keeps the service independent of pgx. |
| internal/auth/phone_otp_postgres.go | Repository uses parameterized SQL and pgx transactions. The atomic upsert controls resend; conditional UPDATE consumes or records failures; COMMIT and deferred ROLLBACK keep account and token records consistent. |
| internal/auth/delivery.go | A background goroutine runs the shared challenge worker. The queue interface leases rows with FOR UPDATE SKIP LOCKED; the code generator and sender are injected function values. Context deadlines bound claim/send/ack work; the provider call happens outside the transaction. |
| internal/sms/msg91.go | SMS transport calls the MSG91 Flow API with a JSON payload, authkey header, approved template ID and OTP template variable. HTTP and application-level success are checked. No extra SDK dependency is required. |
| internal/email/smtp.go | Local transport captures the SMS in a Mailpit message addressed to the phone's digits at sms.namobudh.local. It is a development transport and sends no real SMS. |
| internal/auth/session_postgres.go and refresh_postgres.go | Shared session queries load either verified credential and use COALESCE for absent email/phone values; protected routes work for both sign-in methods. |
| cmd/api/main.go | Composition root chooses the configured SMS sender and wires repositories, services, router and goroutine shutdown. |
| migrations/000006_phone_otp.up.sql | Schema constraints, unique identities and indexes support reliable inserts, queue lookup and expiry cleanup. |

### Delivery and workload

SMS_DRIVER=mailpit captures local SMS in loopback Mailpit. The selected production transport is SMS_DRIVER=msg91. Configure SMS_MSG91_AUTH_KEY, SMS_MSG91_TEMPLATE_ID and SMS_MSG91_OTP_VARIABLE matching the approved template. The sender converts +91 numbers to country-code digits, inserts the backend-derived code into the configured template variable, and requires HTTP 200 with type=success. The actual SMS template/sender must be approved for India delivery. Review [MSG91 Flow SMS](https://docs.msg91.com/sms/send-sms) and complete provider onboarding before sending real messages.

SMS transmissions use a durable lease and are retried at most five times per request after lease expiry, while the OTP is usable. Delivery can be at least once when a provider accepts a message but a worker fails before acknowledgement. The sender uses a ten-second context/client timeout and does not log a phone number or OTP. The local/direct-IP request limiter allows five requests per minute per route. Database counters enforce the phone limits across replicas. Before public production launch, configure shared ingress anti-abuse controls, provider quota/spend limits and risk checks for sensitive account operations. SMS possession authentication has limitations such as SIM swap and number recycling; NIST classifies PSTN authentication as restricted. [NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html).

For a planning example, 50,000 active users reusing refresh sessions have far lower OTP volume than 50,000 simultaneous sign-ins. Measure new sign-ins per second, SMS queue age, provider throughput and cost, database pool wait and verification failures. The current worker is one bounded sender per API instance, with independent email and password-reset workers. API capacity and provider delivery capacity must be tested separately.

## API 12 · Social sign-in challenge

`POST /v1/auth/social/challenge` accepts the selected provider.

```json
{"provider":"google"}
```

Supported provider values are google and apple. The HTTP 201 response contains a cryptographically random 32-byte URL-safe nonce and five-minute lifetime.

```json
{"data":{"nonce":"<43-character random nonce>","expires_in":300}}
```

Pass this nonce to the provider authorization request exactly as supplied. The resulting signed ID token must contain that nonce. The database stores only the SHA-256 digest, selected provider, expiry and consumed marker. Challenges are single-use and cleaned after expiry. Configure actual GOOGLE_CLIENT_IDS and APPLE_CLIENT_IDS before using the corresponding endpoints. A provider with no allowed client IDs returns 503 SOCIAL_PROVIDER_UNAVAILABLE without disabling other authentication methods.

## API 13 and 14 · Google and Apple sign-in

- `POST /v1/auth/google`
- `POST /v1/auth/apple`

Send the provider ID token acquired by the native mobile authorization flow using the backend nonce.

```json
{"id_token":"<signed provider ID token>"}
```

The endpoint accepts a bounded JSON body of 16 KiB and a maximum 12 KiB token. Successful HTTP 200 returns the existing Auth session contract.

```json
{
  "data": {
    "access_token": "<Namo Budha access JWT>",
    "refresh_token": "<Namo Budha refresh token>",
    "token_type": "Bearer",
    "expires_in": 900,
    "refresh_expires_in": 2592000,
    "session_id": "00000000-0000-4000-8000-000000000002",
    "user": {
      "id": "00000000-0000-4000-8000-000000000001",
      "email": "",
      "email_verified": false,
      "social_provider": "google",
      "social_email": "owner@example.org",
      "social_email_verified": true
    }
  }
}
```

Provider email metadata is separate from the application's verified local email/password credential. Apple may omit email or provide a private relay address. Optional social-email fields are omitted when missing. Stable provider subject is the login identifier. The backend issues its own existing access/refresh session, and the provider token is never persisted.

| HTTP | Error code / meaning |
| --- | --- |
| 201 | Social challenge issued |
| 200 | Verified social sign-in succeeded |
| 400 | INVALID_JSON |
| 401 | INVALID_SOCIAL_TOKEN or INVALID_SOCIAL_CHALLENGE |
| 409 | ACCOUNT_LINK_REQUIRED |
| 413 | BODY_TOO_LARGE |
| 415 | UNSUPPORTED_MEDIA_TYPE |
| 422 | INVALID_SOCIAL_PROVIDER |
| 429 | RATE_LIMITED |
| 503 | SOCIAL_PROVIDER_UNAVAILABLE, AUTH_BUSY or UNAVAILABLE |

### JWT validation and public keys

The verifier uses the existing audited golang-jwt package and Go's standard RSA and HTTPS libraries. The JWKS endpoint is fixed for each issuer; no token-supplied URL is fetched. RSA RS256 signature, key ID, approved audience, issuer, expiry, issued-at time, authorized party where present, subject and nonce are validated. Google accepts the documented accounts.google.com issuer forms. Apple uses https://appleid.apple.com and its published [RSA signing keys](https://appleid.apple.com/auth/keys). The verifier allows a 30-second clock skew. Provider key caches honor bounded Cache-Control lifetimes and synchronize concurrent refreshes; an unknown key can trigger a throttled refresh. Expired caches fail closed if keys cannot be retrieved. Review [Google backend token verification](https://developers.google.com/identity/sign-in/android/backend-auth) and [Apple user verification](https://developer.apple.com/documentation/signinwithapple/verifying-a-user).

Use configured actual Google OAuth client IDs for the ID token audiences, including authorized native client IDs when applicable. Apple audience must match the configured App ID/Services ID. The native app must support passing the exact nonce in the authorization request, use the appropriate OAuth state and PKCE checks, and send the signed ID token over HTTPS. Native provider transport and live account onboarding remain to be tested. Web-based Apple authorization-code exchange and provider token revocation for account deletion are separate work; these endpoints implement native ID-token authentication.

### Identity data and transactions

Migration 000007 adds social_verified_at to auth_users, extends the verified identity constraint, adds auth_social_identities keyed by provider plus subject, and adds auth_social_challenges. Existing email/phone users are unchanged. Migration 000008 expands uniqueness to (user_id,provider), allowing Google and Apple to attach to the same user.

A signed provider email is never used to automatically log into an existing email or different provider identity. If a newly authenticated provider reports a verified email matching an existing local or social identity, the backend returns ACCOUNT_LINK_REQUIRED. Sign into the existing account first. Use the authenticated account-linking APIs with a recent session and fresh provider proof. Existing account merges and credential replacements remain separate operations. Accounts with different or omitted email addresses may be distinct. The provider subject remains the authoritative social identifier.

```mermaid
sequenceDiagram
    participant M as Expo
    participant S as Social service
    participant O as Google / Apple
    participant P as PostgreSQL
    M->>S: Request nonce for provider
    S->>P: Save nonce hash and expiry
    S-->>M: 201 challenge
    M->>O: Native authorization with nonce
    O-->>M: Signed ID token
    M->>S: Send ID token
    S->>O: Fetch public signing keys if cache expired
    S->>S: Verify JWT, claims and nonce
    S->>P: Begin transaction, consume nonce
    S->>P: Advisory lock for provider subject
    S->>P: Find or create provider identity and app session
    S->>P: Commit
    S-->>M: 200 app access and refresh credentials
```

The row update consumes the nonce once. A PostgreSQL transaction-scoped advisory lock serializes first sign-ins for the same provider subject, so independent nonces cannot create duplicate users for that identity. A verified-email conflict check is also serialized among new social sign-ins. Account creation, provider identity, app session and refresh digest commit together. If insertion fails, the challenge is rolled back. Subsequent sign-ins resolve to the same user ID even when Apple omits email, and the common protected identity, refresh and logout endpoints operate on social accounts.

### Code walkthrough

| File | Responsibility and concept |
| --- | --- |
| internal/httpapi/social.go | Decode request and use context timeout. The HTTP handler delegates the decision to the service. |
| internal/auth/social.go | Issue random nonce, call the verifier interface, hash the nonce and delegate atomic sign-in, then issue the shared access JWT. |
| internal/auth/social_tokens.go | JWT claim struct, allowed provider audiences, signature verification and normalized provider metadata. Verifies the received credential before SQL operations. |
| internal/auth/social_keys.go | Public RSA key decoding and mutex/channel-protected per-provider JWKS cache. A single network fetch serves concurrent requests. |
| internal/auth/social_postgres.go | Parameterized SQL, nonce single-use row update, advisory lock and transactional identity/session writes. |
| migrations/000007_social_auth.up.sql | Identity uniqueness, nonce digest constraints and expiry index. |
| internal/sms/msg91.go | MSG91 template-variable JSON request with API-key header, context/timeout, response status and provider result validation. The durable OTP queue and code verification are unchanged. |

### Capacity

Public key reuse avoids a provider HTTP round trip for every sign-in. The provider client uses short timeout and bounded response size. Social sign-in performs indexed subject/nonce lookups and transactional writes, with locks scoped to one subject and, only for initial verified-email conflict checks, the corresponding email. Unknown signing keys are refresh-throttled; the public Auth endpoints retain direct-peer IP limits. Monitor signing-key cache misses, provider errors, nonce cleanup, lock waits and sign-in latency under realistic traffic. Provider onboarding and live tokens are required to validate delivery and native platform compatibility.

## APIs 15–21 · Account linking and profiles

See [Account linking and user profile](backend-account-profile.md) for complete request/response contracts, transaction locking, profile partial updates and the code walkthrough.

## Postman collection

Import [Namo Budha API](../backend/postman/NamoBudha.postman_collection.json) and the [local environment](../backend/postman/NamoBudha-Local.postman_environment.json). Each endpoint includes a response example and assertions. The collection includes health checks, registration, request/resend, confirmation, replay rejection, invalid token, invalid email and generic unknown-email response, successful login, wrong password, unknown-account login, successful rotation, malformed/unknown refresh credentials, replay revocation and rejection of the latest token and protected identity after replay, current verified identity, missing/invalid bearer token, logout, access and refresh denial after logout, and idempotent logout retry, forgot password, reset token validation, reset replay, all-device revocation and new-password login, mobile OTP request/verify, invalid code and replay, phone-based protected identity, refresh and logout. The login success request asserts token lifetimes and verified user data and stores the local access token, refresh token and session ID.

Run registration and verification request, then copy the token from the local Mailpit inbox at http://127.0.0.1:8025 to the local environment's `verification_token` value. Run confirmation, then Auth / Login. The Auth / Refresh rotation folder saves the prior token only for the deliberately destructive local replay test and replaces the current access and refresh tokens. Run the refresh requests in order and log in again after the last request clears the test session. With a fresh login, run Auth / Protected session and logout in order to check the protected identity, credential rejection, logout, immediate access denial, refresh denial and retry. The final request clears the local test tokens. For Auth / Password recovery, sign in again, choose a different new_password and retrieve the reset token from Mailpit. The final login updates the local test password and saves the new session. The Auth / Google sign-in and Auth / Apple sign-in folders require configured audiences and fresh provider ID tokens acquired using the backend nonce; replay and logout assertions follow the successful sign-in. For the Auth / Mobile OTP folder, select SMS_DRIVER=mailpit and use a test phone number, then copy the code into mobile_otp before step 03. The ten requests verify the entire phone session. Use a fresh address per email account-creation walkthrough. See [local setup](../backend/README.md) for migrations and environment configuration.

## Capacity planning for 50,000 users

Treat 50,000 simultaneous users as a workload target. Measure active sessions, registration and login requests per second, read/write traffic, and peaks separately. Four simultaneous password hashes consume roughly 76 MiB of configured Argon2 memory per instance, plus runtime overhead. A bounded semaphore rejects extra work with 503 instead of accumulating an unlimited queue.

The initial pool permits 16 PostgreSQL connections per API instance. Tune this using Oracle VM resources and database capacity, accounting for the sum of pool sizes across replicas and reserving connections for operations. PostgreSQL enforces uniqueness during concurrent registration. Each Auth route has a process-local limiter allowing five requests per IP per minute and bounding storage to 10,000 IPs. The email queue has a per-registration database cooldown and request cap that apply across replicas. Login adds an indexed email lookup, one shared throttle write and an atomic session/token insert. Refresh has an indexed digest lookup, session row lock, bounded recent-use query, token history update, and new digest insertion. For planning, 50,000 users refreshing every 15 minutes with uniformly distributed activity would average about 56 refreshes per second, with substantially higher synchronized peaks. Over 30 days of continuous use that represents about 144 million token-history rows before cleanup; measure actual activity, index size, write amplification and expired-history backlog when sizing PostgreSQL. Protected routes check active sessions in PostgreSQL on each authenticated request using the existing session and user primary-key indexes. This provides shared revocation semantics without a stale positive cache. If 50,000 active clients each make one protected request every 10 seconds, the workload requires roughly 5,000 session-state checks per second, before feature queries. Measure pool wait time and database saturation at realistic request rates; introduce a shared revocation cache only if invalidation and consistency preserve the required behavior. Start with one delivery worker per instance; tune worker concurrency and provider quota alongside queue depth and oldest delivery age. Production ingress must apply shared rate limiting with trusted client address handling, accounting for shared IPs. The application only reads the direct peer address at present.

For production delivery, add TLS termination, deployment-managed secrets, a least-privilege database role, migration automation, and readiness checks at ingress. Measure p50/p95/p99 latency, response errors, goroutine count, CPU, RSS and DB pool wait time under realistic load. Run load and soak tests on the intended instance shape before claiming the 50,000-user capacity.

## Verification and next steps

Local verification on 19 December 2026 passed unit tests, `go vet`, dependency verification, race detection and PostgreSQL integration tests. The running HTTP API returned 202 for two registrations of the same address, and PostgreSQL retained one record with an Argon2id hash. On 20 December 2026, both migrations, unit tests, PostgreSQL challenge leasing and expiry tests, concurrent confirmation, race detection and go vet passed. A running local API delivered a token to a test SMTP receiver and returned HTTP 201 once and HTTP 422 on replay. Postman JSON and Docker Compose configuration were validated. Login verification on 20 December 2026 passed all three migrations, Argon2id comparisons, JWT validation (expiry, audience, algorithm and signature), PostgreSQL session persistence, cross-replica throttle concurrency, cleanup, race tests and go vet. A running HTTP API completed registration and SMTP verification, then executed the Postman login request bodies with 200/401/401 and confirmed JWT signature and the persisted refresh digest. HTTP throttling returned 429. Refresh verification on 20 December 2026 passed migration 000004 backfill of a legacy token digest, all integration and race tests, rotation, concurrent replay, transaction rollback on insert failure, absolute expiry, rolling limits, cleanup and unrelated-session isolation. The running API exercised the five Postman refresh request bodies with 200/401/401/401/401 and confirmed that replay revoked the session. Postman JSON and JavaScript test-script syntax passed. Session verification passed on 20 December 2026, including missing/invalid JWT rejection before DB access, ownership, expired/deleted/replayed session denial, retry-safe logout, unrelated device isolation and concurrent refresh/logout race tests. Two running API instances sharing PostgreSQL executed the Postman refresh and protected-session/logout requests, confirming cross-instance revocation, 204 logout retries and continued access for another device. All 25 Postman assertion scripts passed syntax checks. Password recovery verification passed on 20 December 2026, including token expiry, purpose separation, resend cooldown, daily cap, lease retry, concurrent single-use reset, unchanged unrelated account, old-password rejection and all-device revocation. The running API executed all nine Postman recovery request bodies using a local test SMTP receiver across two API instances. All 34 Postman assertion scripts passed syntax checks. The dependency audit identified and addressed known Go standard-library and x/crypto advisories. See [dependency security and offline builds](backend-dependencies.md). Mobile OTP verification on 20 December 2026 passed migration 000006 with a pre-existing email user, phone normalization, concurrent wrong-attempt limiting, single-use verification, transactional rollback, delivery lease retry, phone-based session refresh/logout and the entire prior Auth suite. Ten mobile Postman requests passed through two actual local API instances with SMTP SMS capture. The original SMS adapter passed an isolated HTTP transport test; the selected transport is now MSG91. All 45 Postman scripts passed syntax checks. Dependency checks on macOS ARM64 and Linux ARM64 reported no known vulnerabilities. Social and MSG91 verification on 20 December 2026 passed migration 000007 with existing email and phone users, signed Google/Apple test tokens, wrong issuer/audience/signature/algorithm checks, nonce replay, provider key rotation/cache concurrency, stable subject and email conflict, refresh/logout, transactional rollback and concurrent account creation. MSG91 isolated transport tests passed successful response and HTTP-200 application rejection. All 57 Postman scripts passed syntax checks. Actual Google/Apple native provider login, MSG91 account/template onboarding and real SMS delivery, Mailpit UI, real SMTP credentials, load testing and deployment remain to be verified.

- Run `go test ./...` and `go vet ./...` from `backend/`.
- Run `go test -race ./...` to verify shared state and concurrent operations.
- Apply all eight migrations to a dedicated test database and provide `TEST_DATABASE_URL` to test registration, verification, login, refresh rotation, replay detection, expiry, rollback, active-session authentication, logout, password recovery, mobile OTP, social sign-in, account linking, profiles and concurrent throttling.
- Continue with mobile integration and the next product pillar in the order selected by the product owner.

[Backend setup](../backend/README.md)
