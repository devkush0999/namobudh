# Namo Budha Go backend

The Auth module implements email registration, verification email delivery, verified account creation, email/password login, refresh-token rotation, protected identity, current-session logout, password recovery, mobile OTP sign-in, and Google/Apple native sign-in, account linking and user profiles using Go, PostgreSQL, pgx, and Argon2id hashing.

## Run locally

Use Go 1.27.5 or a newer compatible patched release, PostgreSQL 18 and Docker Compose. Mailpit captures verification/reset emails and local SMS test messages.

~~~sh
docker compose up -d
cp .env.example .env
# Generate four independent 32-byte keys and put them in the named variables in .env.
openssl rand -base64 32 # AUTH_VERIFICATION_SECRET
openssl rand -base64 32 # AUTH_ACCESS_SECRET
openssl rand -base64 32 # AUTH_PASSWORD_RESET_SECRET
openssl rand -base64 32 # AUTH_PHONE_OTP_SECRET
set -a
. ./.env
set +a
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000001_email_registration.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000002_email_verification.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000003_login_sessions.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000004_refresh_token_rotation.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000005_password_reset.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000006_phone_otp.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000007_social_auth.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000008_account_linking_profile.up.sql
go run -mod=vendor ./cmd/api
~~~

Apply migrations in order, once each. If 000001 through 000007 are already applied, apply 000008 only. Migration 000008 expands social identity uniqueness to allow Google and Apple on one account, creates session-bound contact links, and adds private user profiles. Existing profiles default on first read and save on first patch. Existing keys and provider configuration remain valid; no new environment keys.

## Mobile SMS delivery

The example environment uses SMS_DRIVER=mailpit, which captures the SMS content in the loopback SMTP inbox at http://127.0.0.1:8025. Use the sample Postman number only with this local mode. No real SMS is sent.

For production, use MSG91 Flow SMS and configure these values in deployment secrets:

~~~dotenv
SMS_DRIVER=msg91
SMS_MSG91_AUTH_KEY=
SMS_MSG91_TEMPLATE_ID=
SMS_MSG91_OTP_VARIABLE=VAR1
~~~

