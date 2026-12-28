# LES CADAS LMS — Full Application Audit
**Audit date:** 2026-12-27  
**Scope:** Roadmap F0–F9 and R0–R8; backend, frontend UX, API/security, Neon Production schema.  
**Source baseline:** GitHub `main`, latest CI #1013 PASS at `59e39e7350ed4d37ead0da897b2f753dd75ad123`. CI #993 remains the R2 source acceptance milestone.  
**Evidence boundary:** source inspection + live Neon catalog/function checks. This is not human UAT, populated-data RLS proof, or production release approval.

## 1. Executive result

- Migration 015 is applied atomically to Neon Production canonical `main`; migration registry now records 001–015.
- Owner audit function exists and is callable by the non-BYPASSRLS request role only. Owner smoke test succeeds; Admin role is rejected; PUBLIC EXECUTE is absent.
- Neon catalog: 32/32 public tables have RLS enabled; 15 have FORCE RLS; 78 policies; 26 SECURITY DEFINER functions.
- R1 routing/API-client foundation and R2 Owner/Admin source implementation are present. CI #993 passed on the R2 code SHA. CI #998 was cancelled by subsequent pushes; CI #1005 is pending on the added migration privilege-contract test.
- The LMS remains **IN PROGRESS / NOT PRODUCTION-READY**. H5P isolated-origin, genuine Lumi interoperability, live role-account UAT, manual UX/accessibility, backup/restore proof and later roadmap waves remain separate gates.

## 2. Neon Production migration 015

**Target:** project `orange-sea-38609437`, database `les_cadas_lms`, default branch `main`.

- Added `public.app_owner_audit_page(integer, integer, text, text, date, date)`.
- Function is `STABLE SECURITY DEFINER`, with fixed `search_path = pg_catalog, public`.
- Requires `app_current_user_role() = 'owner'`; validates page, page size (1–100), action/entity filters and date order.
- Returns event id, actor id/name/role, action, entity type/id and timestamp. Free-form `audit_events.metadata` is excluded.
- PUBLIC EXECUTE revoked. EXECUTE granted only to `les_cadas_runtime` (BYPASSRLS=false). Privileged login role `les_cadas_app` does not have EXECUTE.
- Registry records `015_owner_audit_read_model`.

### Live verification

| Check | Result |
|---|---|
| Registry 015 | PASS |
| Function signature | PASS |
| SECURITY DEFINER | PASS |
| Fixed search_path | PASS |
| Runtime EXECUTE | PASS |
| Privileged login EXECUTE | Absent |
| PUBLIC EXECUTE | Absent |
| Owner smoke invocation | PASS; empty events and valid pagination |
| Admin role denial | PASS |

The empty audit result reflects an empty audit table at this time; it is not evidence of historical event coverage. No accounts or synthetic business data were created.

## 3. Database and security baseline

| Control | Observed |
|---|---:|
| Public base tables | 32 |
| RLS enabled | 32/32 |
| FORCE RLS | 15 |
| Policies | 78 |
| SECURITY DEFINER functions | 26 |
| Migration versions | 001–015 |

The app connection flow in `backend/src/db.ts` starts a transaction, sets local role to `les_cadas_runtime`, and sets transaction-local `app.user_id` and `app.user_role`. The Owner audit function grant matches that runtime role.

**Still not proven:** every RLS predicate under populated relationships, policy OR-composition behavior for every table, transaction rollback/concurrency against PostgreSQL, real-user session lifecycle, and every security-definer function's owner/privilege contract. Catalog counts are not a substitute for those tests.

## 4. Backend audit

### Verified source structure
- Express mounts Auth, Admin, Catalog, Tutor, Learning, xAPI, Guardian, Owner and Finance routers.
- Helmet, JSON body limit, same-origin mutation guard, login/bootstrap/recovery rate limits, health/readiness endpoints and sanitized error logging are mounted in `backend/src/app.ts`.
- Auth uses hashed session tokens, scrypt password hashes, HttpOnly/SameSite cookies and server-derived session identity.
- Protected data operations use transaction-local user context; xAPI ingestion has a narrow system context for validated event persistence.
- Owner router applies authentication and Owner role middleware globally; audit query parsing rejects malformed pagination, filters and dates before DB work.
- Admin maker and Owner approver responsibilities remain distinct.

