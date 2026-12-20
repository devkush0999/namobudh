#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
: "${TEST_DATABASE_URL:?Set TEST_DATABASE_URL to a dedicated migrated test database}"
go vet -mod=vendor ./...
go test -race -mod=vendor -count=1 ./...
go test -race -mod=vendor -count=10 ./internal/httpapi -run 'TestConcurrentCommands|TestEventSeat|TestScopedReview'
node scripts/verify-postman.mjs