Create an approved MSG91 SMS template such as “Your Namo Budha verification code is {#var#}. It expires within 5 minutes. Do not share it.” Map SMS_MSG91_OTP_VARIABLE to the actual template variable in the MSG91 dashboard. The backend generates and validates the OTP; MSG91 delivers it with the configured Flow template. The adapter checks the HTTP response and the returned success type. See [MSG91 Send SMS API](https://docs.msg91.com/sms/send-sms). Complete Indian messaging registration/template approval and test one authorized destination before enabling public sending. Configure provider quotas and trusted ingress rate limiting.

## Google and Apple sign-in

Set GOOGLE_CLIENT_IDS to the comma-separated actual Google OAuth client IDs used as audiences/authorized parties and APPLE_CLIENT_IDS to the Apple App ID bundle identifier or Services ID used as the audience. Empty values disable that provider and return 503 without preventing email or mobile login. Do not place provider client secrets in the app.

The mobile request starts with POST /v1/auth/social/challenge, passes its nonce to the native provider authorization request, then sends the signed provider ID token to POST /v1/auth/google or POST /v1/auth/apple. Use the provider's native/OIDC flow with nonce and appropriate state/PKCE protections. The backend uses the fixed public Google and Apple signing-key endpoints. This API covers native ID-token sign-in; Apple web authorization-code exchange and provider-side token revocation require separate integration. Refer to the [Google backend verification](https://developers.google.com/identity/sign-in/android/backend-auth) and [Apple identity verification](https://developer.apple.com/documentation/signinwithapple/verifying-a-user).

## Dependency integrity and offline builds

Go dependencies are pinned in go.mod and go.sum. The generated vendor directory retains the pinned dependency sources for builds when an upstream repository is unavailable. The backend now requires Go 1.27.5, and the pinned x/crypto version is v0.62.0. See [dependency security and reproducible builds](../docs/backend-dependencies.md) for the audit, offline commands and controlled update procedure.

## Postman

Import both files into Postman and select the **Namo Budha Local** environment.

- [API collection](postman/NamoBudha.postman_collection.json)
- [Local environment](postman/NamoBudha-Local.postman_environment.json)

Run Liveness and Readiness, then Register email and Request verification email. Open [Mailpit](http://127.0.0.1:8025), copy the token from the email into the environment's verification_token current value, then run Verify email and create account. Run Login with verified email in the Auth / Login folder. Its tests save access_token, refresh_token, session_id and user_id in the local environment. Run the wrong-password and unknown-email requests to check the generic 401 error. After a successful login, run the Auth / Refresh rotation folder in order. The first request rotates the token; the replay request revokes the test session, and the final request checks that the replacement refresh token is rejected. Sign in again afterward. With a fresh login, run Auth / Protected session and logout in order to verify identity, missing and invalid credentials, logout, access denial, refresh denial, and idempotent logout retry. Run replay and other verification negative requests separately. For password recovery, start a fresh login and set new_password to a value different from password. Run Auth / Password recovery in order. Copy the reset token from Mailpit into password_reset_token before step 04. The folder checks all-device revocation, replay rejection, old-password denial and new-password login. For account linking, sign in freshly (within 15 minutes), then use the Account / Link folders. Contact proofs must use the dedicated link email/SMS code, and social tokens must use the link nonce. Use Profile / Current user to read and patch the authenticated profile. See [account linking and profile API guide](../docs/backend-account-profile.md). For social sign-in, configure the real audience IDs and run Auth / Google sign-in or Auth / Apple sign-in. Obtain an ID token through the respective provider with the exact nonce saved by the challenge request, paste it into google_id_token or apple_id_token, then run sign-in and negative/revocation checks. Use a fresh email to repeat email account creation. For Auth / Mobile OTP, start with the local SMS driver, set phone_number, request the code and copy the six-digit value from Mailpit to mobile_otp before step 03. Run all ten requests, including valid sign-in, replay, protected identity, refresh and logout. A repeat sign-in requires a new challenge and the same phone number resolves to the existing user. Keep local token and password values private.

## API endpoints

| Method | Path | Success |
| --- | --- | --- |
| GET | /health/live | 200 |
| GET | /health/ready | 200 |
| POST | /v1/auth/register | 202 |
| POST | /v1/auth/email-verification/request | 202 |
| POST | /v1/auth/verify-email | 201 |
| POST | /v1/auth/login | 200 |
| POST | /v1/auth/refresh | 200 |
| GET | /v1/auth/me | 200 |
| POST | /v1/auth/logout | 204 |
| POST | /v1/auth/forgot-password | 202 |
| POST | /v1/auth/reset-password | 200 |
| POST | /v1/auth/mobile/otp/request | 202 |
| POST | /v1/auth/mobile/otp/verify | 200 |
| POST | /v1/auth/social/challenge | 201 |
| POST | /v1/auth/google | 200 |
| POST | /v1/auth/apple | 200 |
| GET | /v1/auth/linked-accounts | 200 |
| POST | /v1/auth/link/contact/request | 202 |
| POST | /v1/auth/link/contact/confirm | 200 |
| POST | /v1/auth/link/social/challenge | 201 |
| POST | /v1/auth/link/social/confirm | 200 |
| GET | /v1/profile/me | 200 |
| PATCH | /v1/profile/me | 200 |

Verified accounts are created only after email ownership is confirmed and the owner submits their password. Login issues a 15-minute access JWT and a 30-day refresh session. Refresh rotates the credential within the original 30-day session. Reusing a consumed token revokes that session. Protected routes verify the JWT and read active session state from PostgreSQL. Logout revokes the current device session, including refresh exchange and subsequent access-token use. Password recovery uses a short-lived signed token, asynchronous email delivery and atomic password replacement with all-device session revocation. Mobile sign-in creates a phone-only verified account on first successful OTP and reuses the common session lifecycle on return.

## Tests and design

~~~sh
go test -mod=vendor ./...
go test -mod=vendor -race ./...
go vet -mod=vendor ./...
~~~

For PostgreSQL integration tests, apply all eight migrations to a dedicated test database, then run:

~~~sh
TEST_DATABASE_URL='postgres://USER:PASSWORD@127.0.0.1:5433/TEST_DB?sslmode=disable' go test -race -count=1 ./...
~~~

See [Auth API contracts and architecture](../docs/backend-auth.md) for the request and response schemas, queue lifecycle, capacity planning, and open work.

See [product API migrations and setup](../docs/backend-roadmap.md) after migration 000008.
