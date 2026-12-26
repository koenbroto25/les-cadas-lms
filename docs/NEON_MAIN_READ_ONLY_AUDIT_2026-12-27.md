# LES CADAS LMS — Neon Production Migration & RLS Audit

**Evidence date:** 2026-12-27  
**Target:** Neon project `LES-CADAS-LMS` (`orange-sea-38609437`), database `les_cadas_lms`, canonical branch `main` (`br-dawn-bird-bi6yp89z`).  
**Source:** GitHub `main`, pre-documentation source SHA `0469844257af2ee521c8603c270ec3c4b91422d3`.  
**CI:** [#939 PASS](https://github.com/koenbroto25/les-cadas-lms/actions/runs/52004060107), exact SHA above.

## 1. Migration execution

Migrations 009–014 were reviewed from repository `main` and applied to the canonical Neon `main` in one database transaction containing 155 SQL statements. The transaction completed successfully.

A manual pre-migration Neon snapshot was created before execution:

- Snapshot: `pre-migrations-009-014-2026-12-27`
- Snapshot ID: `snap-raspy-mouse-bizsbaiw`
- Source branch: canonical `main`
- Created: `2026-12-26T20:30:00Z`
- Snapshot LSN: `0/1D5C4D8`

Postflight ledger contains all 14 expected versions, from `001_initial_lms_schema` through `014_finance_payment_rejection`. Migrations 009–014 have matching descriptions and applied timestamps.

## 2. Live schema inventory

- Public base tables: **32**
- RLS enabled: **32 / 32**
- RLS disabled: **0**
- FORCE ROW LEVEL SECURITY: **15 tables**
- Public RLS policies: **78**
- Finance-related base tables: **13**
- Role constraint: `owner`, `admin`, `teacher`, `student`, `guardian`

`schema_migrations`, `app_sessions`, and `auth_password_resets` have RLS enabled and no direct runtime grants. They intentionally have no row policies; no runtime direct table or column privileges were found for those tables. The runtime role has no direct privileges on `finance_notification_outbox`; its narrow operations are performed through security-definer functions.

## 3. Runtime role, column grants and function safety

- `les_cadas_runtime`: `BYPASSRLS=false`, `CREATEROLE=false`, `CREATEDB=false`.
- `les_cadas_app`: `BYPASSRLS=true`, `CREATEROLE=true`, `CREATEDB=true`; backend source confirms request-scoped queries switch to `SET LOCAL ROLE les_cadas_runtime`.
- Runtime cannot SELECT `app_users.password_hash`.
- Runtime cannot SELECT `parent_student_links.invitation_token_hash`; approved relationship status columns are available through column grants.
- 15 Guardian/Owner/Finance/bootstrap security-definer functions were inventoried. All 15 have fixed `search_path=pg_catalog, public`; none grants EXECUTE to PUBLIC; all are executable by `les_cadas_runtime`.
- No table with zero row policies was found to have direct runtime table or column privileges.

The login role's BYPASSRLS and elevated role/database creation attributes are an important trust boundary. They are acceptable only while application requests reliably switch to the non-BYPASSRLS runtime role; never expose the privileged login connection to browser code or untrusted users.

## 4. Read-only negative-path checks

Using the `les_cadas_runtime` role and transaction-local identity settings with a reserved non-existent UUID (no fixture rows were inserted), read checks returned zero visible rows for:

- Student context: app users, H5P user state, payment invoices, finance notifications.
- Guardian context: guardian links and linked student accounts.
- Admin context: Owner accounts.

These checks demonstrate expected deny behavior for a non-existent identity. They do not replace tests with real linked accounts, real Owner/Guardian sessions, transaction rollback, concurrent requests or application-level UAT.

## 5. Backup and branch controls

- The pre-migration manual snapshot exists and is listed by Neon.
- Automatic snapshot schedule is empty. Enabling a schedule returned that backup schedule creation is not enabled for this project.
- Neon branch protection is not available on the current plan; attempting to protect `main` returned the provider's plan limitation.
- Project history-retention metadata is six hours; this is not proof of PITR entitlement or a restore drill.
- No logical `pg_dump` artifact or restore drill was produced in this session. The manual snapshot is a pre-change recovery point, but a complete recovery certification is still open.

No Neon branch other than canonical `main` was created. No Vercel deployment, account bootstrap, or synthetic production data insertion was performed.

## 6. Remaining database acceptance

**Migration synchronization and RLS catalog baseline: COMPLETE.**

Still open:
1. Provider-supported logical backup/export and a verified restore procedure that does not violate the one-canonical-branch rule.
2. RPO/RTO confirmation and recovery drill.
3. Real account/session acceptance for Admin, Tutor, Student, Guardian, Owner and Finance.
4. Application-level transaction, rollback, locking and concurrency tests using an explicitly approved safe test plan. No synthetic test records were written to Production.
5. Periodic review of privileged `les_cadas_app` credentials and assurance that only backend code uses the login role before switching to `les_cadas_runtime`.

## 7. H5P boundary

H5P active-content isolation remains fail-closed in source: `isH5PContentIsolationReady()` returns `false`. Migration 009 now provides durable per-student content state, but this does not make package execution safe. Preview, publication and Student delivery remain disabled until the player document and every executable package resource run on a dedicated isolated origin with strict origin/source/schema validation.

**Disposition:** migrations 001–014 are synchronized and all 32 public tables have RLS enabled. Database/RLS catalog baseline is complete; backup/recovery, real-user transaction acceptance and H5P isolation remain release gates.
