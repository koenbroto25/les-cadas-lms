# Wave 2 Acceptance Evidence

> **Current-status reconciliation — 2026-12-26.** This document preserves historical implementation/evidence entries; older status statements are not the live project state. Current authority: [Master Roadmap Section 13.60](ROADMAP.md). Main baseline before documentation sync: `85c652efedfddb4b5461f752bc74e2e01d082e6c`, CI #717 PASS; latest code-bearing SHA `dc9daf5ee90823fe8af549b1a56308d6c948575e`, CI #715 PASS. Approved scope: Neon Production read-only, H5P isolation design-only, deployment prohibited. H5P preview, Student asset delivery and publication remain fail-closed until isolated content origin implementation and security acceptance. No paid hosting/domain/storage trial or DNS/service provisioning is approved. Synthetic fixtures are not genuine Lumi or live Production evidence.


**Current status: CORE ENGINEERING PASS / PRODUCTION ACCEPTANCE GATED.** CI #121 passes on exact SHA `0c96b610563109d1c53adc638ab2a5f2cc162d2f`. Manual owner UAT, production storage/operations, real Lumi exports, first Admin provisioning and deployment remain open.

**Latest verified baseline:** CI #121 SUCCESS on exact code SHA `0c96b610563109d1c53adc638ab2a5f2cc162d2f` ([workflow run](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51482654628)). CI #121 completed fixture validation, typecheck, H5P browser/xAPI, backend and PostgreSQL integration, role-workspace browser tests, PostgreSQL + H5P storage backup/restore, production build, production HTTP smoke, and local synthetic bootstrap. CI #122 also passed on the subsequent documentation commit. Historical CI #75/#81 evidence below is retained as dated history.
**Environment boundary:** PostgreSQL integration and restore tests used ephemeral GitHub Actions PostgreSQL with synthetic accounts. No Neon production test data, production migration, first Admin bootstrap, or deployment was performed.

| Acceptance criterion | Status | Evidence / boundary |
|---|---|---|
| Admin create user, create class, assign Tutor, enroll Student | PASS — automated integration | `backend/test/database-integration.test.cjs`; authenticated Admin API exercised against ephemeral PostgreSQL. |
| Admin subject catalogue and class-subject mapping | PASS — automated integration | CI creates subject and maps it to class with assigned lead Tutor. |
| Admin user/class/subject workspace screens | PASS — browser smoke | Playwright role-workspaces test; mocked API responses; verifies navigation and visible screens, not live DB UAT. |
| Tutor assigned-class roster and class boundary | PASS — automated integration | Assigned Tutor sees enrolled student in own class and no students in another Tutor's class. |
| Tutor create/publish material | PASS — automated integration | Authenticated Tutor creates a published text material; assignment-scoped API exercised. |
| Tutor classes, roster, materials and results screens | PASS — browser smoke | Playwright role-workspaces test; mocked API responses; manual UAT remains open. |
| Student enrolled classes and published materials | PASS — automated integration | Student sees only enrolled class and published enrolled materials in ephemeral PostgreSQL test. |
| Student class/material/progress workspace screens | PASS — browser smoke | Playwright role-workspaces test; mocked API responses. |
| Student progress API after activity | PASS — automated integration | Progress record and attempt count verified after xAPI ingestion. |
| H5P archive structure and safety validation | PASS | Both generated fixtures validated; negative archive tests run in CI. |
| SD Mathematics fixture browser playback | PASS | Playwright test in CI #75 loaded fixture, selected answer, and forwarded xAPI. |
| SMP English fixture browser playback | PASS | Playwright test in CI #75 loaded fixture, selected answer, and forwarded xAPI. |
| Actual H5P runtime xAPI answered event forwarding | PASS — fixture runtime | Browser test observed answered statement forwarded with UUID, matching object IRI, bounded score, and completion. |
| xAPI validation and server-derived identity | PASS — automated integration | Backend rejects malformed/mismatched statements and role violations; browser-supplied actor is discarded. |
| xAPI persistence to activity_attempts and student_progress | PASS — ephemeral PostgreSQL | CI verified persisted attempt, progress, completion, best score, and sanitized event payload. Not a Neon production write. |
| Duplicate event idempotency | PASS — ephemeral PostgreSQL | Repeated event ID returns duplicate and does not create another attempt or increment progress. |
| Enrollment/publication authorization | PASS — automated integration | Outsider Student cannot submit for a non-enrolled material; publication/enrollment constraints enforced. |
| Runtime database role hardening | PASS — ephemeral PostgreSQL | CI verifies `les_cadas_runtime` is neither superuser nor BYPASSRLS and tests access in transaction-scoped RLS context. |
| Typecheck, tests, production build | PASS | CI #75 completed all workflow steps successfully on code SHA `8701f8f142871c7a349897cdabeb3dd0af6ea193`. |
| Automated responsive viewport smoke (Admin/Tutor/Student at mobile/tablet/desktop) | PASS — CI #121 | Role-workspace browser tests pass; this is not human UAT. |
| Manual UX/UAT Admin, Tutor, Student | NOT VERIFIED | Desktop/tablet/mobile review with real sessions, keyboard/accessibility review, screenshots, and human acceptance remain required. |
| Lumi Desktop export compatibility | NOT VERIFIED | Fixtures are original LES CADAS test packages, not Lumi exports or third-party content types. |
| H5P package upload/versioning and authorized playback | PASS — CI #121 | Code uses a configured filesystem storage root; production durable volume/provider provisioning and retention policy remain external. |
| Neon production runtime smoke test | NOT RUN | No production student records or test events were written. |
| First Admin bootstrap | NOT RUN | Requires a separately controlled, explicitly approved operation. |
| Production hosting/deployment | NOT RUN | No hosting deployment was requested or performed. |
| Final CI on documentation baseline | PASS | CI #79 SUCCESS on exact documentation SHA `aed2de53e5d44ee05103c889a19e8fb638314250`; all workflow stages passed. Subsequent roadmap/evidence correction is followed by a fresh CI run. |

