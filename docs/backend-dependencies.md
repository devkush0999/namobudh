# Backend dependency security and reproducible builds

Updated 20 December 2026.

## Approved direct dependencies

| Module | Pinned version | Purpose |
| --- | --- | --- |
| Go toolchain | 1.27.5 minimum | Compiler, standard library, HTTP, TLS, crypto and SMTP |
| github.com/jackc/pgx/v5 | v5.13.0 | PostgreSQL protocol driver and bounded connection pool |
| github.com/golang-jwt/jwt/v5 | v5.3.1 | JWT signing and claim validation |
| golang.org/x/crypto | v0.62.0 | Argon2id password hashing |

Go's standard library provides generic database interfaces. A PostgreSQL driver is still needed. Keep the driver isolated in repositories and the API composition root. Service-level interfaces keep Auth business logic independent of pgx.

## Reproducibility and source availability

The repository provides go.mod, go.sum, and the generated backend/vendor directory, including third-party license notices and the module manifest. The Go toolchain validates module downloads with recorded checksums and the public checksum database. Vendoring retains the selected package source in the repository so routine builds can run without fetching packages from their original repositories. Install a patched compatible Go toolchain locally before offline builds. See the [Go Modules Reference](https://go.dev/ref/mod).

From backend/, with the toolchain installed:

~~~sh
GOTOOLCHAIN=local GOPROXY=off go build -mod=vendor ./cmd/api
GOTOOLCHAIN=local GOPROXY=off go test -mod=vendor ./...
~~~

The 20 December check built the API with Go 1.27.5, the complete vendor tree, GOPROXY=off and an empty module cache. This demonstrates that the backend packages are independent of module-host availability at normal build time.

## Dependency updates

Prefer the standard library for capabilities it supports. A new module or version should have a concrete use, upstream ownership and maintenance review, license review, pinned version, source diff review and known vulnerability checks. Avoid bulk automatic dependency upgrades without review. Keep generated vendor sources unchanged except through controlled dependency updates.

For an approved version change, use the official Go distribution and trusted module proxy with the checksum database enabled:

~~~sh
go get path/to/module@approved-version
go mod tidy
go mod verify
go mod vendor
go test -mod=vendor ./...
go test -mod=vendor -race ./...
go vet -mod=vendor ./...
go run golang.org/x/vuln/cmd/govulncheck@v1.8.0 ./...
~~~

Review go.mod, go.sum and vendor changes together. Regenerating the vendor tree from verified module downloads and checking the Git diff can detect unexpected vendor edits. Module checksums establish integrity against known version content. They do not certify that a publisher or its source code is trustworthy. Vulnerability scanning detects known advisories and does not detect every malicious or unknown code change.

## Audit record

- Initial scan with Go 1.27.1 reported ten reachable standard-library vulnerabilities.
- Updated the repository minimum Go version to 1.27.5, the patched release recommended by the [Go project](https://go.dev/blog/go-256ecc-pqc).
- Updated x/crypto from v0.54.0 to v0.62.0 and its required transitive modules after the first patched-toolchain scan reported four additional module-level advisories that were not reached by the application. Existing Argon2id hashes retain their format.
- Final govulncheck v1.8.0 scans on Go 1.27.5 reported no known vulnerabilities for macOS ARM64 and Linux ARM64 (Oracle Cloud target candidate). go mod verify succeeded. The vendor snapshot is approximately 5.1 MiB.
- Mobile OTP implementation added no third-party dependency. Repeated govulncheck on 20 December 2026 for macOS ARM64 and Linux ARM64 with the SMS HTTP adapter; no known vulnerabilities found.
- Google/Apple token validation and MSG91 Flow SMS use existing golang-jwt and Go standard-library crypto/HTTP packages. No new application modules added. Repeated govulncheck on 20 December 2026 for macOS ARM64 and Linux ARM64; no known vulnerabilities reported.
- Account linking and profile APIs use the existing pgx and Go standard library. No module changes. Govulncheck repeated on macOS ARM64 and Linux ARM64 on 20 December 2026; no known vulnerabilities reported.
- Repeat the scan when dependencies or Go versions change and regularly before releasing to Oracle Cloud. Track findings in this document.

The vulnerability scan tool is not an application dependency. See the [Go vulnerability database](https://vuln.go.dev/) for current advisory data.
