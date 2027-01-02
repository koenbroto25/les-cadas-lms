# LES CADAS LMS — Application Engineering Readiness

> **Historical operating baseline — 2026-12-26 (superseded).** Use [Current Execution Baseline](CURRENT_EXECUTION_BASELINE_2027-01-02.md) and the latest dated roadmap entry for current status. The authoritative live status is [Master Roadmap](ROADMAP.md). Only GitHub branch `main` is permitted. Before this documentation sync, main was `85c652efedfddb4b5461f752bc74e2e01d082e6c`, CI #717 PASS (documentation/static/browser/typecheck/build); latest code-bearing SHA was `dc9daf5ee90823fe8af549b1a56308d6c948575e`, CI #715 PASS. Approved scope: Neon Production **read-only**, H5P isolation **design-only**, deployment **not approved**. No Production mutation/migration/credential read, DNS/hosting provisioning, paid trial, or new branch is authorized. H5P preview, Student asset delivery, and publication remain fail-closed pending isolated content-origin implementation. Synthetic fixtures are not genuine Lumi or live Production evidence. Historical records below remain historical.


**Purpose:** finish the application before asking the owner to review it. Manual UAT is deliberately deferred until a runnable review environment is available. Deployment and production database operations require separate explicit approval.

## Current authority correction — 2026-12-25

This section supersedes older role/engine descriptions elsewhere in this historical checklist.

- Product roles are Owner (first/bootstrap owner and application developer), Admin LES (delegated operations), Tutor, Student, and Parent/Guardian. Existing source/docs/migrations still use Admin/Teacher/Student; this mismatch is an open implementation task, not completed functionality.
- Lumi Desktop and H5P Standalone Player are core MVP engines. Genuine Lumi export compatibility is NOT VERIFIED. H5P package lifecycle and mocked/fixture playback tests do not certify real Lumi interoperability.
- The current source declares `h5p-standalone` 3.8.2, React 19, and Mantine v8.3; Mantine provider/theme/login integration is partial, not complete role-workspace UX migration. Continue with the role-wide migration sequence in the Current Execution Baseline.
- H5P storage descriptions conflict across historical ERD/readiness/roadmap sections (filesystem mount versus Neon BYTEA/asset-row design). Canonical adapter/configuration and Production storage state require source tracing and read-only Production reconciliation.
- R0 documentation/dependency/role audit is complete; E0 source-level engine trace and live Production catalog reconciliation remain open. No Production mutation, deployment, secret read, or account creation was part of R0.
- CI #260 SUCCESS on SHA `9ec8f5e0a30773fbc63d7216efaf7f9b01e58429` is historical baseline evidence. The roadmap/guide/readiness documentation commits that follow it require exact-SHA CI verification.

## Current verified automated baseline

**CI #121: SUCCESS** on exact code SHA `0c96b610563109d1c53adc638ab2a5f2cc162d2f` ([workflow](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51482654628)). Typecheck, H5P archive validation, browser playback/xAPI, backend and PostgreSQL integration, role-workspace browser tests, PostgreSQL + H5P storage backup/restore, production build, production HTTP smoke, and local synthetic bootstrap all PASS. The final documentation closeout is recorded in the sections below. Historical snapshots later in this file describe earlier states and are not the current status.

## Engineering workstreams

### A. Role workflows and dashboard data
- [x] Authentication and role-based navigation.
- [x] Admin user/class/subject management baseline.
- [x] Tutor assigned classes, roster, materials, results baseline.
- [x] Student enrolled classes, published materials, progress baseline.
- [x] Responsive viewport automation.
- [x] Replace static role dashboard KPI placeholders with live authenticated API metrics.
- [x] Core status lifecycle: user activate/deactivate, Admin-assisted reset, class/subject activation, Tutor assignment removal, and Student enrollment active/suspended/completed transitions are implemented. Class and subject metadata editing are now available and tested. Bulk multi-select actions remain a separate backlog item.
- [x] Add pagination/search/filter for Admin user/class lists; assignment selectors use server-side role-filtered search. Pagination and role-filter tests pass in CI #121.
- [x] Add role-workspace loading/empty/error/retry states and dashboard retry controls; keyboard focus and active navigation semantics are covered by browser checks.

