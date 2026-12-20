# Namo Budha Go backend

The Auth module implements email registration, verification email delivery, verified account creation, email/password login, refresh-token rotation, protected identity, and current-session logout using Go, PostgreSQL, pgx, and Argon2id hashing.

## Run locally

Use Go 1.27, PostgreSQL 18 and Docker Compose. Mailpit captures local email.

~~~sh
docker compose up -d
cp .env.example .env
# Generate two independent 32-byte keys and put them in the named variables in .env.
openssl rand -base64 32 # AUTH_VERIFICATION_SECRET
openssl rand -base64 32 # AUTH_ACCESS_SECRET
set -a
. ./.env
set +a
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000001_email_registration.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000002_email_verification.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000003_login_sessions.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000004_refresh_token_rotation.up.sql
go run ./cmd/api
~~~

Apply migrations in order, once each. If 000001 through 000003 are already applied, stop the old API, apply 000004 only, and start the updated API. Migration 000004 backfills existing refresh-token digests into the history table and removes the old column, preserving session expiry. It changes the schema used by login, so coordinate the API upgrade with the migration. Keep the existing AUTH_ACCESS_SECRET and AUTH_VERIFICATION_SECRET. The API checks session, throttle and refresh-token tables on startup. The Compose database credentials and plaintext loopback SMTP are for local development. Configure a STARTTLS-capable SMTP server, deployment secrets, and a verified sender for Oracle Cloud. All replicas must share the verification key and access signing key. Keep the two keys independent. Changing the access signing key invalidates outstanding access JWTs.

## Postman

Import both files into Postman and select the **Namo Budha Local** environment.

- [API collection](postman/NamoBudha.postman_collection.json)
- [Local environment](postman/NamoBudha-Local.postman_environment.json)

Run Liveness and Readiness, then Register email and Request verification email. Open [Mailpit](http://127.0.0.1:8025), copy the token from the email into the environment's verification_token current value, then run Verify email and create account. Run Login with verified email in the Auth / Login folder. Its tests save access_token, refresh_token, session_id and user_id in the local environment. Run the wrong-password and unknown-email requests to check the generic 401 error. After a successful login, run the Auth / Refresh rotation folder in order. The first request rotates the token; the replay request revokes the test session, and the final request checks that the replacement refresh token is rejected. Sign in again afterward. With a fresh login, run Auth / Protected session and logout in order to verify identity, missing and invalid credentials, logout, access denial, refresh denial, and idempotent logout retry. Run replay and other verification negative requests separately. Use a fresh email to repeat account creation. Keep local token and password values private.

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

Verified accounts are created only after email ownership is confirmed and the owner submits their password. Login issues a 15-minute access JWT and a 30-day refresh session. Refresh rotates the credential within the original 30-day session. Reusing a consumed token revokes that session. Protected routes verify the JWT and read active session state from PostgreSQL. Logout revokes the current device session, including refresh exchange and subsequent access-token use. These endpoints use the existing schema and keys. Apply migration 000004 if it is still pending.

## Tests and design

~~~sh
go test ./...
go test -race ./...
go vet ./...
~~~

For PostgreSQL integration tests, apply all four migrations to a dedicated test database, then run:

~~~sh
TEST_DATABASE_URL='postgres://USER:PASSWORD@127.0.0.1:5433/TEST_DB?sslmode=disable' go test -race -count=1 ./...
~~~

See [Auth API contracts and architecture](../docs/backend-auth.md) for the request and response schemas, queue lifecycle, capacity planning, and open work.