### Findings / remaining work
- Backend layering is incomplete: SQL and domain transitions remain in multiple route handlers; consistent controller/service/repository separation is not complete.
- API validation and response/error envelopes are not yet a uniform generated contract.
- CI's fake Pool/contract tests do not prove PostgreSQL transaction, RLS, grant or advisory-lock behavior.
- Action-level audit/idempotency/rollback coverage still needs a complete route-to-table/function matrix.
- Real accounts are absent, so role lifecycle UAT cannot be claimed.

## 5. API system audit

Roadmap and route matrix record **65 route declarations** across Auth (9), Owner (2), Admin (11), Catalog (4), Tutor (1), Learning (13), xAPI (3), Guardian (4) and Finance (18), plus health/readiness.

- Owner: overview and audit, Owner-only.
- Admin: users/classes/subjects/enrollment/tutor assignment/material and Finance maker operations.
- Tutor: assigned classes, roster, materials/H5P versions/preview and results.
- Student: own classes/materials/progress, xAPI and H5P learner state.
- Guardian: invitation acceptance, linked-child reads and own-link revocation.
- Finance: Admin maker, Owner approval/rejection/reconciliation; Student/Guardian scoped billing read.
- Health/readiness endpoints expose minimal status only.

**API risks to close:** complete OpenAPI/equivalent schemas, consistent error envelopes, request cancellation/timeouts, exhaustive resource-scope negative tests, per-mutation idempotency and audit verification, and live RLS behavior. The route matrix remains the authoritative inventory; its historical entries saying migration 015 is pending must be superseded by this audit update.

## 6. Frontend UX audit

### Implemented
- Canonical role route registry: `frontend/src/routing/role-routes.ts`.
- Shared API transport: `frontend/src/services/api-client.ts`.
- Deep-link routing, browser history, legacy section URL compatibility, cross-role path fallback and expired-session handling are covered by browser tests.
- Role workspaces exist for Owner, Admin, Tutor, Student and Guardian.
- Owner Audit has action/entity/date filters, server pagination, actor/role/entity details, and loading/error/empty states.
- Owner Audit UI deliberately does not display free-form audit metadata.

### UX acceptance still open
- Manual desktop/tablet/mobile review for every role.
- Full keyboard and screen-reader review, zoom/reflow and complete axe coverage.
- Consistent success/confirmation/undo states and duplicate-submit prevention across every mutation.
- Error recovery and empty-state review with real backend data.
- Real role account journeys and UAT.
- Admin schedule/attendance/reports are not part of R2 and are not evidenced as implemented; do not show false controls.

## 7. H5P and learning workflow

- Upload/version/preview and xAPI/state routes exist in source.
- xAPI input normalization, event identity conflict detection, logical attempt grouping, replay handling and monotonic progress are covered by deterministic tests.
- H5P delivery/publication remains fail-closed pending dedicated isolated content origin and strict origin/source/schema controls.
- Genuine Lumi interoperability remains pending until the dashboard/Tutor workflow is accessible to the operator. Do not ask for Lumi exports before then.
- Exact-state resume and real H5P package compatibility are not certified by fixture/mock tests.

## 8. Prioritized action register

| Priority | Finding / gate | Required evidence |
|---|---|---|
| P0 | H5P isolated-origin security | Dedicated origin, restrictive CSP/frame policy, exact source/origin validation, negative browser tests |
| P0 | Real role-account UAT | Approved account provisioning, Owner/Admin/Tutor/Student/Guardian journeys and cross-role denial |
| P0 | Production backup/recovery | Logical export and restore drill; snapshot automation/branch protection availability reviewed |
| P1 | Backend service/repository boundaries | Incremental refactor, contract tests, transaction and rollback evidence |
| P1 | API contract completeness | OpenAPI/equivalent schemas and route-level request/response/error matrix |
| P1 | Action-to-RLS traceability | Each action mapped to middleware, service, SQL, policy/grant, audit and positive/negative test |
| P1 | Finance live transaction proof | Approved populated-data tests for maker-checker, idempotency, concurrency and rollback |
| P1 | Tutor/Student/Guardian completion | R3–R5 feature acceptance and relationship-scope negative tests |
| P2 | Manual UX/accessibility | Desktop/tablet/mobile, keyboard, screen reader, contrast, zoom and human review |
| Deferred | Admin scheduling/attendance/reports | Explicit scope and schema/API/UI decision; not part of R2 |

