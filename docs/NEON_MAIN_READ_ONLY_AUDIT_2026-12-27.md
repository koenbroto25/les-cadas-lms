# LES CADAS LMS — Neon Production Migration & RLS Audit

**Evidence date:** 2026-12-27  
**Target:** Neon project `LES-CADAS-LMS` (`orange-sea-38609437`), database `les_cadas_lms`, canonical branch `main` (`br-dawn-bird-bi6yp89z`).  
**Source:** GitHub `main`, latest verified SHA `59e39e7350ed4d37ead0da897b2f753dd75ad123`.  
**CI:** [#1013 PASS](https://github.com/koenbroto25/les-cadas-lms/actions/runs/52016028173), exact SHA above.

## 1. Migration execution

Migrations 009–014 were reviewed from repository `main` and applied to the canonical Neon `main` in one database transaction containing 155 SQL statements. The transaction completed successfully.

A manual pre-migration Neon snapshot was created before execution:

- Snapshot: `pre-migrations-009-014-2026-12-27`
- Snapshot ID: `snap-raspy-mouse-bizsbaiw`
- Source branch: canonical `main`
- Created: `2026-12-26T20:30:00Z`
- Snapshot LSN: `0/1D5C4D8`

Postflight ledger contains all 15 expected versions, from `001_initial_lms_schema` through `015_owner_audit_read_model`. Migration 015 was applied in a separate transaction on 2026-12-27 after the earlier 009–014 batch.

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
- Full catalog query found 26 SECURITY DEFINER functions; all 26 have fixed `search_path`; none grants EXECUTE to PUBLIC.
- `app_owner_audit_page(...)` is executable by `les_cadas_runtime` only; `les_cadas_app` and PUBLIC have no EXECUTE.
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
- A PowerShell `pg_dump` custom-format backup script with TOC and SHA-256 verification is committed at `scripts/backup-neon.ps1`, but it has not been executed because Production credentials are not available in this session.
- A post-migration snapshot attempt was rejected with `snapshots limit exceeded`; the existing pre-migration snapshot was preserved. No logical dump artifact or restore drill has been produced.

No Neon branch other than canonical `main` was created. No Vercel deployment, account bootstrap, or synthetic production data insertion was performed.

## 6. Remaining database acceptance

**Migration synchronization and RLS catalog baseline: COMPLETE.**

Still open:
1. Execute the committed logical backup script using operator-managed Production credentials and store the encrypted artifact outside Git.
2. Full restore drill remains blocked by the one-canonical-branch rule and lack of an approved restore target; obtain explicit operator approval for a safe recovery procedure.
3. RPO/RTO confirmation.
4. Real account/session acceptance for Admin, Tutor, Student, Guardian, Owner and Finance.
5. Application-level transaction, rollback, locking and concurrency tests using an explicitly approved safe test plan. No synthetic test records were written to Production.
6. Periodic review of privileged `les_cadas_app` credentials and assurance that only backend code uses the login role before switching to `les_cadas_runtime`.

## 7. H5P boundary

H5P active-content isolation remains fail-closed in source: `isH5PContentIsolationReady()` returns `false`. Migration 009 now provides durable per-student content state, but this does not make package execution safe. Preview, publication and Student delivery remain disabled until the player document and every executable package resource run on a dedicated isolated origin with strict origin/source/schema validation.

**Disposition:** migrations 001–015 are synchronized; all 32 public tables have RLS enabled; 26 SECURITY DEFINER functions have fixed search_path and no PUBLIC EXECUTE. Database/RLS catalog baseline is complete; backup/recovery, real-user transaction acceptance and H5P isolation remain release gates.
