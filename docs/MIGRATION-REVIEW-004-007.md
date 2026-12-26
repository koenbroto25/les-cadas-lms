# LES CADAS LMS — Migration Review & Production Approval Package

> **Current operating boundary — 2026-12-26.** See [Master Roadmap Section 13.60](ROADMAP.md) for authoritative status. Work remains on GitHub `main` only. Neon Production is read-only; H5P isolation is design-only; deployment, hosting/DNS provisioning, and paid trials are not approved. No schema/data/grant/RLS mutation, migration, credential read, or account provisioning is authorized. Current H5P content delivery/publication remains fail-closed pending isolated content-origin implementation. Historical technical evidence in this document does not grant current operational permission or certify live Production behavior.


Date: 2026-12-24  
Canonical target: Neon project `orange-sea-38609437`, database `les_cadas_lms`, default Production branch `main` (`br-dawn-bird-bi6yp89z`).  
Review mode: source and catalog review only. No Production writes were performed.

## 1. Current Production preflight evidence

Read-only checks returned:
- Exactly one Neon branch: default `main`.
- `schema_migrations`: versions 001, 002, 003 only.
- `h5p_package_versions`: absent.
- `h5p_packages`: 0 rows.
- `learning_materials`: 0 rows.
- `app_sessions`: RLS disabled; runtime CRUD privileges present.
- `schema_migrations`: RLS disabled; runtime CRUD privileges present.
- `h5p_packages_select`: broad SELECT based only on existence of a learning material.
- Existing business tables otherwise have RLS enabled; current policies constrain their permitted operations.

## 2. Migration 004 — self-service password change

**Purpose:** identity-bound password change, audit record, revoke other sessions.

**Current reviewed SQL behavior:**
- SECURITY DEFINER function with fixed `search_path = pg_catalog, public`.
- Requires transaction-local `app_current_user_id()` to equal the target user.
- Validates the scrypt hash format.
- Requires the current, unexpired session hash to belong to the same user.
- Updates only an active user.
- Revokes every other session while preserving the current authenticated session.
- Inserts `user.password_changed` audit event.
- Revokes PUBLIC function execution; grants execution only to `les_cadas_runtime`.
- Adds migration registry version `004_self_service_password_change`.

**Risks / controls:** function owner must be the authorized schema owner; current session hash is passed by the authenticated server only. Apply in one transaction. If function creation/grant fails, rollback the entire migration. Do not manually execute the function with user-provided SQL.

**Rollback:** no automatic destructive rollback. If not yet used, a controlled forward correction is preferred; dropping the function would disable password change and requires a separate owner-approved rollback.

## 3. Migration 005 — H5P package version history and RLS

**Purpose:** create `h5p_package_versions`, uniqueness/index constraints, runtime grants, and update policy for current H5P package metadata.

**Security correction included in reviewed source:**
- Replaces legacy broad `h5p_packages_select` policy.
- Admin can read all packages.
- Teacher can read packages only for assigned classes.
- Student can read only published packages in active enrolled classes.
- `h5p_package_versions_select` follows the same visibility rules.
- Insert policy permits Admin or the assigned uploading Teacher.
- Update policy permits Admin or assigned Teacher.
- Runtime SELECT/INSERT on version table and UPDATE on package table; PUBLIC access revoked.

**Risks / controls:** `DROP POLICY IF EXISTS` followed by policy recreation must run atomically. Upload route currently references this table; it must not be enabled in Production before this migration is applied. The current filesystem storage is not durable, so the application now fails closed for Production package storage until the Neon-backed adapter is implemented.

**Rollback:** dropping version history would lose audit/history data. Do not drop it as a routine rollback. Prefer forward-fix policies/functions. Any destructive rollback requires explicit approval and backup/recovery plan.

## 4. Additional dependent security/storage migrations

The audit identified two additional required migrations:

- **006 — Neon durable H5P storage:** adds `h5p_package_blobs` and `h5p_package_assets` using BYTEA in the same canonical Neon database; RLS is enabled and runtime has SELECT/INSERT only. Foreign keys from metadata storage keys are initially NOT VALID to preserve existing filesystem-backed references while enforcing future writes. See `docs/ADR-006-H5P-NEON-STORAGE.md`.
- **007 — session table isolation:** enables RLS on `app_sessions`, revokes runtime direct CRUD on `app_sessions` and `schema_migrations`, and supplies narrow SECURITY DEFINER session functions. Application auth/admin code now calls those functions.

Neither 006 nor 007 has been applied. Migration 006 requires the DB-backed package adapter before upload is enabled. Migration 007 requires auth/admin code deployed together with its schema functions.

## 5. Ordered release sequence

1. Confirm exact GitHub `main` SHA and green GitHub Actions CI.
2. Apply 004 and 005 atomically only after explicit approval; verify function signature, RLS, policies, grants and migration registry.
3. Apply 007 with the auth/admin code that calls its SECURITY DEFINER functions; verify direct runtime privileges are false and session login/logout/password-change still works through approved non-mutating test accounts.
4. Implement and test Neon-backed H5P archive/assets adapter. Keep Production upload fail-closed until adapter and migration 006 are ready.
5. Apply 006 only after 005 and adapter code are ready; verify byte counts, checksums, RLS and storage-key constraints.
6. Verify the real Lumi export package supplied by the owner; no generated fixture can substitute for this evidence.

