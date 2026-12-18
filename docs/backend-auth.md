# Pillar 08 · Backend and Auth

## Status

19 December 2026. Go backend development started with email registration. The mobile application currently uses its existing frontend authentication flow. Integration will begin once account verification and session APIs are available. Oracle Cloud remains the planned backend hosting environment.

## Architecture

```mermaid
flowchart LR
  A[Expo app] --> B[Go HTTP handler]
  B --> C[Auth service]
  C --> D[Argon2id password hashing]
  C --> E[Registration repository]
  E --> F[(PostgreSQL)]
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

The `auth_registrations` table enforces unique canonical emails. Active pending records expire after 24 hours and duplicate submissions keep the original hash. Expired records can be replaced atomically, with a new identifier. Verification must establish email ownership and confirm a password chosen by the email owner before creating an account. The registration endpoint currently stages a pending record. Email delivery, verification and user sessions are upcoming APIs. Expired-record cleanup and abuse controls across replicas must be implemented before public launch.

## Capacity planning for 50,000 users

Treat 50,000 simultaneous users as a workload target. Measure active sessions, registration and login requests per second, read/write traffic, and peaks separately. Four simultaneous password hashes consume roughly 76 MiB of configured Argon2 memory per instance, plus runtime overhead. A bounded semaphore rejects extra work with 503 instead of accumulating an unlimited queue.

The initial pool permits 16 PostgreSQL connections per API instance. Tune this using Oracle VM resources and database capacity, accounting for the sum of pool sizes across replicas and reserving connections for operations. PostgreSQL enforces uniqueness during concurrent registration. The process-local limiter allows five requests per IP per minute and bounds its storage to 10,000 IPs. Production ingress must apply shared rate limiting with trusted client address handling, accounting for shared IPs. The application only reads the direct peer address at present.

For production delivery, add TLS termination, deployment-managed secrets, a least-privilege database role, migration automation, and readiness checks at ingress. Measure p50/p95/p99 latency, response errors, goroutine count, CPU, RSS and DB pool wait time under realistic load. Run load and soak tests on the intended instance shape before claiming the 50,000-user capacity.

## Verification and next steps

Local verification on 19 December 2026 passed unit tests, `go vet`, dependency verification, race detection and PostgreSQL integration tests. The running HTTP API returned 202 for two registrations of the same address, and PostgreSQL retained one record with an Argon2id hash. Load testing and deployment are pending.

- Run `go test ./...` and `go vet ./...` from `backend/`.
- Run `go test -race ./...` to verify shared state and concurrent operations.
- Apply the migration to a dedicated test database and provide `TEST_DATABASE_URL` to test real PostgreSQL concurrent registration and expiry.
- Continue with email verification, email/password login, access and refresh sessions, logout, password recovery, mobile OTP and Google/Apple authentication in the order selected by the product owner.

[Backend setup](../backend/README.md)
