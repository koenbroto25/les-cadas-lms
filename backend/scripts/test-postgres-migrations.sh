#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL must point to an empty disposable PostgreSQL database}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

for migration in "$ROOT"/database/migrations/00{1,2,3,4,5,6,7,8,9}_*.sql "$ROOT"/database/migrations/010_*.sql; do
  echo "Applying $(basename "$migration") to disposable PostgreSQL"
  psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f "$migration"
done

psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f "$ROOT/backend/scripts/guardian-postgres.integration.sql"
