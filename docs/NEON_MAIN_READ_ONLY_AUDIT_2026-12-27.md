# Neon Production main — Read-only Audit (2026-12-27)

**Scope:** read-only catalog, role, grant, policy, and migration-ledger inspection. No SQL writes, migration execution, credential retrieval, account provisioning, branch creation, or restore operation was performed.

## Target identity

- Neon project: `LES-CADAS-LMS`
- Project ID: `orange-sea-38609437`
- Database: `les_cadas_lms`
- Only branch returned by Neon: `main` (`br-dawn-bird-bi6yp89z`), default and primary.
- PostgreSQL: 17.12
- GitHub source inspected: `main` at `bf75113753acf5f9cf801bf753e5d217d86c69f0`
- Current CI: [#936 PASS](https://github.com/koenbroto25/les-cadas-lms/actions/runs/52003002031), exact SHA above.

## Migration ledger and schema drift

The live `public.schema_migrations` ledger contains exactly eight entries:

1. `001_initial_lms_schema`
2. `002_auth_sessions_rls`
3. `003_auth_session_lookup`
4. `004_self_service_password_change`
5. `005_h5p_package_versions`
6. `006_h5p_neon_durable_storage`
7. `007_auth_session_table_isolation`
8. `008_admin_online_bootstrap_and_password_recovery`

Repository `main` contains migrations 001–014. Migrations **009–014 are not recorded as applied**. The following expected objects are absent from the live schema:

- `h5p_content_user_data` (009)
- `parent_student_links` (010)
- Finance tables, including `payment_invoices` and `payment_transactions` (012)
- Owner role migration effects (011)

The live `app_users_role_check` currently permits only `admin`, `teacher`, and `student`. Guardian and Owner roles are therefore not enabled in this database. Do not treat Guardian, Owner, or Finance source features as live Production functionality yet.

## RLS and database roles

- 17 public base tables were listed.
- RLS is enabled on 16 of 17 tables. `schema_migrations` is the only public base table observed with RLS disabled.
- 31 policies were returned by `pg_policies`.
- Runtime role `les_cadas_runtime`: `BYPASSRLS=false`, `CREATEROLE=false`, `CREATEDB=false`.
- Login role `les_cadas_app`: `BYPASSRLS=true`, `CREATEROLE=true`, `CREATEDB=true`, and is a member of `les_cadas_runtime`.
- Source `backend/src/db.ts` confirms request-scoped work executes `SET LOCAL ROLE les_cadas_runtime` before setting transaction-local user identity.
- Direct runtime privileges on `app_sessions` and `schema_migrations` were confirmed absent. `app_sessions` has RLS enabled; `schema_migrations` has RLS disabled but no direct runtime grants.
- The RLS inventory is catalog evidence, not proof that every role/route/function combination is safe. Live transaction and negative-path tests remain outstanding.

## Branch protection and recovery metadata

- Neon reports only the canonical `main` branch; it is not marked protected.
- No snapshots were returned by the Neon snapshot listing, and the automatic snapshot schedule is empty.
- The canonical branch is not marked protected.
- Project metadata reports `history_retention_seconds=21600` (six hours). This metadata is **not** sufficient evidence of backup coverage, PITR entitlement, restore capability, or a successful recovery drill.
- No restore or snapshot was attempted.

## Security/release interpretation

1. The repository is ahead of Production by six migrations. This is the principal database synchronization blocker.
2. Do not apply migrations 009–014 as one unreviewed batch. Review each exact SQL file, dependency, role/function ownership, grants, RLS behavior, and rollback/forward-fix path first.
3. The project rule remains one Neon project/database and one `main` branch. Do not use Neon migration tools that create temporary branches, and do not create a local/alternate database unless the operator explicitly changes that policy.
4. H5P active-content isolation remains fail-closed in source: `isH5PContentIsolationReady()` returns `false`. Local preview alone does not prove a separate registrable-domain security boundary.
5. CI #936 verifies DB-free source contracts, fixture/archive validation, mocked H5P/xAPI browser behavior, typecheck and build. It does not verify live PostgreSQL transactions, real account authorization, backups, H5P isolation on a dedicated origin, or human UAT.

## Next controlled actions

- Complete source review and static SQL checks for migrations 009–014.
- Obtain explicit approval for the exact migration set and target `LES-CADAS-LMS / les_cadas_lms / main` before any Production write.
- Before applying anything, confirm a supported recovery path and record the preflight ledger/schema snapshot. Stop if the live schema differs from this audit.
- After approved migrations, perform read-only postflight verification of the ledger, constraints, functions, function owners/search_path, grants, RLS policies, and table RLS flags.
- Keep H5P preview, publication and Student content delivery disabled until the player and all executable package resources are proven isolated on a dedicated content origin.
- Defer Vercel operations. Continue local preview and human review after the repository is transferred to the operator's laptop, using only an explicitly approved data/testing strategy.

**Disposition:** database synchronization is **NOT COMPLETE**; production readiness remains **NOT ACCEPTED**.