### B. Learning content lifecycle
- [x] Text/link/video material draft and publish baseline.
- [x] H5P standalone runtime and xAPI progress ingestion for approved fixtures.
- [x] Tutor material edit/archive/reorder and safe read-only preview are implemented with teacher-scoped API, sort-order validation, audit events, Student visibility regression, PostgreSQL integration, and browser coverage (CI #121).
- [~] H5P package metadata and enrollment-gated asset delivery are implemented. Generic non-H5P file attachment delivery remains outside this closeout.
- [~] H5P upload, archive validation, staged filesystem storage, SHA-256, version history, publish gate, and authorized playback are implemented and CI-tested. Production durable volume/provider configuration and deletion/retention policy remain open.
- [~] Archive path safety and declared dependency closure are validated. Runtime compatibility for unsupported/third-party libraries still requires genuine Lumi exports and package-specific certification.
- [~] CI tests upload, checksum, authorization, version replacement, and restore. Retention cleanup and provider-specific failure recovery remain open.

### C. Security and data integrity
- [x] Session hashing, HttpOnly cookie, login rate limit, Origin mutation guard.
- [x] Transaction-local RLS identity context and role-scoped query pattern.
- [x] xAPI actor identity derived from authenticated session; duplicate event protection.
- [x] Core Admin/Tutor/Student route families have authentication and role gates; route-family denial, cross-class and RLS-backed package-version tests pass in CI #121. Independent exhaustive endpoint-by-endpoint review remains a security assurance follow-up.
- [x] Integration tests cover unauthenticated Admin/Tutor/Student/password/H5P route families, wrong-role denials, and same-class/cross-class boundaries for the core workflows. Future routes must extend this matrix.
- [x] Authenticated self-service password change and session revocation are implemented and integration-tested. Email/token-based password recovery and forced rotation remain open.
- [~] Audit events cover key Admin, Tutor, enrollment, password-change and H5P package mutations. A complete mutation-by-mutation audit inventory remains a follow-up.
- [~] Helmet, request-size limits and generic client error responses are active; structured production log redaction and independent security review remain follow-ups.

### D. Runtime and operational readiness
- [x] Node.js 22/npm workspace local development scripts.
- [x] Backend health and database readiness endpoints.
- [x] Add local PostgreSQL bootstrap for migrations 001–005, restricted to localhost and `_dev`/`_test` database names; add synthetic Admin/Tutor/Student seed. Guard tests pass in CI #91; end-to-end bootstrap, seed, role login, role-scoped API, and forbidden-role API checks are added to CI #92.
- [x] Root `npm run dev` starts frontend and backend together and coordinates Ctrl+C/child shutdown; README documents the command.
- [x] Runtime config validates PORT range and PostgreSQL DATABASE_URL format; production startup requires DATABASE_URL. Unit tests cover missing/invalid config.
- [x] Production backend serves `frontend/dist` and API from one origin; CI #121 builds and starts the compiled server and verifies health, readiness and frontend HTML over HTTP.
- [x] Add synthetic local demo seed for Admin/Tutor/Student, one class, assignment, enrollment, subject, and published material; guarded to localhost and `_dev`/`_test` DB names. README documents usage. Runtime smoke after operator prepares a local PostgreSQL instance remains to be executed.
- [x] CI covers local bootstrap, synthetic role login, role-scoped APIs, forbidden-role access, and separate process-level production-server HTTP smoke.
- [x] Document forward-only migration recovery and run a CI backup/restore round trip for PostgreSQL plus H5P storage on isolated local resources. Production backup scheduling/PITR/RPO/RTO remain external.

## Deferred — after application engineering readiness

- [ ] Owner manual review of the application at desktop/tablet/mobile after an accessible review environment is prepared.
- [ ] Owner decides whether/when to deploy.
- [ ] First production Admin bootstrap, only after explicit approval and confirmed production target.
- [ ] Production Neon read/write smoke only after explicit approval.
- [ ] Hosting selection, staging/production deployment, and DNS changes only after explicit approval.

## Definition of engineering-ready

- All workstreams A–D checked or explicitly marked not applicable with evidence.
- CI passes on the exact final documentation/code SHA.
- All automated tests use ephemeral or isolated test data; no test fixture is written to Neon production.
- The owner can start the app from documented instructions or access a separately approved review environment.
- No manual UAT is demanded before this point; no production deployment is implied by engineering readiness.


## Latest CI evidence (2026-12-24)

- CI #88 SUCCESS on `f5142998d44a304be82ed996f71639e206957862`; all 11 workflow steps passed. [Run details](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51435177100).
- Local synthetic seed added; the seed command intentionally refuses remote hosts and databases not ending in `_dev` or `_test`.
- This does not close outstanding H5P private storage, password lifecycle, complete route authorization matrix, operational backup/restore, or real Lumi export compatibility work.


## Local environment verification

- Local bootstrap script: `backend/scripts/bootstrap-local-db.cjs`.
- Synthetic data: `backend/scripts/seed-demo.cjs`.
- Guard tests: `backend/test/seed-demo.test.cjs`.
- Both scripts require local host and database suffix `_dev` or `_test`; remote/Neon targets are rejected.
- CI #89 is green on the preceding commit; the bootstrap and guard tests require CI on the next exact SHA before being considered verified.


## Latest end-to-end mock workflow

- CI #91 passed target-guard tests for local seed/bootstrap URLs.
- CI #92 now runs the bootstrap and synthetic data seed against a separate ephemeral PostgreSQL database, then verifies Admin, Tutor, and Student API workflows using the runtime role. This is automated integration evidence, not a production deployment or owner review.


## Credential lifecycle work in progress

- Admin-assisted reset and authenticated self-service password change are implemented; password hashing, session revocation and audit metadata passed CI #121.
- Email/token-based password recovery and forced password rotation remain open; authenticated password change is complete.


## Admin lifecycle extension

- Class activate/deactivate API and UI implemented with audit events; automated PostgreSQL integration assertions added.
- Subject activate/deactivate API and UI implemented with audit events; automated PostgreSQL integration assertions added.
- Assignment removal, enrollment suspend/reactivate/complete, class/subject editable names/descriptions, and Admin list pagination/search are implemented and covered. Bulk multi-select actions remain backlog.


## Verified CI closeout — 2026-12-24

- CI #92: isolated local PostgreSQL bootstrap, synthetic seed, and Admin/Tutor/Student API workflow — PASS.
- CI #93: Admin-assisted password reset, session revocation, old/new credential behavior, and audit metadata — PASS.
- CI #94: class and subject activate/deactivate lifecycle — PASS.
- Latest verified code SHA: `5495b41bdc2381b0da435c27707819a0de611f9c`.
- Remaining blockers are explicitly listed above; Wave 2 is not yet complete.


## Final session evidence

- CI #95 SUCCESS on `328f4d6dc73171fe61cd8463e21dfaa6b8250108` (documentation reconciliation).
- Latest code-bearing baseline CI #94 SUCCESS on `5495b41bdc2381b0da435c27707819a0de611f9c`.
- Wave 2 remains IN PROGRESS. H5P private package lifecycle, self-service password recovery, complete assignment/enrollment lifecycle, pagination/search, full route authorization audit, and operational startup/backup/restore still require implementation and evidence.


## Latest exact-SHA implementation evidence — 2026-12-24

- **CI #106 SUCCESS** — exact SHA `66f61d98eb4e2976b331e12d888e794e5fc43f14`: typecheck, H5P browser playback/xAPI forwarding, full backend/browser tests, isolated PostgreSQL integration, local bootstrap/role workflow, and production build all passed.
- **CI #104 SUCCESS** — exact SHA `91c46c17a0bd66bf5faaa0defaa93d3ef3635496`: Admin Tutor unassignment, enrollment suspension/reactivation, audit, and wrong-role checks.
- **CI #101 SUCCESS** — exact SHA `3a0d7e550616d3bd991960b976dd0f3ab16ed53e`: Tutor material edit/archive/reorder and student-visibility checks.
- Latest changes do not close H5P private storage, genuine Lumi compatibility, complete route authorization matrix, self-service password recovery, pagination/search, backup/restore, or owner review/deployment.


## Stage 0 exact baseline refresh — 2026-12-24

- Current `main` HEAD audited: `f921d086b0f07aeb5286438e3df061a354951540`.
- CI #108 SUCCESS on exact HEAD is documentation-only. Latest code-bearing CI #106 SUCCESS is on prior SHA `66f61d98eb4e2976b331e12d888e794e5fc43f14`; fresh code-bearing validation is required after code changes.
- W1–W7 core engineering workstreams are implemented and verified on CI #121. Residual items are explicitly listed as external/approval-gated or follow-up assurance work.
- Internal engineering gates pass at the tested SHA. Production certification remains gated by durable storage provisioning, recovery delivery, external operations decisions and owner acceptance.
- No deployment, Neon production mutation, first Admin provisioning or owner UAT is implied by green CI.


## Production-shaped process smoke

CI builds the frontend/backend and starts the compiled backend with `NODE_ENV=production` against the ephemeral PostgreSQL runtime role. The smoke checks `/api/health`, database-backed `/api/ready`, and served frontend HTML over HTTP, then terminates the child process. This is a CI-local process check, not a hosting or Neon production certification.

## Student learning continuity

- Student material launch records an `in_progress` progress row and `last_accessed_at` before learning begins, preserving completed status and prior attempt counts.
- The launch endpoint is constrained to active enrollment, active class, and published material; non-enrolled users receive 404.
- H5P bookmark/resume state inside arbitrary third-party packages remains a separate compatibility feature.

## UX recovery and accessibility

- Dashboard, Admin, Tutor, and Student data panels expose retry actions for recoverable load failures.
- Navigation announces the active item; keyboard focus is visibly indicated for interactive controls.


## Admin academic lifecycle and scalable lists

- Admin class metadata editing (name/description) uses the existing audited PATCH endpoint.
- Admin user and class lists now accept validated pagination (page, pageSize 1–100) and bounded search; responses include total pages and aggregate counts for dashboard KPIs.
- Search and pagination are wired into Admin management screens. Tutor and Student assignment selectors use server-side role-filtered lookup; there is no fixed first-100 account truncation.


## W4 H5P package lifecycle — implementation verified by CI #121

- Tutor can create an H5P draft and upload a raw .h5p package through the authenticated assignment-scoped API.
- The archive is size-limited, validated for archive safety and dependency closure, extracted into a staged storage directory, and committed atomically by checksum.
- Migration 005 adds version history with RLS; the current package pointer is updated only for the assigned Tutor/Admin. Replacement preserves previous version metadata.
- Student package assets are served only for published content in an active class and active enrollment.
- H5P publish is blocked until a validated package exists.
- CI integration covers upload, version replacement, checksum, package asset delivery and non-enrolled denial. The latest CI for these new changes must pass before this checklist is checked.
- H5P_STORAGE_DIR must be configured to a durable mounted path; Python 3 is required. No cloud object-storage provider or production volume has been selected/provisioned.
- Retention cleanup, provider adapter for object storage, real Lumi Desktop export certification, and host-specific durable volume provisioning remain external/remaining gates.


## W1 / W5 / W6 final engineering gates — CI #121 PASS

- Admin class assignment controls now perform role-filtered active-account search server-side for Tutor and Student selections.
- Automated authorization tests cover unauthenticated and wrong-role access across all three workspaces and H5P/password endpoints, plus cross-class boundaries.
- CI backup/restore test backs up PostgreSQL and the separate H5P storage volume, restores both into an isolated temporary database/path, verifies schema migration 005, RLS flags, runtime-role access and package checksums, then drops the temporary database.
- This does not establish production RPO/RTO, scheduled backups, cloud PITR, or production recovery authorization.


## Final exact-SHA engineering verification — 2026-12-24

**PASS — CI #121**

- Tested branch: `main`
- Tested HEAD: `0c96b610563109d1c53adc638ab2a5f2cc162d2f`
- Workflow: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51482654628
- Typecheck, H5P archive validation, H5P browser playback/xAPI, backend/API/database tests, role-workspace browser tests, PostgreSQL + H5P storage backup/restore, production build, production HTTP smoke, and local synthetic bootstrap all PASS on the same SHA.

### Internal engineering gates

- [x] W1 Admin/academic search, pagination, role-filtered assignment search, class/subject metadata and existing lifecycle flows.
- [x] W2 Tutor safe material preview and existing material/results workflows.
- [x] W3 Student activity launch tracking and progress history.
- [x] W4 H5P upload validation, safe extraction, checksum, version history and enrollment-gated playback.
- [x] W5 Route-family authentication/role denials, cross-class checks, password-change/session lifecycle and RLS coverage.
- [x] W6 Ephemeral database + H5P storage backup/restore, local bootstrap and production-shaped HTTP smoke.
- [x] W7 Retry/error/loading behavior, keyboard focus, active navigation and responsive/browser checks.

### Not certified by CI

Production persistent storage provisioning, cloud provider selection, H5P retention policy, genuine Lumi package compatibility, password recovery delivery, production backup/PITR/RPO/RTO, first Admin provisioning, owner UAT and deployment remain external/approval-gated. The application is engineering-validated at the tested SHA, but not yet production-certified.


---

## Canonical topology and finalization correction — 2026-12-24

This section is authoritative over historical test/deployment notes above.

- Sole code target: GitHub `koenbroto25/les-cadas-lms`, branch `main`.
- Sole database target: Neon `orange-sea-38609437`, database `les_cadas_lms`, existing Production `main` (`br-dawn-bird-bi6yp89z`).
- No additional Git branches, PR branches, forks, staging/preview deployments, local databases, ephemeral databases, temporary databases, or Neon branches are permitted for this project.
- Existing CI reports that used isolated/ephemeral PostgreSQL or temporary storage are historical automated-test evidence only. They do not prove Neon Production behavior and must not be repeated as a project workflow.
- Future CI must not provision, clone, migrate, seed, or write to any alternate database. Tests not safely expressible as pure unit/contract/static checks remain blocked pending an explicitly approved approach.
- Production migrations and data writes require explicit specific approval. Do not infer approval from this documentation update.

### Current evidence snapshot

| Check | Evidence | State |
|---|---|---|
| GitHub HEAD | `7ccaea645b4e1875756a087a4a97a3f84f019c4a` | Verified |
| CI #126 | SUCCESS on exact HEAD | CI-verified |
| Neon branch inventory | One branch only: default `main` | Verified read-only |
| Applied migrations | 001, 002, 003 only | Production Applied |
| `h5p_package_versions` | Missing (`to_regclass` returned NULL) | Production blocker |
| `h5p_packages`, `learning_materials` | Both currently zero rows | Verified read-only |

### Final-running blockers

- [ ] Review exact migration source and dependencies for H5P package versioning; obtain explicit approval before applying any Production migration.
- [ ] Resolve durable H5P package storage within the approved architecture.
- [ ] Fix xAPI event loss under concurrent/rapid answered events; preserve event idempotency.
- [ ] Normalize score comparisons or define a consistent raw/max score contract.
- [ ] Establish genuine Lumi export compatibility evidence; generated fixtures are not sufficient.
- [ ] Reconcile route/role/workspace security coverage and Production RLS evidence.
- [ ] Rework CI so it respects the single-repository/single-Production-database policy.
- [ ] Complete Admin/Tutor/Student acceptance and record exact evidence.


## Execution update — 2026-12-24

- Frontend H5P answered-event submission is now serialized in the browser; events are queued rather than discarded while another request is pending. Transient server/network failures are retried with the same event ID; validation/auth failures are not retried.
- Student progress and Tutor results now express best score as normalized percentage: `score_raw / score_max * 100`. Raw and maximum values remain preserved in each activity attempt.
- Migration 004 source was corrected: password change now deletes active session rows before writing audit metadata that says sessions were revoked. This source change is not applied to Neon Production.
- CI workflow was changed to remove its PostgreSQL service, alternate database URLs, temporary restore database, and local DB bootstrap. It now runs package validation, typecheck, frontend unit/browser tests, and build without provisioning a database.
- Backend database integration, production backup/restore, and DB-backed role workflow tests are not currently executed by CI. Their Production behavior remains unverified; do not infer a pass from prior historical CI runs.
- Latest repository commit at this update: `70297469f08e1414a068f77c16ed0f3a3dcfbd98`. Exact-SHA CI result has not yet been observed.
- Neon Production remains unchanged: only migrations 001–003 are recorded; `h5p_package_versions` is absent.


## Security and verification correction — 2026-12-24

- Migration 004 source now actually deletes the user's existing `app_sessions` rows after password change. It is **Implemented** in GitHub only; not **Production Applied**.
- Migration 005 is **not Production Applied**. Neon Production does not contain `h5p_package_versions`; H5P upload/versioning is blocked until explicit approval and application.
- Neon Production RLS catalog: 11 application tables enabled; `app_sessions` and `schema_migrations` disabled. The latter two remain documented architecture review items.
- xAPI event submissions are serialized client-side; student and Tutor best-score views use normalized percentage from raw/max. These changes require exact-SHA CI verification.
- Canonical CI no longer provisions PostgreSQL, temporary restore databases, or local bootstrap DBs. DB integration and backup/restore tests are therefore not part of the current CI workflow. They are **unverified**, not passed.
- At this checkpoint no GitHub Actions run was returned for the newest `main` SHA. An external Vercel status is not CI evidence and is not an approved deployment target.


## Six-workstream execution update — 2026-12-24

- Added a serial xAPI event queue and tests for event ordering, transient retry, 4xx non-retry, and duplicate event ID preservation.
- Added backend score normalization helper and tests for different max scores and invalid values.
- Added route-role contract tests for Admin, Teacher/Tutor, Student and xAPI student-only access.
- Audited the only GitHub workflow and backend scripts. Removed local DB bootstrap, demo seed, temporary restore DB and DB integration workflows/tests. CI now runs backend non-database tests.
- Production catalog revealed broad H5P package SELECT policy and direct runtime CRUD on `app_sessions` and `schema_migrations`. Migration 005 corrects H5P package/version visibility. Migration 007 isolates sessions and migration registry behind narrow functions. Both are implemented in GitHub only.
- Migration 004 was tightened to validate the current session hash, preserve the active session, revoke other sessions and write an audit event.
- Chosen durable storage design is Neon BYTEA archive + extracted asset rows in the same database; migration 006 is prepared. Production filesystem storage now fails closed. The database adapter remains to be implemented.
- Genuine Lumi Desktop export has not been provided; generated fixtures do not certify Lumi interoperability.
- Production remains unchanged: only migrations 001–003 applied.
- Current exact-SHA CI status must be read from GitHub Actions; do not count cancelled or historical CI runs as a pass.

## Production Migration 008 — 2026-12-24

- [x] User explicitly approved Migration 008.
- [x] Verified sole Neon Production branch/database identity before applying.
- [x] Applied migration 008 atomically; registry now records 001–008.
- [x] Verified reset-token table RLS and function execution grants.
- [x] Revoked direct runtime and PUBLIC access to reset-token table.
- [ ] Configure private Vercel Production `ADMIN_BOOTSTRAP_TOKEN` and complete first Admin registration through the site.
- [ ] Configure verified Resend sender, `RESEND_API_KEY`, and HTTPS `APP_BASE_URL`; test recovery delivery.
- [ ] Complete live Admin/Tutor/Student acceptance with authorized accounts.
- [ ] Reconfirm public `/api/health` and `/api/ready` from an operator browser.
- [ ] Test a genuine Lumi export/import/playback; fixture playback is not certification.
- Wave 2 remains open until all external acceptance items above have evidence.


---

## Latest implementation status — 2026-12-25

This entry supersedes older CI snapshots above for the current code state.

- Starting main SHA: `b10af63ee00031738de2d53deee79fd3d6951274`.
- Current code SHA at this update: `6ab654461c37f8991b7162f82cdf02ad7fd60aaa`.
- Mantine v8 dependencies and provider/theme are implemented. Login uses Mantine TextInput, PasswordInput, Paper, Stack, Button, and Anchor.
- The official logo blob from repository root is reused at `frontend/public/brand/CADAS Cara Cerdas Logo-1.png`; login, Admin portal, sidebar, and loading view use a shared BrandLogo component.
- CI #255 failed on an obsolete import; CI #256 then failed because Mantine's password visibility button did not preserve the existing Indonesian accessible labels. Both issues were fixed in later commits. CI #259 is queued/pending on the current code SHA; do not treat it as a pass.
- No database-backed CI or alternate database was used. Current workflow remains DB-free and uses fixture/mock data only for H5P browser behavior.
- No Neon Production mutation, secret access, Admin provisioning, deployment, or DNS change occurred.
- Browser coverage now asserts the exact CADAS logo path, image load (`naturalWidth > 0`), Mantine login card visibility, and password visibility labels. Mantine implementation remains IN PROGRESS until CI #259 passes and responsive review/role-workspace regression evidence is reviewed.
- Admin/Tutor/Student workflows, H5P storage, xAPI, authorization, and external acceptance remain subject to the canonical gates in the Master Roadmap Section 13.


## Current CI checkpoint — 2026-12-25

- Run #290 (51692180648), SHA `d8514b26dfccf5107a9ad96eea4db77eeb94498c`: FAILURE. Root cause: Tutor preview test regex expected spaces around SQL equality; implementation query omitted spaces. 41/42 backend contract tests passed; typecheck passed; subsequent steps skipped.
- Fix committed on main as `7010fa57bba855133ec682f83c56aebd60d20eb9`, making the SQL equality assertion whitespace-tolerant.
- Run #291 (51692864911) on the exact fix SHA was IN_PROGRESS at the time of this note. This is not a PASS; verify all steps to completion before release readiness.

## Next product marathon
- P0: Lumi H5P authoring editor/server, libraries/content types, create/edit/draft/autosave, media, preview, import/export, validation, versioning, publish, and player/xAPI lifecycle.
- P1: complete Mantine role UX for Owner, Admin LES, Tutor, Student and Parent/Guardian; responsive, accessible, consistent loading/empty/error/success states.
- P2: security and role isolation, package safety, xAPI idempotency, regression, accessibility, observability, documentation and exact-SHA CI closure.
- Parallel lanes: (A) CI; (B) Lumi backend/editor; (C) Mantine role shell; (D) H5P workflow; (E) security/accessibility; (F) integration acceptance. Avoid overlapping file ownership.
- Deployment and Neon Production changes remain approval-gated. Genuine Lumi export UAT is after dashboard access; do not ask for exports before that.


## Wave 1 verification update — 2026-12-25 (CI #302)

- Verified main HEAD: `ebc902844ede019dcf54165107b909a832af8701`; GitHub Actions CI #302 / run `51702009622` is **SUCCESS** on this exact SHA.
- CI stages all passed: H5P fixture/archive safety, dependency install, workspace typecheck, backend build + 43 pure contract tests, frontend unit tests, H5P browser playback + mocked xAPI forwarding, and production build.
- The recent H5P upload contract regression is closed: API returns `validation.status: 'valid'`; metadata is sourced from the persisted upload result; the stale test assertion now checks `uploaded.metadata`.
- Current code includes Tutor H5P upload, structured validation summary, draft preview, read-only version history, publish gate, Student published/enrolled playback, and xAPI/mock browser coverage. CI evidence is synthetic/fixture-backed, not genuine Lumi interoperability or Production DB evidence.
- **Wave 1 is NOT 100% complete.** Remaining acceptance work: (1) integrate and verify a genuine Lumi authoring workflow or document the agreed Lumi Desktop import/export boundary; no Lumi authoring/editor package is currently integrated, (2) genuine Lumi package compatibility matrix after the dashboard is accessible, (3) reconcile Owner/Admin LES/Tutor/Student/Parent requirements with legacy admin/teacher/student roles, (4) complete security review of all route families and runtime/storage retention/failure handling, (5) verify actual Production schema/storage configuration only under the existing read-only/approval rules, and (6) product UAT on an accessible approved deployment.
- Do not claim real Lumi compatibility from synthetic `H5P.LesCadasQuiz` fixtures. Do not request Lumi exports before the dashboard is accessible. Do not deploy, mutate Neon Production, apply migrations, provision accounts, or change DNS without explicit operator approval.
- Next execution priority: close code-only role/security/runtime gaps with DB-free tests; keep role migration as a proposal until explicit approval; then update this document set and wait for CI on the exact resulting SHA. Genuine Lumi interoperability and deployed product UAT remain acceptance gates, not silently waived items.


## Exact latest code baseline — 2026-12-25 (CI #308)

- Latest verified code SHA: `b50b3215b836ec6bf3e9a9e29e0b25d1c512b747`.
- CI #308 / run `51720750831`: PASS on exact SHA. Fixture validation, workspace install, Playwright Chromium, all-workspace typecheck, backend contract tests, frontend unit tests, browser H5P/xAPI mocked flow, and production build all passed.
- Latest code change: H5P package uploads are restricted to draft materials with a second status check under row lock; published/archived package replacement returns 409 and is hidden in Tutor UI.
- This is not Neon Production, real Lumi export, or human UAT evidence.

## Wave 1 / Wave 2 / Wave 3 gate separation

- Wave 1: IN PROGRESS. Latest CI regression is closed; genuine Lumi, role architecture, full runtime/accessibility/security review, Production migration/storage readiness, and approved product acceptance remain open.
- Wave 2: IN PROGRESS. Source adapter exists for Neon BYTEA archive/assets, but Migration 006 Production application, operational retention/recovery and live role/RLS acceptance are not certified.
- Wave 3: OPEN / IN PROGRESS. Owner/Admin/Tutor/Student/Parent role architecture, full Mantine workspace migration, Student continuity and Parent linked-student access remain implementation work.
- See `docs/WAVE2_WAVE3_EXECUTION_PLAN.md` for workstream order and acceptance criteria.

No Production schema/data/grant/RLS change, migration execution, first Owner/Admin provisioning, deployment or DNS action is authorized by these status updates.


## Exact-SHA checkpoint — 2026-12-25 (CI #311)

- CI #310 failed on two incorrect expected route counts; this was corrected to 13 Learning routes and 37 total route declarations.
- CI #311 SUCCESS on exact SHA `adffaf5db9bd2ab689016796fdc59a0b200c1e7d`; all stages passed including typecheck, backend/frontend tests, H5P browser playback/xAPI mock and production build.
- New commit `50a4867df2ee21f3fb88361faa2861f7903262e8` adds role contract proposal, H5P storage reconciliation, source-level SQL scope assertions and route matrix correction. CI on this new SHA is pending; do not label it validated yet.
- Batch A route inventory is corrected. Query scope assertions are source-level only; dynamic cross-user negative authorization tests remain unverified.
- Wave 1/2/3 remain IN PROGRESS. H5P lifecycle teardown/remount, storage retention/orphan recovery, live migration/RLS, full Mantine dashboard migration, genuine Lumi package acceptance and deployment/UAT remain open.
- No Neon Production access/mutation, migration, bootstrap, deployment, hosting or DNS action occurred.

## Finalization marathon — current verified status (2026-12-25)

Exact-SHA baseline: 802a8244da287e3c4b1c81e52fde528eac37e407
CI: #317 / run 51726800561 — SUCCESS (https://github.com/koenbroto25/les-cadas-lms/actions/runs/51726800561).

- [x] H5P fixture/archive validation.
- [x] Workspace dependency installation and Chromium setup.
- [x] All-workspace typecheck.
- [x] Backend pure contract tests, including route inventory and SQL source-scope contracts.
- [x] Frontend unit tests.
- [x] H5P fixture playback and mocked xAPI forwarding.
- [x] Production build.
- [ ] Independent route-by-route Admin authorization/query audit and expanded negative tests.
- [ ] H5P multi-instance, destroy/remount, failed-load recovery and complete event listener/resource cleanup.
- [ ] Package orphan detection, reference-aware retention and checksum-verified recovery tooling.
- [ ] Expanded xAPI replay/conflict/order tests and progress projection invariants.
- [ ] Mantine migration of Admin, Tutor and Student dashboard/workspaces.
- [ ] Tutor/Student end-to-end workflow hardening and accessibility regression.
- [ ] Exact-SHA CI after the remaining implementation changes.
- [ ] Genuine Lumi Desktop package compatibility acceptance after dashboard is accessible.
- [ ] Approved Production operations and deployment; these remain explicit operator approval gates.

Current disposition: engineering baseline is green, but application finalization is IN PROGRESS. CI #317 uses synthetic fixtures and mocked APIs. It is not a production database test, genuine Lumi certification, human UAT, or deployment.


---

## Authoritative CI and H5P storage correction — 2026-12-26

This note supersedes historical statements in this file that describe disposable PostgreSQL migration or backup/restore tests as an acceptable current CI workflow.

- The project permits only the existing Neon Production default branch `main`; CI must not provision PostgreSQL services/containers, local/ephemeral/temporary databases, database roles, or database credentials, and must not execute migrations.
- The CI workflow was corrected to run fixture/archive validation, typecheck, pure backend contract tests, frontend unit tests, mocked browser journeys, and production build only. A dedicated regression test prevents alternate-database provisioning from returning unnoticed.
- The Neon H5P storage adapter persists package archives and extracted assets in PostgreSQL BYTEA rows. Asset reads now recompute SHA-256 and fail closed on mismatch.
- A successful source/CI run does not prove Neon Production schema readiness, backup coverage, PITR, restore, RPO/RTO, or live package delivery. Those remain read-only evidence/explicit-approval gates; do not create an alternate database to simulate restore.
- H5P content is currently served from the application origin. Dedicated active-content isolation review remains P0 before production acceptance; authorization and `nosniff` headers alone are not sufficient proof.
- Genuine Lumi Desktop export testing remains after the approved dashboard is accessible. Do not request exports before that point.
- No Neon Production migration, grant/RLS/schema/data mutation, credential read, account provisioning, or deployment is authorized by this documentation update.

Current disposition: **IN PROGRESS / NOT READY**.

- Student H5P asset responses use `Cache-Control: private, no-store`; a regression contract protects against browser cache reuse after account/enrollment changes. Neon asset reads recompute and verify SHA-256 before serving bytes.


---

## P0/P1 closeout reconciliation — 2026-12-26

This section is authoritative for the current post-CI #705 checkpoint and supersedes older historical statements above.

### Verified in source / CI
- [x] Current CI #705 is SUCCESS on documentation SHA `944907498b6db16b97783ce414a6e479ccbe2f48`; its job completed all listed workflow steps.
- [x] CI #704 is SUCCESS on exact implementation SHA `9cb86a638e5624d4d3a57af8478a3b37234d5b40`.
- [x] Canonical CI does not provision a database, read credentials, or execute migrations.
- [x] Neon H5P asset reads verify SHA-256 and fail closed; Student asset responses use `private, no-store`.
- [x] Report-only reconciliation and retention planning are implemented and have deterministic unit contracts. Scanner checks PostgreSQL read-only mode before querying tables.
- [x] H5P player uses iframe embed mode and validates origin plus exact frame source for xAPI messages; unmount removes the parent listener and frame.
- [x] Automated accessibility/browser checks exist for role workspaces; they are not manual accessibility acceptance.

### Still OPEN — release blockers
- [ ] Active-content isolation: same-origin iframe execution is not a sufficient security boundary for untrusted uploaded H5P JavaScript. Requires separate content origin / independently verified isolation before production.
- [ ] Neon Production backup coverage, PITR, restore, RPO/RTO and a recovery exercise: not evidenced.
- [ ] Production schema/storage reconciliation: scanner not run against Production; no Production query is authorized by this checklist.
- [ ] Live Admin/Tutor/Student UAT and PostgreSQL/RLS integration evidence: not established by mocked browser tests.
- [ ] Manual keyboard, NVDA/VoiceOver, and real-device accessibility review: pending approved review environment.
- [ ] Genuine Lumi Desktop package interoperability: deferred until dashboard access; do not request exports beforehand.

### Operational restrictions
No alternate database/branch, disposable PostgreSQL, migration, Neon Production query/mutation, credential access, account provisioning, deployment, hosting or DNS change. Any Production read or recovery exercise requires a separately approved procedure.

**Disposition: IN PROGRESS — NOT READY.** CI green validates the tested source/fixtures/mocks only; it does not certify Production or user acceptance.


## Current readiness reconciliation — 2026-12-26

- Application status: **IN PROGRESS — NOT READY**. Master Roadmap Section 13.60 is authoritative.
- Tutor preview and Student asset delivery currently fail closed (503); H5P publication returns 409 until isolated content origin is ready. Historical implementation checkboxes do not mean the end-to-end H5P workflow is currently available.
- Read-only Production inspection found zero H5P packages/blobs/versions/assets/materials and eight schema migration records. No writes or migrations occurred.
- Neon BYTEA remains the initial storage architecture. Neon Object Storage has no bucket and is unused by the reviewed app source.
- Six-hour history-retention metadata and no listed snapshots do not establish tested backup/restore or RPO/RTO. Recovery remains unverified.
- Current approval: Neon read-only; H5P isolation design-only; deployment no. No paid hosting/domain/storage trial is approved.


---

## One-session readiness reconciliation — 2026-12-27

### Completed at repository/source level
- [x] Owner, Admin LES, Tutor, Student, Guardian and Finance source routes/workspaces reviewed against available role and route contracts.
- [x] API error logging is sanitized; session tokens are hashed at rest, session cookie is HttpOnly, mutation origin guard and endpoint rate limits are present.
- [x] Runtime DB context uses the non-BYPASSRLS runtime role and transaction-local identity; migration/source contracts protect intended policies and grants.
- [x] H5P archive validation/extraction, metadata, immutable BYTEA package storage, SHA-256 verification, report-only reconciliation and recovery checks exist.
- [x] xAPI retry/replay/idempotency, logical attempt continuity, fixture-backed contentUserData resume and player teardown/remount have automated coverage.
- [x] Mantine role UI and targeted accessibility/browser automation exist.
- [x] Migration safety and CI database policy are guarded; canonical CI does not provision a second database or execute migrations.
- [x] CI #934 passed Linux and Windows on exact SHA 9a5a66fa5ecd523cb7e5a3c4d7b16c96e8beea7b.

### Not complete — actual release gates
- [ ] Isolated H5P content origin, cookie isolation and restrictive browser policy. Keep preview, publish and Student asset delivery fail-closed.
- [ ] Live PostgreSQL session, RLS, grants, transaction rollback, lock/concurrency and cross-role isolation verification.
- [ ] Explicitly approved migration application and Production schema/storage reconciliation.
- [ ] Verified backup coverage, PITR, restore, RPO/RTO and authorized recovery exercise.
- [ ] Approved Vercel deployment/preview and live browser access.
- [ ] Human role UAT for all workspaces, manual keyboard/screen-reader and real-device accessibility review.
- [ ] Genuine Lumi package interoperability acceptance after Tutor UX is accessible.

CI #934 evidence: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51999415369. The documentation commit that adds this reconciliation requires its own CI run on the exact resulting SHA.

Only GitHub main is used. No alternate branch/database, Vercel deployment, Neon Production query/migration/mutation, credential access, bootstrap, hosting or DNS operation is performed. Do not request Lumi exports before Tutor UX is accessible.

**Disposition: SOURCE/CI BASELINE GREEN; PRODUCT RELEASE IN PROGRESS / NOT READY.**
