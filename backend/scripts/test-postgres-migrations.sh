#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL must point to an empty disposable PostgreSQL database}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

for migration in "$ROOT"/database/migrations/00{1,2,3,4,5,6,7,8,9}_*.sql "$ROOT"/database/migrations/010_*.sql; do
  echo "Applying $(basename "$migration") to disposable PostgreSQL"
  psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f "$migration"
  if [[ "$(basename "$migration")" == 001_* ]]; then
    # Mirror the existing database bootstrap grants; later migrations narrow
    # sensitive tables/columns (notably app_users and parent_student_links).
    psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -c \
      "GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO les_cadas_runtime; GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO les_cadas_runtime;"
  fi
done

psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f "$ROOT/backend/scripts/guardian-postgres.integration.sql"

# Two concurrent Admin invitation requests for the same Guardian/Student pair.
# The unique pair constraint must allow exactly one pending invitation to win.
race_sql_a="BEGIN; SET LOCAL ROLE les_cadas_runtime; SELECT set_config('app.user_id','10000000-0000-4000-8000-000000000001',true); SELECT set_config('app.user_role','admin',true); SELECT * FROM public.create_guardian_invitation('20000000-0000-4000-8000-000000000002','40000000-0000-4000-8000-000000000004',repeat('b',64),now()+interval '1 day'); COMMIT;"
race_sql_b="BEGIN; SET LOCAL ROLE les_cadas_runtime; SELECT set_config('app.user_id','10000000-0000-4000-8000-000000000001',true); SELECT set_config('app.user_role','admin',true); SELECT * FROM public.create_guardian_invitation('20000000-0000-4000-8000-000000000002','40000000-0000-4000-8000-000000000004',repeat('c',64),now()+interval '1 day'); COMMIT;"
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -c "$race_sql_a" > /tmp/guardian-race-a.log &
race_a=$!
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -c "$race_sql_b" > /tmp/guardian-race-b.log &
race_b=$!
wait "$race_a"
wait "$race_b"
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -c "SELECT 1 / CASE WHEN count(*) = 1 THEN 1 ELSE 0 END FROM public.parent_student_links WHERE guardian_id='20000000-0000-4000-8000-000000000002' AND student_id='40000000-0000-4000-8000-000000000004' AND status='pending';"
echo "Concurrent invitation uniqueness check passed."
