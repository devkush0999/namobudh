# Namo Budha Go backend

The Auth module implements email registration, verification email delivery, and verified account creation using Go, PostgreSQL, pgx, and Argon2id hashing.

## Run locally

Use Go 1.27, PostgreSQL 18 and Docker Compose. Mailpit captures local email.

~~~sh
docker compose up -d
cp .env.example .env
# Generate a unique 32-byte key and put its output in AUTH_VERIFICATION_SECRET in .env.
openssl rand -base64 32
set -a
. ./.env
set +a
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000001_email_registration.up.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000002_email_verification.up.sql
go run ./cmd/api
~~~

Apply migrations in order, once each. For an existing database with migration 000001 applied, apply 000002 only. The API checks the users table on startup. The Compose database credentials and plaintext loopback SMTP are for local development. Configure a STARTTLS-capable SMTP server, deployment secrets, and a verified sender for Oracle Cloud. Use the same verification key on all backend replicas; rotating it invalidates outstanding tokens.

## Postman

Import both files into Postman and select the **Namo Budha Local** environment.

- [API collection](postman/NamoBudha.postman_collection.json)
- [Local environment](postman/NamoBudha-Local.postman_environment.json)

Run Liveness and Readiness, then Register email and Request verification email. Open [Mailpit](http://127.0.0.1:8025), copy the token from the email into the environment's verification_token current value, then run Verify email and create account. Run the replay and other negative requests to check the errors. Use a fresh email to repeat account creation. Keep local token and password values private.

## API endpoints

| Method | Path | Success |
| --- | --- | --- |
| GET | /health/live | 200 |
| GET | /health/ready | 200 |
| POST | /v1/auth/register | 202 |
| POST | /v1/auth/email-verification/request | 202 |
| POST | /v1/auth/verify-email | 201 |

Verified accounts are created only after email ownership is confirmed and the owner submits their password. Login and sessions are the next Auth work.

## Tests and design

~~~sh
go test ./...
go test -race ./...
go vet ./...
~~~

For PostgreSQL integration tests, apply both migrations to a dedicated test database, then run:

~~~sh
TEST_DATABASE_URL='postgres://USER:PASSWORD@127.0.0.1:5433/TEST_DB?sslmode=disable' go test -race -count=1 ./...
~~~

See [Auth API contracts and architecture](../docs/backend-auth.md) for the request and response schemas, queue lifecycle, capacity planning, and open work.
