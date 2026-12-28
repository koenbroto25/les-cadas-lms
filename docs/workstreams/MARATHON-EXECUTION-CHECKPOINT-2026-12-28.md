# Marathon Execution Checkpoint — 2026-12-28

**Branch:** `main` only  
**Verified baseline:** `237b6e29996d1318a29d3da033bb1a9934697b13`  
**Baseline CI:** #1040 / run `52327520835` — SUCCESS (Windows clean-clone and Linux static/browser jobs).

## Scope of this checkpoint

This checkpoint performs a fresh source-level review of the seven workstreams after the green baseline. It does not claim that all implementation or production acceptance gates are complete. The GitHub connector session can inspect and commit repository text, but cannot run the project test suite in a local checkout or perform approved real-account, PostgreSQL, external-origin, backup, restore, or assistive-technology acceptance.

## B1 — Owner/Admin

- Re-read `backend/src/owner.ts` and `backend/src/admin.ts`.
- Confirmed Owner router applies authentication and Owner-only authorization globally; Owner overview uses the aggregate governance function and audit query validates bounded pagination/filter input.
- Confirmed Admin router applies authentication and Admin-only authorization globally; user listing excludes Owner accounts.
- Remaining implementation: build the full visible-action → frontend API → route → permission → data scope → audit → test matrix; test mutation pending/conflict/retry and deep-link states. Do not collapse Owner and Admin roles.

## B2 — Tutor/Student

- Re-read `backend/src/learning.ts`, `backend/src/teacher.ts`, and the Tutor/Student journey test.
- Confirmed Tutor class reads filter by assignment (Admin exception is explicit); Student and Tutor routes share authenticated middleware with role checks at endpoint level.
- Existing browser journey is deterministic and mocked. H5P content remains fail-closed while isolated-origin readiness is false.
- Remaining implementation: negative cross-class/non-enrolled cases, publish/revoke stale-access tests, xAPI replay/order invariants and endpoint/action traceability. Genuine Lumi interoperability remains deferred until the dashboard is accessible and the separate content origin is approved; do not request exports now.

## B3 — Guardian

- Re-read `backend/src/guardian.ts` and `frontend/src/GuardianWorkspace.tsx`.
- Confirmed Guardian-only router middleware; child list and detail SQL constrain by authenticated Guardian ID and active relationship. UI clears previous child detail on selection changes and supports revoke.
- Existing browser test covers a mocked accept/read/revoke journey; prior source audit covers token lifecycle and cross-child regression.
- Remaining implementation: add explicit browser/API negative cases for wrong Guardian, replay, expiry, revoked link and read-only behavior; actual PostgreSQL/RLS and linked-account consent UAT remain unproven.

## B4 — API contracts

- Re-read `docs/openapi.json`, `docs/API_ROUTE_SECURITY_MATRIX.md`, `docs/FRONTEND_API_ROUTE_MATRIX.md`, and representative route modules.
- Inventory remains 65 operations. OpenAPI still marks broad request/response coverage as inventory-only; generic schemas are not endpoint contracts.
- Do not bulk-replace generic schemas. Complete endpoint-specific schemas in bounded families from handler contracts, beginning with Auth/Owner/Guardian, then Tutor/Student, then Finance. Preserve operation IDs and explicit unknowns.

## B5 — Backend/Finance

- Re-read `backend/src/finance.ts`, `finance-contract.ts`, `finance-service.ts`, and `finance-repository.ts`.
- Confirmed Finance has a permission contract, input validators, application service and repository boundary; Finance HTTP handlers still own authorization and transaction context.
- Remaining implementation: inspect every Finance transition for maker/checker, idempotency and stale-state behavior; inventory route-local SQL outside Finance and extract one cohesive domain at a time. Fake Pool tests do not prove PostgreSQL locking, isolation, rollback or RLS.

## B6 — Backup/Recovery

- Re-read `scripts/backup-neon.ps1` and `docs/PRODUCTION_BACKUP_RECOVERY_RUNBOOK.md`.
- Script requires process-scoped `DATABASE_URL`, maps connection details into libpq process variables, creates custom-format dump + TOC + SHA-256 manifest, and checks archive readability with `pg_restore --list`.
- This is archive validation, not a restore test. No credentials were read and no backup was executed.
- Remaining: operator-run dump, encrypted off-repository retention proof, and separately approved recovery rehearsal. Never restore over the sole Production `main`; no snapshot deletion.

## B7 — UX/Accessibility

- Re-read Guardian workspace and the existing role-workspace browser test inventory.
- Automated axe coverage and selected keyboard/mobile checks exist, but do not establish full manual accessibility acceptance.
- Remaining: review loading/empty/error states and keyboard/focus/modal flows by role; test 200% zoom/reflow and touch targets; obtain documented human screen-reader review. Keep the official CADAS logo asset unchanged.

## Integration order

1. B1 + B3 authorization and relationship-scope regression.
2. B2 learning lifecycle and H5P fail-closed regression.
3. B4 bounded OpenAPI schema families.
4. B7 role/state accessibility regression.
5. B5 one domain extraction at a time.
6. B6 operator documentation and backup evidence prerequisites.
7. Freeze writes, run full CI, inspect both jobs on the exact final SHA, and update this checkpoint.

## Authorization boundary and disposition