## 9. Release disposition

**R2 source implementation:** complete at CI #993.  
**Migration 015:** applied and live function smoke-tested on Neon Production main.  
**Full LMS release:** not production-ready.

No account bootstrap, synthetic production data, deployment, DNS change or Vercel operation was performed. Continue on the single GitHub `main` and single Neon Production `main`; do not create temporary branches or alternate databases.


## 10. CI follow-up

- Added a static migration contract test to `backend/test/route-security-matrix.test.cjs` to enforce SECURITY DEFINER, fixed search_path, Owner check, metadata omission, PUBLIC revoke and runtime-only grant.
- Commit: `abf73dea360f3cd02c9195cf4136973887e0c858`.
- GitHub Actions CI #1005 / run `52014856919` was pending at the time of this update. Do not mark the latest commit green until the run reaches a terminal success state.
- Earlier CI #998 / run `52014698823` was cancelled after subsequent commits; it is not a PASS.

## 11. P0/P1 parallel execution update — 2026-12-27
- H5P remains fail-closed; added separate-registrable-domain architecture and browser/security acceptance checklist. Domain/DNS/hosting not provisioned.
- Expanded dynamic route role-denial matrix for Owner, Admin, Tutor, Student, Guardian and Finance. These use a fake Pool and are not PostgreSQL RLS proof.
- Neon has one branch (main), no automatic snapshot schedule, and one older pre-migration-015 manual snapshot. A new snapshot request was rejected because the snapshot limit was exceeded; existing snapshot was preserved.
- Added PowerShell logical backup script (custom pg_dump format, pg_restore TOC listing, SHA-256 manifest). It has not been run because Production credentials are not available in this session.
- Added FinanceRepository/FinanceService and moved nine Finance transition-function calls out of route handlers. Added contract tests for SQL mapping and payment response/replay.
- Finance PostgreSQL concurrency, rollback and RLS tests remain open; CI policy prohibits alternate databases and no Production write test is authorized.
- Full OpenAPI schema coverage and full route-to-RLS traceability remain in progress.
- No deployment, DNS change, account creation, synthetic Production data or extra branch/database was created.

## 12. API inventory and CI correction — 2026-12-27
- Added docs/openapi.json (OpenAPI 3.1.0) with 65 source-derived operations across 59 paths, cookie authentication scheme and role annotations. Endpoint request/response schemas are explicitly marked inventory-only; this is not full API contract acceptance.
- Added source-vs-OpenAPI inventory test to detect missing or extra route declarations.
- CI #1011 exposed two contract-test assumptions: finance SQL references moved into FinanceRepository, so the SQL inventory test now inspects the repository; the backup runbook assertion now uses case-insensitive matching. The Linux backend suite reported 189 pass / 2 fail before correction. Do not report this run as PASS.
- Backup script was tightened so credentials are passed through libpq process environment variables and not included in pg_dump command arguments.


## 12. Final P0/P1 execution and exact-SHA CI — 2026-12-27

### CI #1013 — PASS
- Exact SHA: `59e39e7350ed4d37ead0da897b2f753dd75ad123`.
- Linux and Windows jobs passed.
- Backend pure tests: 193/193; frontend unit tests: 11/11; Playwright H5P/xAPI mocked tests: 68/68; production build: 771 modules.
- CI remains DB-free by project policy; these results do not certify PostgreSQL RLS, transaction rollback, advisory-lock behavior or real account sessions.

