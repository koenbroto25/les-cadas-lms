#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL must point to an empty disposable PostgreSQL database}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

for migration in "$ROOT"/database/migrations/00{1,2,3,4,5,6,7,8,9}_*.sql "$ROOT"/database/migrations/010_*.sql; do
  echo "Applying $(basename "$migration") to disposable PostgreSQL"
  psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f "$migration"
done

psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f "$ROOT/backend/scripts/guardian-postgres.integration.sql"

# Two concurrent Admin invitation requests for the same Guardian/Student pair.
# The unique pair constraint must allow exactly one pending invitation to win.
race_sql="BEGIN; SET LOCAL ROLE les_cadas_runtime; SELECT set_config('app.user_id','10000000-0000-4000-8000-000000000001',true); SELECT set_config('app.user_role','admin',true); SELECT * FROM public.create_guardian_invitation('20000000-0000-4000-8000-000000000002','40000000-0000-4000-8000-000000000004',repeat('b',64),now()+interval '1 day'); COMMIT;"
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -c "$race_sql" > /tmp/guardian-race-a.log &
race_a=$!
race_sql_b="${race_sql/$(printf 'b')/$(printf 'c')}"
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -c "$race_sql_b" > /tmp/guardian-race-b.log &
race_b=$!
wait "$race_a"
wait "$race_b"
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -c "DO \\$\\$ BEGIN IF (SELECT count(*) FROM public.parent_student_links WHERE guardian_id='20000000-0000-4000-8000-000000000002' AND student_id='40000000-0000-4000-8000-000000000004' AND status='pending') <> 1 THEN RAISE EXCEPTION 'concurrent invitations created zero or multiple active pending rows'; END IF; END \\$\\$;"
echo "Concurrent invitation uniqueness check passed."