- No branch other than `main`; no Neon branch/database creation.
- No Vercel deploy/preview, migration, seed, Production write, account bootstrap, DNS/hosting change, snapshot deletion, or restore.
- No real test accounts created. No Production credentials accessed.
- No Lumi exports requested.
- **Disposition: IN PROGRESS / NOT PRODUCTION-READY.** CI #1040 is green on the baseline SHA only. The implementation tasks and external acceptance gates above remain open until new source changes and exact-SHA evidence exist.


## Follow-up regression contract batch

Commit `3ea10079f9fbfbea09d79de7b7cd17f2782a3bf9` adds `backend/test/workstream-acceptance-contract.test.cjs`. It pins source-level invariants for all seven lanes: Owner/Admin role separation, Tutor assignment and Student enrollment/publication scope, Guardian active-link scoping and revoke, 65 OpenAPI operations/unique operation IDs, Finance permission/service/repository transitions, backup secret/integrity/archive-list safeguards, and five-role WCAG/mobile test coverage.

These are repository source-contract tests. They do **not** replace endpoint integration tests, PostgreSQL/RLS tests, genuine Lumi/external-origin validation, an executed backup/restore, or human accessibility acceptance. The batch must pass CI on its exact SHA before it is treated as verified.


## CI verification update — 2026-12-28

- Current `main` HEAD: `6f5023968508c9661c4462d939cd77eed819401b`.
- CI #1044 / run `52330522636`: **SUCCESS** on that exact SHA. Windows clean-clone and Linux static/browser jobs both passed. Verified steps include install, typecheck, backend pure contract tests, frontend unit tests, H5P mocked playback/xAPI, and production build.
- CI #1043 / run `52330498525`: **CANCELLED** by the subsequent push; not counted as a pass.
- This verifies the source-level B1–B7 regression contract batch in CI. It does not close live account UAT, populated PostgreSQL/RLS/concurrency, genuine Lumi/external-origin validation, an executed backup/restore, or human accessibility acceptance.
- Master roadmap refreshed to version 1.86 in `docs/ROADMAP.md`, section 13.98, with lane-by-lane closure tasks, parallel file-ownership rules, serial integration order and explicit external gates.
- No deployment, Production mutation, migration, seed, account bootstrap, Neon branch/database creation, snapshot deletion, restore, or Lumi export request was performed.
- **Disposition remains IN PROGRESS / NOT PRODUCTION-READY.**


## Production-main continuation audit — 2026-12-29

- Operator direction: use the existing Neon Production `main`; do not create any additional GitHub or Neon branch. All code commits go directly to GitHub `main`; database migrations, if required and approved, go directly to Neon Production `main` after static review and migration-history reconciliation.
- Neon project: `orange-sea-38609437`; database: `les_cadas_lms`; sole default branch: `main` / `br-dawn-bird-bi6yp89z`.
- Read-only check of `public.schema_migrations`: exactly 15 entries, `001_initial_lms_schema` through `015_owner_audit_read_model`. Repository migration directory has the same 15 ordered migration files. No pending migration is present in the current repository.
- Read-only schema check: 32 public tables; all 32 have RLS enabled; 15 have FORCE RLS. Sampled operational tables (users, classes, subjects, enrollments, materials, progress, audit events, Finance packages and invoices) contain zero rows. Database/schema exists; operational data has not yet been initialized.
- CI #1047 / run `52335368213`: SUCCESS on exact SHA `367506c53378c7fbe3342e6a93620a7e6c89cff2`; Windows clean-clone and Linux static/browser jobs both completed successfully.
- No production migration, seed, user bootstrap, deployment, or production data write was performed during this audit.
- Next implementation batch remains B1+B3 negative-scope/revocation regression, followed by B2 lifecycle, B4 endpoint schema families, B7 accessibility states, B5 Finance transition coverage, and B6 backup evidence prerequisites. Work directly on `main`, one bounded commit at a time; do not push another commit while CI is pending.
- **Disposition: IN PROGRESS / NOT PRODUCTION-READY.** Real-account UAT, genuine H5P isolated-origin validation, executed backup/restore evidence, and human accessibility acceptance remain open.

## Release-candidate verification update — 2026-12-29

- GitHub main HEAD before this documentation update: ca97b26ed86bb3d1593754eeefa4d580e1a5e36e.
- CI #1053 / run 52352978273: SUCCESS on that exact SHA; Windows and Linux jobs both completed successfully.
- Guardian regression added in commit ca97b26: after relationship revocation, the child detail endpoint returns 404 linked_student_not_found; the children list remains empty. This is mocked integration evidence, not PostgreSQL/RLS evidence.
- CI #1051, #1052 and #1053 are green. B1/B2 source-contract assertions and Guardian revoke regression are verified at source/mock level only.
- B4 remains incomplete: OpenAPI inventory has 65 operations / 59 paths, but endpoint-specific schemas remain to be implemented from actual route handlers.
- B5 still needs route-level maker/checker, idempotency and stale-state integration tests; database locking/isolation/rollback are not proven.
- B6 backup script/runbook are statically checked only. No backup or restore was executed.
- B7 automated checks exist; human screen-reader, focus, zoom/reflow and full role-by-role acceptance remain open.
- B1/B2/B3 still have the outstanding integration and real-account UAT cases listed in the master roadmap.
- No Production migration, seed, data write, account bootstrap, deployment, hosting/DNS change, Neon branch/database creation, snapshot deletion, restore, or Lumi export request was performed.
- Disposition remains IN PROGRESS / NOT PRODUCTION-READY. This checkpoint is not the final code freeze; further implementation is required before operator manual review.