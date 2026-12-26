# LES CADAS LMS — Route Authorization & RLS Audit

> **Current evidence snapshot: 2026-12-27.** This document combines repository route/source review with a read-only catalog inspection of Neon Production. No database write, migration, account provisioning, credential retrieval, or restore operation was performed. See [Neon main read-only audit](NEON_MAIN_READ_ONLY_AUDIT_2026-12-27.md) for exact migration ledger and database facts.

Targets: GitHub `main`; Neon project `LES-CADAS-LMS`, database `les_cadas_lms`, branch `main`.

## 1. API route authorization matrix

| Route family | Authentication | Allowed role | Workspace constraint | Result |
|---|---|---|---|---|
| `/api/health`, `/api/ready` | Public | Public | Health/readiness only | Public surface |
| `/api/auth/login` | Public credentials | All active roles | Account lookup | Rate-limited |
| `/api/auth/me`, `/api/auth/password/change` | Session | Any authenticated role | Self account only | Password function identity-bound |
| `/api/auth/logout` | Session cookie if present | Any | Own token hash | Session deletion through narrow function |
| `/api/admin/*` user/class/catalog management | Required | Admin only | Admin workspace | Router-level role guards |
| `/api/teacher/*` | Required | Teacher only | Assigned class via `class_teachers` | Router-level role guards and scoped SQL |
| `/api/teacher/materials/:id/h5p-package` | Required | Teacher only | Assigned class material | Upload authorization scoped; content delivery remains fail-closed |
| `/api/student/*` learning/progress/assets | Required | Student only | Active enrollment, active class, published material | Scoped in SQL |
| `/api/student/materials/:id/xapi` | Required | Student only | Exact published material and active enrollment | Server normalizes actor; event identity and transaction controls are tested with mocks |

Admin H5P upload is not exposed by the current route; upload remains Teacher-only. Do not infer route permissions from SQL policy definitions alone.

## 2. Live Production catalog snapshot (read-only, 2026-12-27)

- 17 public base tables were listed.
- RLS is enabled on 16 tables. `schema_migrations` is the only public base table observed with RLS disabled.
- 31 policies were returned by `pg_policies`.
- Runtime role `les_cadas_runtime` has `BYPASSRLS=false`, `CREATEROLE=false`, and `CREATEDB=false`.
- Login role `les_cadas_app` has `BYPASSRLS=true` and is a member of `les_cadas_runtime`. Backend source confirms each request transaction switches to `SET LOCAL ROLE les_cadas_runtime` before executing request-scoped queries.
- Direct runtime SELECT/INSERT/UPDATE/DELETE privileges on `app_sessions` and `schema_migrations` were confirmed absent.
- This is catalog evidence only. It does not prove every route, function, transaction or role combination is safe.

## 3. Migration and role drift

The live migration ledger contains 001–008. Repository `main` contains 001–014. Migrations 009–014 are not applied.

Observed live role constraint:

```sql
CHECK (role IN ('admin', 'teacher', 'student'))
```

Consequences:
- Guardian and Owner roles are not enabled in Production.
- Guardian relationship/invitation schema from migration 010 is absent.
- Owner role/governance functions from migration 011 are absent.
- Finance schema and workflow functions from migrations 012–014 are absent.
- Durable H5P per-student `contentUserData` storage from migration 009 is absent.

Do not mark these features Production-enabled. Migration application requires explicit approval for the exact set and target, after SQL/dependency/recovery review.

## 4. H5P security boundary

H5P packages contain executable HTML/JavaScript. The current implementation deliberately keeps `isH5PContentIsolationReady()` false. Same-origin iframe tests, mocked player tests, or serving only package assets from a different URL do not prove isolation. The player document and every executable package resource must execute on a dedicated content origin, with no LMS session cookies and strict CSP/message validation. Preview, publication and Student delivery remain fail-closed.

## 5. Evidence classification

- Route/source review and DB-free automated tests: **implemented / CI verified** at the exact SHA noted by the relevant CI run.
- Production table, policy, role and grant inventory: **verified read-only** on 2026-12-27.
- Migrations 009–014: **not applied**.
- Guardian, Owner and Finance live role behavior: **not available / not verified** until migrations and approved live acceptance are complete.
- Full PostgreSQL transaction, locking, concurrency and cross-role negative tests: **not verified**.
- Human UAT, screen-reader/device review, genuine Lumi interoperability, H5P isolated-origin acceptance, backup/PITR/restore: **not verified**.

**Disposition: NOT PRODUCTION-READY.**