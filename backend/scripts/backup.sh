#!/bin/sh
set -eu
umask 077
: "${PGDATABASE:?Select the source PostgreSQL database}"
: "${BACKUP_DIR:?Set a private backup directory outside the repository}"
mkdir -p "$BACKUP_DIR"
file=$(mktemp "$BACKUP_DIR/namobudha-$(date -u +%Y%m%dT%H%M%SZ)-XXXXXX")
pg_dump --format=custom --no-owner --file="$file"
pg_restore --list "$file" >/dev/null
mv "$file" "$file.dump"
printf '%s\n' "$file.dump"
