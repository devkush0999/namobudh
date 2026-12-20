# Namo Budha Go backend

The Auth module implements email registration, verification email delivery, verified account creation, email/password login, refresh-token rotation, protected identity, current-session logout, and password recovery using Go, PostgreSQL, pgx, and Argon2id hashing.

## Run locally

Use Go 1.27.5 or a newer compatible patched release, PostgreSQL 18 and Docker Compose. Mailpit captures local email.

~~~sh
docker compose up -d
cp .env.example .env
# Generate three independent 32-byte keys and put them in the named variables in .env.
openssl rand -base64 32 # AUTH_VERIFICATION_SECRET
openssl rand -base64 32 # AUTH_ACCESS_SECRET
openssl rand -base64 32 # AUTH_PASSWORD_RESET_SECRET
set -a
. ./.env
set +a
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000001_email_registration.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000002_email_verification.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000003_login_sessions.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000004_refresh_token_rotation.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000005_password_reset.up.sql
go run -mod=vendor ./cmd/api
~~~

Apply migrations in order, once each. If 000001 through 000004 are already applied, apply 000005 only, add an independent AUTH_PASSWORD_RESET_SECRET to the existing .env and restart with the updated Go toolchain. Migration 000005 adds the recovery challenge table. If 000004 is still pending, stop the old API before applying it because that migration moves refresh-token hashes into a history table. Keep existing keys and use the same three independent keys on every replica. The API checks required Auth tables on startup. The Compose credentials and loopback SMTP are for development. Configure deployment-managed credentials, TLS and a verified SMTP sender for Oracle Cloud.

## Dependency integrity and offline builds

Go dependencies are pinned in go.mod and go.sum. The generated vendor directory retains the pinned dependency sources for builds when an upstream repository is unavailable. The backend now requires Go 1.27.5, and the pinned x/crypto version is v0.62.0. See [dependency security and reproducible builds](../docs/backend-dependencies.md) for the audit, offline commands and controlled update procedure.

## Postman

Import both files into Postman and select the **Namo Budha Local** environment.

- [API collection](postman/NamoBudha.postman_collection.json)
- [Local environment](postman/NamoBudha-Local.postman_environment.json)

Run Liveness and Readiness, then Register email and Request verification email. Open [Mailpit](http://127.0.0.1:8025), copy the token from the email into the environment's verification_token current value, then run Verify email and create account. Run Login with verified email in the Auth / Login folder. Its tests save access_token, refresh_token, session_id and user_id in the local environment. Run the wrong-password and unknown-email requests to check the generic 401 error. After a successful login, run the Auth / Refresh rotation folder in order. The first request rotates the token; the replay request revokes the test session, and the final request checks that the replacement refresh token is rejected. Sign in again afterward. With a fresh login, run Auth / Protected session and logout in order to verify identity, missing and invalid credentials, logout, access denial, refresh denial, and idempotent logout retry. Run replay and other verification negative requests separately. For password recovery, start a fresh login and set new_password to a value different from password. Run Auth / Password recovery in order. Copy the reset token from Mailpit into password_reset_token before step 04. The folder checks all-device revocation, replay rejection, old-password denial and new-password login. Use a fresh email to repeat account creation. Keep local token and password values private.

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

Verified accounts are created only after email ownership is confirmed and the owner submits their password. Login issues a 15-minute access JWT and a 30-day refresh session. Refresh rotates the credential within the original 30-day session. Reusing a consumed token revokes that session. Protected routes verify the JWT and read active session state from PostgreSQL. Logout revokes the current device session, including refresh exchange and subsequent access-token use. Password recovery uses a short-lived signed token, asynchronous email delivery and atomic password replacement with all-device session revocation.

## Tests and design

~~~sh
go test -mod=vendor ./...
go test -mod=vendor -race ./...
go vet -mod=vendor ./...
~~~

For PostgreSQL integration tests, apply all five migrations to a dedicated test database, then run:

~~~sh
TEST_DATABASE_URL='postgres://USER:PASSWORD@127.0.0.1:5433/TEST_DB?sslmode=disable' go test -race -count=1 ./...
~~~

See [Auth API contracts and architecture](../docs/backend-auth.md) for the request and response schemas, queue lifecycle, capacity planning, and open work.
