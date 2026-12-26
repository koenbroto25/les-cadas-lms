# Wave 2 external acceptance runbook

> **Current operating baseline — 2026-12-26.** The authoritative live status is [Master Roadmap](ROADMAP.md). Only GitHub branch `main` is permitted. Before this documentation sync, main was `85c652efedfddb4b5461f752bc74e2e01d082e6c`, CI #717 PASS (documentation/static/browser/typecheck/build); latest code-bearing SHA was `dc9daf5ee90823fe8af549b1a56308d6c948575e`, CI #715 PASS. Approved scope: Neon Production **read-only**, H5P isolation **design-only**, deployment **not approved**. No Production mutation/migration/credential read, DNS/hosting provisioning, paid trial, or new branch is authorized. H5P preview, Student asset delivery, and publication remain fail-closed pending isolated content-origin implementation. Synthetic fixtures are not genuine Lumi or live Production evidence. Historical records below remain historical.


**Purpose:** close the remaining Wave 2 gates with reproducible evidence. A green CI run alone does not complete Wave 2.

## 1. Responsive browser matrix

- [x] Add Playwright checks for Admin, Tutor, and Student at 375×812, 768×1024, and 1440×900.
- [x] CI #85 passed on exact SHA `bec2e4b0cfc8fd82cb15faf1d800f3f19fda3484`: 14/14 browser tests, including all nine responsive role/viewport cases. [Workflow run](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51378046429).
- [DEFERRED] Human review of screenshots at all three viewports; inspect keyboard focus, tab order, labels, contrast, table overflow, and touch target usability. Perform only after the application is complete and an owner-accessible review environment exists, and only when the owner asks to begin review.
- Evidence: CI run URL + screenshots + reviewer/date + issue list.

## 2. Real Lumi Desktop export compatibility

Required input: at least one genuine package exported by the currently supported Lumi Desktop version, plus its intended content type(s). Do not fabricate a Lumi package or claim compatibility based on repository fixtures.

- [ ] Record Lumi Desktop version, export date, package title, language, main library, all preloaded dependencies and versions.
- [ ] Run the archive validator and record checksum, file count, uncompressed size, and dependency closure.
- [ ] Load the exact package in the pinned H5P Standalone runtime in a browser.
- [ ] Exercise supported interactions and observe the actual xAPI events.
- [ ] Verify event authorization, server-derived learner identity, persistence, retry/idempotency, and progress projection against the integration environment.
- [ ] Record unsupported libraries/content types and reject them explicitly at upload time.
- Evidence: package SHA-256, sanitized manifest/dependency report, browser test output, xAPI assertion, and compatibility decision. Never commit private/student content.

## 3. Durable private H5P package storage — Neon BYTEA baseline

Current decision: retain the existing Neon PostgreSQL BYTEA archive/asset adapter as the initial storage design. Read-only Production inspection on 2026-12-26 found the H5P tables present but empty; Neon Object Storage has no bucket and is not used by the reviewed application source. Production H5P delivery remains fail-closed pending isolated content-origin implementation.

- [ ] Verify the existing BYTEA adapter against the approved Production schema only after separate explicit write/migration approval; current scope is read-only and does not permit this.
- [ ] Preserve archive/asset checksums, immutable version keys, path/MIME/size validation, and report-only orphan/recovery checks.
- [ ] Do not provision a separate object-storage provider or bucket unless a later owner-approved capacity/cost decision changes ADR-006.
- [ ] Integrate authenticated Admin/Tutor upload with strict size/file-count/compression-ratio limits and full archive validation before storage.
- [ ] Enforce class assignment and material publication/enrollment authorization before package delivery.
- [ ] Serve package assets only from the approved isolated content origin using short-lived read-only capabilities; never expose the LMS session cookie or use same-origin delivery as the isolation boundary.
- [ ] Add integration tests for malformed archives, unauthorized uploader, cross-class access, package replacement/versioning, checksum mismatch, object-store outage, and cleanup.
- [ ] Verify a full upload → private storage → authorized playback → xAPI persistence round trip.
- Evidence: provider configuration review (secrets redacted), object ACL proof, package checksum round-trip, integration test report, and access-denial tests.

**Safety gate:** do not enable H5P upload or accept student packages until every storage/security test above passes. Local filesystem storage is not accepted as production persistence unless the selected host explicitly guarantees durable private volumes and backup.

## 4. Neon production runtime smoke

