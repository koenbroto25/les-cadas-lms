# LES CADAS LMS — Route Authorization & RLS Audit

**Evidence date:** 2026-12-27. Target: Neon Production `LES-CADAS-LMS / les_cadas_lms / main`. GitHub source `main`; CI #939 PASS on `0469844257af2ee521c8603c270ec3c4b91422d3`.

## 1. API route authorization matrix

| Route family | Authentication | Allowed role | Workspace constraint | Result |
|---|---|---|---|---|
| `/api/health`, `/api/ready` | Public | Public | Health/readiness only | Public surface |
| `/api/auth/login` | Public credentials | All active roles | Account lookup | Rate-limited |
| `/api/auth/me`, `/api/auth/password/change` | Session | Any authenticated role | Self account only | Password function identity-bound |
| `/api/auth/logout` | Session cookie if present | Any | Own token hash | Session deletion through narrow function |
| `/api/admin/*` | Required | Admin only | Admin workspace | Router-level role guards |
| `/api/teacher/*` | Required | Teacher only | Assigned class via `class_teachers` | Router-level role guards and scoped SQL |
| `/api/teacher/materials/:id/h5p-package` | Required | Teacher only | Assigned class material | Upload authorization scoped; content delivery remains fail-closed |
| `/api/student/*` | Required | Student only | Active enrollment, active class, published material | Scoped in SQL |
| `/api/student/materials/:id/xapi` | Required | Student only | Exact published material and active enrollment | Server normalizes actor; browser contract covered in CI |

Guardian routes remain consent/link scoped. Owner governance is a separate role, not an Admin alias. Finance operations use narrow security-definer transition functions; do not infer permissions from the presence of a table alone.

## 2. Live Production RLS inventory

- 32 public base tables; RLS enabled on **32/32**.
- 15 tables also use FORCE ROW LEVEL SECURITY.
- 78 policies exist in `pg_policies`.
- No table with zero policies has direct runtime table or column privileges.
- Runtime role `les_cadas_runtime`: BYPASSRLS=false, CREATEROLE=false, CREATEDB=false.
- Login role `les_cadas_app`: BYPASSRLS=true and elevated create privileges. Backend source switches request-scoped SQL to `SET LOCAL ROLE les_cadas_runtime`.
- `app_users.password_hash` and `parent_student_links.invitation_token_hash` are not readable by the runtime role.
- `app_sessions`, `auth_password_resets`, and `schema_migrations` have RLS enabled but no direct runtime privileges.

## 3. Migration and role status

The live ledger now contains **001–014**, matching repository migration source. The live role constraint permits:

```sql
CHECK (role IN ('owner', 'admin', 'teacher', 'student', 'guardian'))
```

Migration 009 created durable H5P per-student state. Migration 010 created Guardian invitation/link schema and read-only linked-student policies. Migration 011 enabled the distinct Owner role and governance function. Migrations 012–014 created Finance tables, transaction functions and Owner payment rejection.

## 4. Security-definer function inventory

15 relevant Guardian/Owner/Finance/bootstrap functions were verified:
- All are SECURITY DEFINER.
- All pin `search_path=pg_catalog, public`.
- PUBLIC has no EXECUTE privilege.
- `les_cadas_runtime` has EXECUTE only through explicit grants.
- Functions use role/identity checks in their definitions; real authenticated-session acceptance remains outstanding.

## 5. Live read-only negative checks

With runtime role and a reserved non-existent identity:
- Student context could not see app users, H5P state, invoices or Finance notifications.
- Guardian context could not see linked relationships or student accounts.
- Admin context could not see Owner accounts.

No synthetic rows or test accounts were inserted. These checks do not prove behavior for populated real relationships, real sessions, concurrency or all API routes.

## 6. Evidence classification

- Migrations 001–014: **applied and ledger-verified**.
- RLS catalog: **32/32 enabled; 78 policies**.
- Runtime role and sensitive column grants: **catalog-verified**.
- Security-definer functions: **15 fixed-search-path functions; no PUBLIC EXECUTE**.
- RLS negative-path checks: **read-only checks passed for reserved non-existent identity**.
- Live real-user journeys, concurrency/rollback/locking: **not yet verified**.
- Backup/PITR/restore/RPO/RTO: **partially verified**; pre-migration snapshot exists, but no logical dump, scheduled snapshots or restore drill.
- H5P isolated-origin acceptance: **not complete; delivery remains fail-closed**.

**Disposition: database migration and RLS catalog baseline COMPLETE; overall release NOT PRODUCTION-READY.**
