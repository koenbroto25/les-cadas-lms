# LES CADAS LMS — Application Engineering Readiness

**Purpose:** finish the application before asking the owner to review it. Manual UAT is deliberately deferred until a runnable review environment is available. Deployment and production database operations require separate explicit approval.

## Current verified automated baseline

- CI #106: SUCCESS on exact code SHA `66f61d98eb4e2976b331e12d888e794e5fc43f14`; latest completed run includes Tutor material lifecycle, Admin assignment/enrollment lifecycle, runtime config/startup, PostgreSQL integration, H5P browser checks, and production build.
- Browser tests: 14/14 PASS, including Admin/Tutor/Student responsive checks at mobile, tablet, desktop.
- Backend tests: 19/19 PASS, including ephemeral PostgreSQL integration.
- Typecheck, H5P fixture validation, xAPI browser playback, production build: PASS.

## Engineering workstreams

### A. Role workflows and dashboard data
- [x] Authentication and role-based navigation.
- [x] Admin user/class/subject management baseline.
- [x] Tutor assigned classes, roster, materials, results baseline.
- [x] Student enrolled classes, published materials, progress baseline.
- [x] Responsive viewport automation.
- [x] Replace static role dashboard KPI placeholders with live authenticated API metrics.
- [~] Core status lifecycle: user activate/deactivate and Admin-assisted password reset, class activate/deactivate, subject activate/deactivate, Tutor assignment removal, and Student enrollment active/suspended/completed transitions are implemented with audit events and exact-SHA CI integration coverage. Class/subject metadata editing and bulk lifecycle management remain open.
- [ ] Add pagination/search/filter for large lists and avoid silently truncating at 200 records.
- [ ] Add dashboard loading, empty, partial-failure and retry states for all roles.

### B. Learning content lifecycle
- [x] Text/link/video material draft and publish baseline.
- [x] H5P standalone runtime and xAPI progress ingestion for approved fixtures.
- [~] Tutor material edit/archive/reorder is implemented with teacher-scoped API, sort-order validation, audit events, Student visibility regression, PostgreSQL integration, and browser coverage (CI #101/#106). Safe content preview remains open.
- [ ] Add file/material metadata and controlled delivery.
- [ ] Add H5P package upload, validation, private storage, versioning, authorized playback, deletion/retention lifecycle.
- [ ] Verify package dependency closure and unsupported library handling.
- [ ] Add integration tests for upload, checksum, authorization, replacement, failure recovery and cleanup.

### C. Security and data integrity
- [x] Session hashing, HttpOnly cookie, login rate limit, Origin mutation guard.
- [x] Transaction-local RLS identity context and role-scoped query pattern.
- [x] xAPI actor identity derived from authenticated session; duplicate event protection.
- [~] Admin/Tutor role gates and RLS-backed lifecycle routes are covered by negative-role integration checks; a complete route-by-route audit against the role matrix and RLS policies remains open.
- [~] Negative tests cover Student-to-Admin and Tutor-to-Admin denials plus Tutor class-boundary visibility; the complete unauthenticated/wrong-role/same-class/cross-class matrix for every API route remains open.
- [ ] Add password reset/change and session revocation flows.
- [~] Audit events now cover material updates, Tutor unassignment, and enrollment status changes in addition to prior Admin user/class/subject mutations; audit coverage for every mutation endpoint remains open.
- [ ] Add security headers, request size limits and production error/log redaction checks.

### D. Runtime and operational readiness
- [x] Node.js 22/npm workspace local development scripts.
- [x] Backend health and database readiness endpoints.
- [x] Add local PostgreSQL bootstrap for migrations 001–003, restricted to localhost and `_dev`/`_test` database names; add synthetic Admin/Tutor/Student seed. Guard tests pass in CI #91; end-to-end bootstrap, seed, role login, role-scoped API, and forbidden-role API checks are added to CI #92.
- [x] Root `npm run dev` starts frontend and backend together and coordinates Ctrl+C/child shutdown; README documents the command.
- [x] Runtime config validates PORT range and PostgreSQL DATABASE_URL format; production startup requires DATABASE_URL. Unit tests cover missing/invalid config.
- [~] Production backend serves `frontend/dist` and API from one origin; frontend/backend builds pass CI #106. A process-level production server startup/HTTP smoke remains open.
- [x] Add synthetic local demo seed for Admin/Tutor/Student, one class, assignment, enrollment, subject, and published material; guarded to localhost and `_dev`/`_test` DB names. README documents usage. Runtime smoke after operator prepares a local PostgreSQL instance remains to be executed.
- [x] Add CI coverage for local bootstrap, synthetic role login, role-scoped class/roster/material APIs, and forbidden-role access against isolated ephemeral PostgreSQL. A separate process-level production-server startup smoke remains open.
- [ ] Document backup/restore and migration rollback strategy.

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

- Admin-assisted password reset is implemented in backend and Admin UI; password hashing, session revocation, and audit metadata have integration regression coverage pending the next exact-SHA CI.
- Self-service password change, password recovery/reset token delivery, and forced password rotation are still open; do not mark the complete password lifecycle done yet.


## Admin lifecycle extension

- Class activate/deactivate API and UI implemented with audit events; automated PostgreSQL integration assertions added.
- Subject activate/deactivate API and UI implemented with audit events; automated PostgreSQL integration assertions added.
- Assignment removal, enrollment suspend/reactivate/complete, editable names/descriptions, and list pagination/search remain open pending implementation and evidence.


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
- W1–W7 remain implementation workstreams. No open item is complete solely from a plan or documentation update.
- Engineering readiness remains OPEN until H5P package lifecycle, route authorization, self-service credential lifecycle, scalable list UX, operational recovery, role UX and exact-SHA CI gates have evidence.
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
- Search and pagination are wired into the Admin management screens. The class assignment selector currently loads the first 100 active accounts; expanding that selector to server-side role-filtered lookup remains a follow-up if the account catalogue exceeds 100 entries.


## W4 H5P package lifecycle — implementation added, exact-SHA CI pending

- Tutor can create an H5P draft and upload a raw .h5p package through the authenticated assignment-scoped API.
- The archive is size-limited, validated for archive safety and dependency closure, extracted into a staged storage directory, and committed atomically by checksum.
- Migration 005 adds version history with RLS; the current package pointer is updated only for the assigned Tutor/Admin. Replacement preserves previous version metadata.
- Student package assets are served only for published content in an active class and active enrollment.
- H5P publish is blocked until a validated package exists.
- CI integration covers upload, version replacement, checksum, package asset delivery and non-enrolled denial. The latest CI for these new changes must pass before this checklist is checked.
- H5P_STORAGE_DIR must be configured to a durable mounted path; Python 3 is required. No cloud object-storage provider or production volume has been selected/provisioned.
- Retention cleanup, provider adapter for object storage, real Lumi Desktop export certification, and host-specific durable volume provisioning remain external/remaining gates.


## W1 / W5 / W6 final engineering gates — implementation added, CI pending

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
