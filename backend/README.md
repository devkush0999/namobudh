# Namo Budha Go backend

The first Auth endpoint is email registration. The service uses Go's HTTP server, PostgreSQL with pgx, a repository layer and Argon2id password hashing.

## Run locally

Use Go 1.27 and PostgreSQL 18 (or a compatible PostgreSQL version with gen_random_uuid).

~~~sh
docker compose up -d postgres
cp .env.example .env
set -a
. ./.env
set +a
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/000001_email_registration.up.sql
go run ./cmd/api
~~~

Apply the migration once to a new database. The API checks that the table exists on startup. The compose password is for local development. Use deployment-specific secrets and TLS in production.

~~~sh
curl -sS http://127.0.0.1:8082/health/ready
curl -sS http://127.0.0.1:8082/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"learner@example.org","password":"sample password for local tests"}'
go test ./...
~~~

Returns HTTP 202 and {"data":{"status":"registration_received","next_step":"verify_email"}} for valid new and duplicate requests. The email verification flow is the next integration step. A pending registration is not a login session. The email delivery service is not configured by this endpoint.

## Design and capacity

See [Auth registration](../docs/backend-auth.md). Run integration tests against a dedicated test database after applying the migration, using TEST_DATABASE_URL. Keep the local and production databases separate.