## CI evidence and remediation

- CI #67: SUCCESS on `8118ecefdf18745e56e55608f2e6683474b120a1`; H5P browser playback and xAPI forwarding passed.
- CI #68: FAILURE on `593c66e842bc25a454340bc348f17805cd3c6998`. H5P browser test passed; PostgreSQL integration failures were corrected by transaction-scoped RLS context and database-aware readiness expectations.
- CI #69: SUCCESS on `8b9eeb214936001b74677dc606d8bee70fd9fd37`; all original gates passed, including H5P browser playback and PostgreSQL integration.
- CI #73: first documentation-SHA run cancelled during setup; its retry exposed the new role-workspace selector ambiguity.
- Commit `8701f8f142871c7a349897cdabeb3dd0af6ea193` fixed the exact heading locator and pinned checkout to the triggering SHA.
- CI #75: SUCCESS on `8701f8f142871c7a349897cdabeb3dd0af6ea193`; five browser tests passed, 19 backend tests passed, and all other workflow stages passed.

## Explicit non-claims

- Browser proof covers two self-authored LES CADAS fixtures; it does not certify arbitrary Lumi exports or every H5P library.
- Role-workspace browser smoke uses mocked API data; it does not replace manual UAT or live role-session testing.
- PostgreSQL persistence proof is against ephemeral CI database, not Neon production.
- H5P upload/storage is not enabled.
- Wave 2 and MVP are not declared complete until remaining gates are evidenced.


## Final documentation baseline CI

- CI #79 SUCCESS on documentation SHA `aed2de53e5d44ee05103c889a19e8fb638314250`.
- All workflow steps passed: H5P fixture validation, dependency install, Playwright Chromium, typecheck, five browser tests, 19 backend tests including PostgreSQL integration, and production build.
- The roadmap/evidence correction that records this result triggers a new CI run on its own resulting SHA; the final session report records that exact result.


## Exact-SHA baseline refresh — 24 December 2026

- CI #81 SUCCESS on exact SHA `25f6a176add34235d4627376826a7eb3045d7eff`.
- The run completed the H5P archive validation, workspace install, Chromium setup, typecheck, H5P browser playback/xAPI tests, backend suite (19 tests including ephemeral PostgreSQL integration), and production build.
- This evidence is deliberately scoped: it does not prove real Lumi Desktop export compatibility, live production Neon behavior, durable private package storage, real-account UAT, first Admin bootstrap, or a production deployment.
- Added a responsive browser smoke matrix for Admin/Tutor/Student at 375px, 768px, and 1440px. It asserts the relevant workspace is visible and the page has no horizontal overflow. The new matrix must be accepted only after CI passes on the exact commit containing it.


## Responsive matrix first attempt and remediation

- CI #82 on `fb4655b35fe2c19e898d9f432305c3940b89e3ca`: 11 browser cases passed and 3 mobile cases failed at the shared login helper because it asserted visibility of the full-name element in the desktop sidebar profile. That profile is intentionally hidden by the mobile layout; this was a test locator assumption, not evidence of horizontal overflow.
- Remediation: assert the persistent topbar role label (Administrator/Tutor/Siswa), which is visible at all supported viewport sizes. No product code was altered for this failure.
- Corrected exact-SHA CI result: PASS in CI #121.