### Live Neon read-only evidence
- Migration registry 001–015.
- 32/32 public tables RLS-enabled; 15 FORCE RLS; 78 policies.
- 26 SECURITY DEFINER functions; 0 missing fixed search_path; 0 with PUBLIC EXECUTE.
- Owner audit function is executable only by `les_cadas_runtime`; the privileged `les_cadas_app` role has no EXECUTE.
- Owner smoke invocation passed. Admin, Tutor, Student and Guardian role contexts were denied by the Owner function.
- No business data, account, grant, RLS policy or schema was changed in this P0/P1 work session.

### Remaining hard P0/P1 blockers
- H5P needs an operator-approved, separately registrable content domain, hosting/TLS, signed asset grants and browser security acceptance. It remains fail-closed.
- Backup script is committed, but no logical dump has been executed; the new Neon snapshot attempt was blocked by snapshot quota. The only snapshot predates migration 015.
- Full restore drill is blocked by the one-branch/one-database rule and lack of an approved recovery target.
- Real populated-data role/RLS UAT and PostgreSQL concurrency/rollback tests remain unproven.
- OpenAPI route inventory covers all 65 routes and 59 paths, with request schemas defined for Auth and Finance writes. Remaining endpoint request schemas, response schemas and generated client acceptance remain open.
- FinanceRepository/FinanceService now mediates all nine Finance transition-function calls; other route families still need incremental extraction to complete backend layering.
- Full route-to-RLS/policy/function/negative-test traceability remains open.


## 13. Current continuation audit — 2026-12-28

### CI recovery evidence
- CI #1026 / run `52317339221` completed **success** on exact SHA `ce665eaac869c5204a98dea1406ccb5ab4996494`.
- Both Windows clean-clone and Linux static/browser jobs passed. The previously failing AxeBuilder homepage scan and expired-session browser test passed in this run.
- This confirms the repository's CI gates on that exact SHA only. It does not prove Production runtime, populated-data RLS, real account sessions or PostgreSQL integration behavior.

### Seven workstream audit
Dedicated charters and an index were added under `docs/workstreams/`:
- B1 Owner/Admin journey separation and mutation-state coverage.
- B2 Tutor/Student content lifecycle, class scope, H5P fail-closed boundary and xAPI invariants.
- B3 Guardian invitation, linked-child scope, revocation and expiry.
- B4 OpenAPI completeness and route-to-policy/audit/test traceability.
- B5 backend service/repository boundaries and Finance idempotency/transaction contracts.
- B6 backup artifact verification and approved recovery rehearsal.
- B7 role-workspace accessibility, keyboard, reflow and human review.
The charters identify source files, existing evidence, work packages, acceptance criteria and blockers. They are execution controls, not completion claims for the implementation lanes.

### Source facts reconfirmed
- Frontend role workspaces and route registry exist; browser suites include role routing, Tutor/Student journey, Guardian lifecycle and Owner/Admin surfaces.
- Backend Finance has domain/service/repository modules; route-local SQL remains in other families.
- Guardian router enforces authenticated Guardian role and constrains linked-child reads by the actor's active link in source.
- API inventory documentation records 65 routes across nine route modules; full request/response schema and action-to-RLS mapping remain incomplete.
- Backup/recovery runbook and logical backup script are present, but no executed Production dump or restore drill is evidenced here.

### Remaining release blockers (unchanged)
- H5P isolated content origin, TLS/CSP, signed asset grants and genuine Lumi interoperability.
- Real role-account UAT and populated relationship/RLS proof.
- PostgreSQL concurrency, rollback and live Finance transaction proof.
- Executed, verified backup and approved restore rehearsal.
- Complete API schemas and route-to-policy/audit/test traceability.
- Human keyboard/screen-reader/visual accessibility review across role workspaces.
- No deployment, Production migration/write, account provisioning, DNS/hosting change, snapshot deletion or restore was performed or authorized.

**Disposition: CI RECOVERED on #1026 exact SHA; B1–B7 charters established; application remains IN PROGRESS / NOT PRODUCTION-READY.**
