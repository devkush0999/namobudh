#!/bin/sh
set -eu
: "${1:?Pass a backup path}"
db="nb_drill_$(date -u +%Y%m%d%H%M%S)_$$"
createdb "$db"
printf 'New drill database %s\n' "$db"
pg_restore --single-transaction --exit-on-error --no-owner --no-privileges --dbname="$db" "$1"
psql -X -v ON_ERROR_STOP=1 -d "$db" -c "SELECT (SELECT count(*) FROM auth_users) accounts,(SELECT count(*) FROM events) events,(SELECT count(*) FROM admin_audit) decisions;"
