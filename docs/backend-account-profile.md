# Pillars 01 and 08 · Account linking and user profile

Implemented and locally verified on 20 December 2026.

A user can add verified email/password, mobile, Google and Apple credentials to an existing authenticated account. All linked methods sign in to the same user ID and share the existing session and profile APIs. The account retains its original ID, profile and records. Credentials already owned by a different account cannot be transferred. Account merging, unlinking, changing an existing credential, account deletion and public profile browsing are separate upcoming features.

## Identity and security model

Every linking endpoint requires an active Authorization Bearer access token. The link operation also verifies that the original session was created within the last 15 minutes. Refreshing a JWT does not extend that window. The client must sign in again when it receives RECENT_SIGN_IN_REQUIRED. This ensures a fresh proof of the original account plus proof of the new credential, following the two-identity authorization principle in [account-linking guidance](https://auth0.com/docs/manage-users/user-accounts/user-account-linking/link-user-accounts).

The backend derives the owner ID and session ID from the authenticated principal. Link challenges are bound to that exact user and session. Ordinary sign-in tokens and link tokens are purpose-separated, and another session cannot consume them. At commitment the repository locks the owner and rechecks recent active session state. SQL unique constraints prevent duplicate ownership across concurrent API replicas.

Migration 000008 preserves all existing identities. It replaces the single-social-identity constraint with uniqueness by user and provider, so one user can link both Google and Apple. It adds ownership bindings for social nonces, contact link challenges and account-level request counters. It also creates user_profiles with a user foreign key. The old social_provider response field remains backward-compatible and represents the oldest linked provider; use the linked-accounts API for the full list.

## API 15 · List linked accounts

`GET /v1/auth/linked-accounts`

Send the access token as the Authorization Bearer header.

HTTP 200.

```json
{
  "data": [
    {"method":"email","identifier":"learner@example.org","linked_at":"2026-12-20T08:00:00Z"},
    {"method":"phone","identifier":"+919000000000","linked_at":"2026-12-20T08:00:00Z"},
    {"method":"google","identifier":"learner@example.org","linked_at":"2026-12-20T08:00:00Z"},
    {"method":"apple","linked_at":"2026-12-20T08:00:00Z"}
  ]
}
```

The list returns only the current user's verified methods. Provider subject IDs and secrets are not returned. Provider contact metadata may be absent.

## API 16 · Request contact link

`POST /v1/auth/link/contact/request`

Email example:

```json
{"method":"email","destination":"learner@example.org"}
```

Phone example:

```json
{"method":"phone","destination":"9000000000"}
```

HTTP 202.

```json
{"data":{"status":"link_requested","resend_after":60}}
```

Email codes are signed HMAC tokens delivered by the existing email worker and valid for 15 minutes. Mobile codes use the existing six-digit HMAC-based OTP mechanism with a separate purpose and five-minute expiry. The MSG91 adapter sends mobile link codes in live mode; Mailpit captures both email and SMS locally. The request is a generic acknowledgement even when a resend is throttled. A user can request at most five actual enqueued sends per contact method per 24-hour window, with the same five-per-destination limit and 60-second resend cooldown. The first OTP and email verification flows remain independently scoped to sign-in and registration. An unchanged active binding reuses its code without extending expiry or resetting wrong attempts.

## API 17 · Confirm contact link

`POST /v1/auth/link/contact/confirm`

Email example (choose the password for the new email login):

```json
{"method":"email","destination":"learner@example.org","code":"<signed link email token>","password":"password chosen by the email owner"}
```

Phone example:

```json
{"method":"phone","destination":"+919000000000","code":"<six-digit linking OTP>"}
```

HTTP 200.

```json
{"data":{"status":"account_linked","method":"email"}}
```

The email password is validated and hashed using the shared bounded Argon2id service. Phone verification allows at most five incorrect guesses. A transaction rechecks the bound challenge, updates the verified credential, and consumes the proof. A failed guess commits the counter. An ownership conflict rolls back proof consumption and credential mutation. Every linked credential can then be used through its normal login endpoint; no extra account or session is created by linking.

## API 18 · Request social link nonce

`POST /v1/auth/link/social/challenge`

```json
{"provider":"google"}
```

HTTP 201.

```json
{"data":{"nonce":"<random backend-issued nonce>","expires_in":300}}
```

Google or Apple must be configured. The nonce is specific to linking, provider, existing account and current session. Use this nonce in the native authorization request.

## API 19 · Confirm social link

`POST /v1/auth/link/social/confirm`

```json
{"provider":"google","id_token":"<signed provider ID token with linking nonce>"}
```

HTTP 200.

```json
{"data":{"status":"account_linked","method":"google"}}
```

The same provider JWKS signature and claim validator used for social login verifies the signed proof. The transaction consumes the bound nonce and inserts the unique provider/subject identity for the existing user. A transaction advisory lock shared with normal provider sign-in serializes competing attempts to create or attach the same provider subject. If that provider belongs to an existing different user, the API returns LINK_CONFLICT. Email metadata is never used as implicit authority to merge two users.

### Common linking errors

| HTTP | Code |
| --- | --- |
| 400 | INVALID_JSON |
| 401 | AUTHENTICATION_REQUIRED, INVALID_ACCESS_TOKEN, SESSION_INACTIVE, INVALID_SOCIAL_TOKEN, INVALID_SOCIAL_CHALLENGE |
| 403 | RECENT_SIGN_IN_REQUIRED |
| 409 | LINK_CONFLICT |
| 413 / 415 | BODY_TOO_LARGE / UNSUPPORTED_MEDIA_TYPE |
| 422 | INVALID_LINK_METHOD, INVALID_EMAIL, INVALID_PHONE_NUMBER, INVALID_PASSWORD, INVALID_SOCIAL_PROVIDER, INVALID_LINK_CHALLENGE |
| 429 | RATE_LIMITED |
| 503 | SOCIAL_PROVIDER_UNAVAILABLE, AUTH_BUSY, UNAVAILABLE |

After linking, request the latest linked accounts and /v1/auth/me. The same session remains active. The device can later sign in using any attached credential and obtain a new session on the same account.

## API 20 and 21 · Current user profile

- `GET /v1/profile/me`
- `PATCH /v1/profile/me`

The owner comes from the verified session. No user_id is accepted in the request body. Existing users without a profile row receive defaults, with Marathi language, blank profile text and account creation time as the initial updated_at. PATCH lazily creates the row on first update.

PATCH example:

```json
{
  "display_name": "नमो बुद्ध",
  "profession": "Developer",
  "interests": "Education and community",
  "district": "Nagpur",
  "village": "Sonegaon",
  "language": "mr"
}
```

HTTP 200 returns the complete profile under data, including user_id and updated_at. All text limits are 90 Unicode code points, outer spaces are trimmed, and supplied display name must be nonblank. Empty strings clear optional fields. Language accepts en or mr. Omitted fields and JSON null are unchanged; at least one non-null field is required. Unexpected properties such as user_id, role, email or phone_number are rejected by the strict JSON decoder. Geography fields are user-provided profile labels until the verified village/district catalog is implemented, and never determine authorization.

One atomic PostgreSQL upsert updates only supplied fields. Concurrent PATCH requests that change different fields preserve each other's changes. Concurrent updates to the same field use the last committed value. A user cannot view or mutate another account's private profile through these endpoints.

| HTTP | Code |
| --- | --- |
| 200 | Profile read or updated |
| 400 | INVALID_JSON |
| 401 | Auth error |
| 404 | PROFILE_UNAVAILABLE |
| 422 | INVALID_PROFILE |
| 503 | AUTH_BUSY or UNAVAILABLE |

## Code walkthrough

| File | Responsibility and learning concept |
| --- | --- |
| internal/httpapi/account_link.go | Validates request shape, loads authenticated principal and sets bounded context deadlines before calling the service. |
| internal/auth/account_link.go | Service validates destinations, dispatches to purpose-separated token validators, hashes email passwords, verifies social JWT claims and calls repository interfaces. |
| internal/auth/account_link_postgres.go | Repository checks ownership and recent sign-in with row locks, queues contact proofs, enforces quotas, commits wrong OTP attempts and consumes proof with unique credential writes. The same advisory lock coordinates social links and social sign-in. |
| internal/auth/user_identity_postgres.go | Common SQL projection reads all credential fields and deterministic primary provider metadata, so email, phone, social, refresh and protected identity return one consistent user ID. |
| internal/profile/service.go | Typed optional patch fields, Unicode validation and normalized input keep profile updates separate from credentials. |
| internal/profile/postgres.go | User-keyed profile query and partial field UPSERT. SQL COALESCE preserves fields that a PATCH omitted. |
| internal/httpapi/profile.go | Protected profile handlers derive the account owner from request context, reject unknown JSON fields and return stable response codes. |
| cmd/api/main.go | Dependency wiring and separate bounded queue workers for link email/SMS, reusing SMTP and MSG91 transports. |

```mermaid
flowchart LR
    E[Expo / Postman] --> A[Active-session middleware]
    A --> L[Account link service]
    A --> P[Profile service]
    L --> R[Transactional repository]
    P --> Q[Profile repository]
    R --> D[(PostgreSQL)]
    Q --> D
    D --> W[Link delivery workers]
    W --> M[Mailpit / SMTP / MSG91]
```

At 50,000 concurrent users each protected call adds the indexed session check. Profile reads and writes use primary-key lookup; linking serializes on the target user's row only, and social ownership has a per-subject advisory lock. Delivery limits and claim leasing are enforced in PostgreSQL across replicas. Monitor link queue age, spend, auth pool wait, conflict and latency under representative load. Keep location authorization, public profiles and account merge/unlink rules in their own future feature contracts.

## Postman and test status

Import the updated collection and local environment from backend/postman. Start a fresh session, then use Account / Linked methods, Account / Link email, Account / Link phone, Account / Link Google, Account / Link Apple and Profile / Current user. A phone-first session can add email; an email-first session can add phone. For social linking obtain an ID token using the linking nonce, with actual configured client IDs. Use Mailpit local mode for contact linking; copy the dedicated link code into link_email_code or link_phone_otp. The same target must not belong to another user. No new environment keys or external dependencies are required.

Migration 000008 preserved an existing social identity. PostgreSQL/race tests covered all four methods on one user ID, concurrent proof consumption, purpose separation, different-session rejection, stale/revoked session denial, occupied-phone conflict, five failed guesses, email/password sign-in and social sign-in after linking. Profile tests covered Marathi input, validation, defaults, atomic partial updates and unrelated account isolation. A two-instance local HTTP smoke test with test SMTP captured actual email/phone link proofs and confirmed both linking directions, replay denial, a consistent profile and login with newly attached credentials. The prior Google/Apple signed-token verifier and local MSG91 mock tests remain in the full suite. All 80 Postman test/prerequest scripts passed JavaScript syntax checks. Go vulnerability scans reported no known vulnerabilities on macOS ARM64 and Linux ARM64. Actual external provider delivery, native Expo integration, profile photo storage and account merge/unlink are pending.