## Responsive overflow remediation

- Corrected CI #82's mobile identity locator issue; the next run demonstrated a genuine page-level overflow in Admin and Tutor at 375px (12 browser tests passed, 2 failed).
- Shared responsive containment CSS has been hardened on app shell, sidebar, workspace, and horizontal navigation. The Student mobile case plus all tablet/desktop cases already passed.
- Exact-SHA verification of responsive/accessibility changes: PASS in CI #121. Manual UAT remains open.


## CI #83/#84 test-tree reconciliation

- CI #83 and #84 failed before responsive overflow assertions because the test helper still targeted the sidebar full-name element, hidden by design on mobile.
- The attempted helper correction had been lost when a later Git tree was created from an older base tree. The repository tree is now being corrected from the current main HEAD to retain both the responsive test matrix and the mobile-safe topbar-role assertion.
- No mobile overflow conclusion is drawn from these two runs. Exact-SHA CI must pass all responsive cases before this automated gate is accepted.


## Responsive viewport acceptance — CI #85 PASS

- Exact SHA: `bec2e4b0cfc8fd82cb15faf1d800f3f19fda3484`.
- CI #85: [SUCCESS](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51378046429).
- Playwright browser suite: **14/14 PASS**. The nine added responsive checks cover Admin, Tutor, and Student workspaces at 375×812 (mobile), 768×1024 (tablet), and 1440×900 (desktop); each verifies role-specific screen visibility and absence of page-level horizontal overflow.
- Backend suite: **19/19 PASS**, including ephemeral PostgreSQL integration. H5P archive validation, install, Chromium, typecheck, and production build all PASS.
- CI #82–#84 failures were remediated: mobile-safe role assertion was retained on the correct Git tree, and the responsive checks now execute and pass. The earlier failures did not represent a production backend or data issue.
- This is automated viewport evidence only. Human UX/UAT with real accounts, keyboard/screen-reader review, and signed acceptance remain NOT VERIFIED.


## Final documentation baseline — CI #86

- CI #86 SUCCESS on exact SHA `7a976756ab57f5748b9c314be98a302cb253b16a`.
- Browser tests: 14/14 PASS, including nine responsive role/viewport cases.
- Backend tests: 19/19 PASS, including ephemeral PostgreSQL integration.
- H5P fixture/archive validation, dependency install, Playwright Chromium, typecheck, H5P browser playback/xAPI forwarding, and production build: PASS.
- Branch audit: only `main`.
- Wave 2 is still IN PROGRESS / NOT COMPLETE because the external gates in the matrix remain outstanding. CI does not certify live Neon, real Lumi exports, durable private package storage, manual UAT, Admin bootstrap, or production hosting.


## Development-first scope correction — 24 December 2026

- Project owner explicitly deferred manual UX/UAT until the application is ready and available in a reviewable environment. Manual review is not a current development acceptance gate.
- Current CI baseline before dashboard implementation: CI #87 SUCCESS on `ce58da87d8b336c8fcf21078f71eb5097c012cbf`, with 14/14 browser tests, 19/19 backend tests, typecheck, H5P fixture validation, xAPI browser playback, and production build all passing.
- Implemented role-specific live dashboard metrics from existing authenticated APIs. Automated role workspace tests now assert the displayed metrics.
- Deployment, production DB mutation, first Admin provisioning, and manual UAT remain deferred; application readiness work continues.


## CI #88 — exact SHA verification