## 6. Postflight SQL (read-only)

```sql
SELECT version, applied_at FROM schema_migrations ORDER BY version;

SELECT to_regclass('public.h5p_package_versions') AS h5p_package_versions,
       to_regclass('public.h5p_package_blobs') AS h5p_package_blobs,
       to_regclass('public.h5p_package_assets') AS h5p_package_assets;

SELECT c.relname, c.relrowsecurity,
       has_table_privilege('les_cadas_runtime', c.oid, 'SELECT') AS can_select,
       has_table_privilege('les_cadas_runtime', c.oid, 'INSERT') AS can_insert,
       has_table_privilege('les_cadas_runtime', c.oid, 'UPDATE') AS can_update,
       has_table_privilege('les_cadas_runtime', c.oid, 'DELETE') AS can_delete
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relname IN
 ('app_sessions','schema_migrations','h5p_package_versions','h5p_package_blobs','h5p_package_assets')
ORDER BY c.relname;

SELECT tablename, policyname, cmd, qual, with_check
FROM pg_policies WHERE schemaname='public'
  AND tablename IN ('h5p_packages','h5p_package_versions','h5p_package_blobs','h5p_package_assets')
ORDER BY tablename, policyname;
```

## 7. Approval status

No migration has been applied. This package is a technical review, not an approval. Applying 004/005/006/007 requires explicit user authorization for the named migration set on the exact Neon Production target above.


## 8. Migration 009 and 010 — supplemental source review (2026-12-25)

### Migration 009 — H5P learner state

- Creates a separate state table keyed by student, material, data type, and sub-content ID; state payload is bounded to 48 KiB.
- RLS is enabled and forced. Both USING and WITH CHECK require the current Student identity, role `student`, an H5P material that is published, and an active enrollment in its class.
- Runtime receives CRUD on this state table, while PUBLIC receives no privileges.
- Source-level review did not identify an obvious cross-student path. Live RLS behavior, size/encoding behavior, retention, and deletion semantics still require approved PostgreSQL tests.

### Migration 010 — Guardian relationships

- Adds the Guardian role, consent-audited Guardian/Student links, hashed one-time invitation tokens, seven-day expiry enforcement, and read-only linked-student visibility.
- Runtime SELECT on `parent_student_links` is column-limited and excludes invitation hash, expiry, inviter, and consent-verification metadata.
- The SECURITY DEFINER accept/revoke functions update rows while the table uses FORCE RLS. To support their execution when the function owner is subject to RLS, a Guardian-scoped UPDATE policy was added. It allows only the authenticated Guardian's own link and only terminal lifecycle transitions (`active` or `revoked`) with invitation fields cleared. Runtime direct UPDATE remains revoked; function execution remains the mutation API.
- Static contract tests now assert this policy. They do not prove the actual function owner or effective privileges in PostgreSQL.

### Required pre-application gates

1. Verify SECURITY DEFINER owner and effective privileges under FORCE RLS for all four lifecycle functions.
2. Verify column-level grants on `app_users`; row-level Guardian scope alone is insufficient to prove safe column exposure.
3. Execute transaction rollback and concurrent invitation/reissue tests on an explicitly approved database context.
4. Confirm migration transaction atomicity and tested rollback/recovery plan.
5. Keep 009 and 010 unapplied until all gates and explicit operator approval are satisfied.

**No Production query, grant, schema, RLS, migration, or data operation was performed for this supplemental review.**


## 9. CI evidence for Guardian lifecycle policy — 2026-12-25

- CI #575 / run 51797198761 passed on SHA `7941d322fd536a3c67ec30d057aac15356b02214`.
- Backend static migration contract confirms the Guardian UPDATE policy is limited to own-link transitions and invitation fields are cleared; runtime direct relationship UPDATE remains revoked.
- This is not a live PostgreSQL/RLS execution test. The required Production pre-application gates in Section 8 remain open.


## 10. Migration 010 syntax correction — 2026-12-25

A follow-up source audit found an orphaned fragment (`rdian'` and a closing `);`) after the `parent_student_links_guardian_read` policy. This was invalid standalone SQL and would prevent migration 010 from executing. The fragment was removed without changing policy logic.

- Corrected migration commit: `cb27c52620ff78c2f65ac0dd648a192daab71940`.
- **CI #590 / run 51802617273 — PASS** on that exact SHA. Backend contract tests, frontend tests, H5P mocked browser tests, typechecks and production build passed.
- A new regression assertion rejects the orphan fragment; it is included in CI #591 on SHA `aba6b2c1504033eea5c0459ae8228ad2a4db83d0`, pending at the time of this update.
- This is still static-source validation. No PostgreSQL parser/execution or live FORCE RLS test was run. Migration 010 remains unapplied and the pre-application gates in Section 8 remain open.


## Current approval status — 2026-12-26

This migration review remains a static/historical artifact. No migration in this set is authorized for application by the current approval. Neon Production access is read-only; do not execute DDL, DML, grants, RLS changes, or migration commands. Any future migration requires separate explicit approval for the exact migration IDs and operation.