- [ ] Confirm the target is LES CADAS project `orange-sea-38609437`, database `les_cadas_lms`, existing branch `main` only.
- [ ] Confirm runtime secret points to the least-privilege runtime role; never print credentials.
- [ ] Run read-only health/readiness and schema/version checks first.
- [ ] Use only an explicitly approved synthetic account or existing authorized test account; never create real student records as test fixtures.
- [ ] Exercise login, `/api/auth/me`, logout, and role-scoped read-only Admin/Tutor/Student queries.
- [ ] If a write test is explicitly approved, use a clearly tagged synthetic record in a transaction with verified cleanup; otherwise mark persistence write smoke as NOT RUN.
- [ ] Confirm logs contain no password, session token, DATABASE_URL, or student PII.
- Evidence: timestamp, target project/database/branch (no connection string), endpoint statuses, role checks, and cleanup counts.

## 5. First Admin bootstrap

- [ ] Confirm the intended Admin's name and email with the owner through a secure channel.
- [ ] Obtain explicit one-time approval to create the first production Admin.
- [ ] Verify no Admin exists and confirm the database target is the existing production `main`.
- [ ] Run the existing guarded `npm run provision:first-admin --workspace backend` with privileged one-time environment variables and `--confirm-production` guard; do not pass secrets in chat or commit them.
- [ ] Verify login and role via `/api/auth/me`; remove bootstrap environment variables immediately.
- Evidence: redacted command audit, successful login check, no secret values.

## 6. Hosting readiness and deployment

- [ ] Select a Node.js 22 host after comparing always-on behavior, memory, logs, secrets, HTTPS, same-origin routing, backup, and monthly cost.
- [ ] Provision a non-production deployment only after explicit approval; confirm the host does not require a forbidden extra Neon branch.
- [ ] Configure backend-only DATABASE_URL and storage credentials in host secret manager.
- [ ] Verify build/start, health/readiness, HTTPS Origin guard, cookie Secure behavior, and Neon connectivity.
- [ ] Run the role workflow smoke and H5P package round trip against the candidate host.
- [ ] Obtain explicit production deployment approval before publishing or changing DNS.
- Evidence: host/service identifiers, configuration checklist with secrets redacted, smoke results, rollback plan, and approval record.

## 7. Wave 2 completion rule

Application engineering readiness is **100% PASS** only when all code, security, automated test, storage, and operational-readiness criteria below pass. Manual UAT and deployment are separate later owner-controlled stages. For the application-finalization phase:
1. Exact-SHA CI is green, including all responsive browser cases.
2. Manual UX/UAT is a post-readiness owner review, not a prerequisite for engineering completion or a task to request before the app is runnable.
3. At least one genuine Lumi Desktop export is verified end-to-end; unsupported content types are documented.
4. Private durable H5P storage passes authorization, checksum, and lifecycle tests.
5. Neon production runtime smoke passes without exposing credentials or using unsanctioned production writes.
6. First Admin bootstrap is completed and login verified, if this is the first live launch.
7. Local/staging startup and operational runbook are complete. Hosting selection/deployment remain a later owner-approved stage.

If any external prerequisite is unavailable, keep the gate BLOCKED/NOT RUN. Do not convert missing evidence into PASS.


## Latest CI baseline

- CI #86 SUCCESS on exact documentation SHA `7a976756ab57f5748b9c314be98a302cb253b16a`.
- 14/14 browser tests and 19/19 backend tests passed; typecheck, H5P archive validation, browser playback/xAPI, and production build passed.
- Remaining external sections above are still required for Wave 2 completion; this runbook intentionally does not mark them complete.


## Owner sequencing decision — application first, manual review later

- Manual UAT is **DEFERRED**, not a blocker for the current application-finalization phase.
- Do not ask the owner to review an application that has not yet been made runnable and available to them.
- Current work should close all implementation gaps that can be resolved within repository code and automated CI: role workflows, CRUD, content authoring/management, secure H5P package handling, data persistence, authorization, and run/start configuration.
- Once engineering readiness is proven, prepare a local or staging review package with exact startup steps and safe test-account instructions. Do not deploy or provision a production Admin without explicit approval.
- The owner will initiate manual review after they have access to the runnable application.


## 8. Current owner-approved scope — 2026-12-26

- Neon Production: read-only only. No migrations, schema/data/grant/RLS changes, credential reads, account provisioning, or write smoke tests.
- H5P isolation: design-only. Domain/provider/DNS/service provisioning and implementation are not authorized by this scope.
- Deployment: not approved. No hosting or DNS changes.
- No hosting budget has been approved; hosting remains research-only. Do not incur paid trial costs.
- Master Roadmap Section 13.60 is authoritative for current facts and exact CI evidence.