- Commit: `f5142998d44a304be82ed996f71639e206957862`.
- Run: [CI #88](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51435177100) — **SUCCESS**.
- All workflow steps completed successfully: PostgreSQL service initialization, H5P fixture/archive safety, workspace install, Chromium installation, TypeScript typecheck, H5P browser playback/xAPI forwarding, test suite, and production build.
- Scope: automated CI only. No production database write, deployment, human review, or real Lumi Desktop export verification is implied.
- Synthetic demo seed script is added at `backend/scripts/seed-demo.cjs`; it permits only localhost databases with `_dev` or `_test` suffix and requires operator-supplied `DEMO_PASSWORD`.


## CI #89 — exact SHA verification

- Commit: `8226da0b909f02c9062e4da5cebdf6e6705744f7`.
- Run: [CI #89](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51435939260) — **SUCCESS**.
- All workflow steps passed: PostgreSQL service initialization, H5P fixture/archive safety, workspace install, Chromium, typecheck, H5P playback/xAPI, tests, production build.
- Local synthetic seed and documentation changes were included. CI #89 did not yet include the follow-up local bootstrap guard tests.


## CI #91 — exact SHA verification

- Commit: `69d415352f4750ee864e2a093a000aa26c8903f6`.
- Run: [CI #91](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51436472734) — **SUCCESS**.
- All workflow steps passed, including typecheck, H5P browser playback/xAPI, full tests (including local-only target guard tests), and production build.
- The subsequent CI #92 adds execution of the bootstrap/seed CLI and Admin/Tutor/Student API smoke on a second ephemeral PostgreSQL database.


## CI #92 — exact SHA verification

- Commit: `ccfda23da15a34922ae93e03eecb9da5f776a80c`.
- Run: [CI #92](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51436999909) — **SUCCESS**.
- All workflow steps passed, including isolated local DB bootstrap, synthetic Admin/Tutor/Student login, role-scoped class/roster/material APIs, and forbidden Admin API access for Student.
- No Neon production database or deployment was used.


## CI #93 — exact SHA verification

- Commit: `62c93f2851e1b8f927ccfaeead17306f45816a6f`.
- Run: [CI #93](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51437534283) — **SUCCESS**.
- Password reset integration verified hash replacement, old-session revocation, old-password rejection, new-password login, and audit metadata.
- CI #94 adds class and subject activate/deactivate workflow coverage.


## CI #94 — exact SHA verification

- Commit: `5495b41bdc2381b0da435c27707819a0de611f9c`.
- Run: [CI #94](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51438073231) — **SUCCESS**.
- Class and subject activate/deactivate API/UI controls and database integration transitions passed.
- Full workflow also passed isolated local DB bootstrap and synthetic role API smoke, H5P browser playback/xAPI, typecheck, test suite, and production build.
- No production database writes or deployment were performed.


## CI #95 — exact SHA verification

- Commit: `328f4d6dc73171fe61cd8463e21dfaa6b8250108`.
- Run: [CI #95](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51438608681) — **SUCCESS**.
- Documentation-only roadmap, readiness, and evidence reconciliation. All workflow steps passed; the latest code-bearing baseline remains CI #94.


## Wave 2 marathon implementation — exact-SHA evidence (24 December 2026)

### CI #101 — Tutor material lifecycle
- Exact SHA: `3a0d7e550616d3bd991960b976dd0f3ab16ed53e`.
- Run: [CI #101](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51444025704) — **SUCCESS**.
- Tutor can edit title/description/content, archive materials, and reorder using the teacher-scoped PATCH endpoint. Sort-order validation and `material.updated` audit metadata are included.
- PostgreSQL integration verifies edit fields, sort order, audit metadata, Student denial of Tutor API, and archived material exclusion from Student material results.
- Browser regression verifies Tutor edit and archive UI. The test fixture was corrected to retain API state and map camelCase PATCH fields to snake_case GET response fields; assertions were not weakened.

### CI #104 — Admin assignment and enrollment lifecycle
- Exact SHA: `91c46c17a0bd66bf5faaa0defaa93d3ef3635496`.
- Run: [CI #104](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51445260733) — **SUCCESS**.
- Admin can remove Tutor assignment; associated lead-teacher reference is cleared; action is audited. Non-Admin role is denied.
- Admin can set enrollment status to `active`, `suspended`, or `completed`; changes are audited. Integration confirms suspended students no longer see the class as active and reactivation restores it.
- Admin browser workflow verifies tutor removal and enrollment status controls. Responsive, H5P, database, and production build steps all pass.

### CI #106 — local runtime and final implementation baseline
- Exact SHA: `66f61d98eb4e2976b331e12d888e794e5fc43f14`.
- Run: [CI #106](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51445834036) — **SUCCESS**.
- Root `npm run dev` launches backend and frontend together; child shutdown is coordinated.
- Runtime config validates port range and PostgreSQL URL; production requires `DATABASE_URL`.
- Production backend serves the built frontend and API from the same origin; workspace production build passed.
- Runtime config tests, all browser tests, full backend tests, H5P fixture/archive validation, ephemeral PostgreSQL bootstrap/role workflow, and production build passed.

### Interim failures and remediation record
- CI #99/#100: browser assertion failures traced to test fixture state not persisting across requests and camelCase PATCH fields not being mapped to snake_case GET fields. Fixed in the test harness; CI #101 passed.
- CI #102/#103: browser selector failures traced to text nodes combined with action labels and duplicate text from dropdown options. The UI structure and scoped assertion were corrected; CI #104 passed.
- CI #105 was cancelled when the corrected runtime commit superseded it; CI #106 passed on the final runtime SHA.
- No test was deleted or weakened to obtain a green result.

### Remaining acceptance boundaries
- Wave 2 remains **IN PROGRESS / NOT COMPLETE**.
- H5P upload, validation, versioning, dependency closure, checksum, authorized playback and backup/restore are implemented and pass CI #121. Production durable volume/provider, retention/deletion policy and genuine Lumi export compatibility remain open.
- Core route-family authentication/role matrix, self-service password change/session revocation, pagination/search and database+H5P backup/restore pass CI #121. Exhaustive independent route audit, email/token recovery and production migration/restore operations remain follow-ups.
- Process-level production server HTTP smoke passes CI #121. Owner-accessible review environment, owner UAT, Neon production smoke, first Admin provisioning and deployment remain deferred/approval-gated.
- CI #106 is automated engineering evidence only; it is not owner acceptance or production certification.


## Stage 0 exact baseline refresh — 2026-12-24

- Branch `main`; starting HEAD `f921d086b0f07aeb5286438e3df061a354951540`.
- CI #108 SUCCESS on exact HEAD (documentation-only); all 15 workflow steps completed.
- Latest code-bearing CI #106 SUCCESS is on prior SHA `66f61d98eb4e2976b331e12d888e794e5fc43f14`. Do not represent CI #108 as code validation.
- W1–W7 core implementation and exact-SHA verification passed CI #121. External gates remain: genuine Lumi export compatibility, approved durable storage provider/credentials, production operations, first Admin provisioning, owner UAT and deployment.


## Final W1–W7 acceptance evidence — CI #121

- Exact HEAD: `0c96b610563109d1c53adc638ab2a5f2cc162d2f`
- Run: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51482654628
- Conclusion: SUCCESS; all 18 workflow steps completed successfully.
- H5P fixture archive validation: PASS.
- TypeScript typecheck: PASS.
- H5P browser playback and xAPI forwarding: PASS.
- Backend, PostgreSQL integration, API security, H5P storage/versioning and browser workspace tests: PASS.
- PostgreSQL + H5P volume backup/restore: PASS, including migration 005, RLS flags, runtime role access and restored package checksum verification.
- Production build: PASS.
- Production-shaped HTTP smoke: PASS for health, readiness and served frontend.
- Local database bootstrap and synthetic role workflow: PASS.
- The tested SHA is the exact branch HEAD at the time of the run. No deployment or Neon production mutation was performed.


## Current implementation status — 2026-12-25 (after CI #311)

- CI #310: FAILURE on `2e81fa1556097761d8f799a6cadbd7475fd775a6`; two static route-count assertions expected 14 Learning routes instead of 13. Typecheck passed, 48/50 backend tests passed, and downstream frontend/browser/build steps were skipped.
- CI #311: SUCCESS on exact SHA `adffaf5db9bd2ab689016796fdc59a0b200c1e7d`. Fixture validation, typecheck, backend, frontend, H5P browser playback/xAPI mocked forwarding and production build passed.
- New commit `50a4867df2ee21f3fb88361faa2861f7903262e8` adds source-level SQL scope tests, target role contract and H5P storage reconciliation documentation. Its exact-SHA CI is pending.
- The new SQL scope tests are static source contracts, not database-backed negative authorization tests. No Neon Production behavior is certified.
- Runtime roles remain legacy `admin/teacher/student`; Owner and Parent/Guardian are proposal-only. Full Mantine workspace migration, H5P runtime teardown/remount lifecycle, storage retention/orphan recovery and operational restore proof remain incomplete.
- Synthetic fixture playback is not genuine Lumi interoperability. Production storage migration, live RLS/grants, manual UAT, first Admin/Owner provisioning, and deployment remain separate approval gates.


## Current acceptance boundary — 2026-12-26

- Earlier acceptance rows are dated historical snapshots; they must not override current product guards or approvals.
- H5P preview, Student asset delivery, and publication are currently fail-closed pending isolated content-origin implementation. Synthetic fixture playback does not prove real Lumi compatibility.
- Neon Production read-only inspection found all inspected H5P counts zero and schema_migrations 8. No Production writes/migrations or restore test occurred.
- Backup/restore is NOT VERIFIED; six-hour history-retention metadata and no listed snapshots do not establish a recoverable backup or RPO/RTO.
- Current release remains IN PROGRESS / NOT READY.
