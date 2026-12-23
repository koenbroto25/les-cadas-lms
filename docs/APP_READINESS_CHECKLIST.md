# LES CADAS LMS — Application Engineering Readiness

**Purpose:** finish the application before asking the owner to review it. Manual UAT is deliberately deferred until a runnable review environment is available. Deployment and production database operations require separate explicit approval.

## Current verified automated baseline

- CI #95: SUCCESS on `328f4d6dc73171fe61cd8463e21dfaa6b8250108` (documentation-only closeout); latest code-bearing CI #94 remains `5495b41bdc2381b0da435c27707819a0de611f9c`.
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
- [~] Core status lifecycle: user activate/deactivate and Admin-assisted password reset, class activate/deactivate, and subject activate/deactivate are implemented with audit events and CI integration coverage. Class/subject metadata editing, Tutor assignment removal, Student enrollment status transitions, and bulk lifecycle management remain open.
- [ ] Add pagination/search/filter for large lists and avoid silently truncating at 200 records.
- [ ] Add dashboard loading, empty, partial-failure and retry states for all roles.

### B. Learning content lifecycle
- [x] Text/link/video material draft and publish baseline.
- [x] H5P standalone runtime and xAPI progress ingestion for approved fixtures.
- [ ] Complete material edit/archive/reorder and safe content preview.
- [ ] Add file/material metadata and controlled delivery.
- [ ] Add H5P package upload, validation, private storage, versioning, authorized playback, deletion/retention lifecycle.
- [ ] Verify package dependency closure and unsupported library handling.
- [ ] Add integration tests for upload, checksum, authorization, replacement, failure recovery and cleanup.

### C. Security and data integrity
- [x] Session hashing, HttpOnly cookie, login rate limit, Origin mutation guard.
- [x] Transaction-local RLS identity context and role-scoped query pattern.
- [x] xAPI actor identity derived from authenticated session; duplicate event protection.
- [ ] Audit every API route against role matrix and RLS policies.
- [ ] Add automated API authorization matrix (unauthenticated, wrong role, same class, cross class).
- [ ] Add password reset/change and session revocation flows.
- [ ] Add structured audit trail coverage for all mutations.
- [ ] Add security headers, request size limits and production error/log redaction checks.

### D. Runtime and operational readiness
- [x] Node.js 22/npm workspace local development scripts.
- [x] Backend health and database readiness endpoints.
- [x] Add local PostgreSQL bootstrap for migrations 001–003, restricted to localhost and `_dev`/`_test` database names; add synthetic Admin/Tutor/Student seed. Guard tests pass in CI #91; end-to-end bootstrap, seed, role login, role-scoped API, and forbidden-role API checks are added to CI #92.
- [ ] Add a single documented command to start frontend + backend and clear shutdown instructions.
- [ ] Add runtime configuration validation and startup failure messages for missing secrets.
- [ ] Verify production build can be served by the backend or a documented same-origin reverse proxy.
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
