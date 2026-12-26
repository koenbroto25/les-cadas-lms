# 🚨🚨🚨 BLOCKER DEPENDENCY — READ THIS BEFORE ASKING THE OPERATOR FOR LUMI EXPORTS 🚨🚨🚨

> **Current-status reconciliation — 2026-12-26.** This document preserves historical implementation/evidence entries; older status statements are not the live project state. Current authority: [Master Roadmap Section 13.60](ROADMAP.md). Main baseline before documentation sync: `85c652efedfddb4b5461f752bc74e2e01d082e6c`, CI #717 PASS; latest code-bearing SHA `dc9daf5ee90823fe8af549b1a56308d6c948575e`, CI #715 PASS. Approved scope: Neon Production read-only, H5P isolation design-only, deployment prohibited. H5P preview, Student asset delivery and publication remain fail-closed until isolated content origin implementation and security acceptance. No paid hosting/domain/storage trial or DNS/service provisioning is approved. Synthetic fixtures are not genuine Lumi or live Production evidence.


> **THE LMS DASHBOARD / TUTOR UX IS NOT YET FINISHED AND IS NOT ACCESSIBLE TO THE OPERATOR. THEREFORE THE OPERATOR CANNOT PROVIDE GENUINE LUMI DESKTOP EXPORTS THROUGH THIS PRODUCT WORKFLOW. DO NOT ASK FOR .h5p EXPORTS NOW. DO NOT ASK AGAIN WHILE THE DASHBOARD IS STILL UNFINISHED OR INACCESSIBLE.**
>
> **Correct sequence (mandatory):**
> 1. Finish the LMS product and its usable Dashboard/Tutor UX, including the H5P authoring/upload/preview workflow.
> 2. Complete the required CI, security and product acceptance work.
> 3. Obtain explicit operator approval before any deployment; do not deploy autonomously.
> 4. Make the approved dashboard accessible to the operator.
> 5. Only then can the operator create/export genuine Lumi Desktop packages and provide them for interoperability acceptance.
>
> Until step 5, genuine Lumi interoperability is an **INTERNAL PENDING ACCEPTANCE GATE**, not an operator action, not a current external blocker, and not a reason to stop implementation. Continue all work that can be completed with code, deterministic synthetic fixtures, static contracts and mocked tests. Keep fixture evidence clearly labeled; do not claim real Lumi compatibility before genuine packages can be tested.
>
> **This instruction supersedes any earlier wording in this roadmap/plan/log that requests Lumi exports as a current prerequisite. Never repeat that request before the dashboard is accessible.**

---

# WAVE 1 — Execution Log

Updated: 2026-12-25
Target: koenbroto25/les-cadas-lms, branch main
Baseline: f134b73ddbddc50d54d926fb7c6c5d85abce264e
Baseline CI: #264, run 51687245279, SUCCESS on the exact baseline SHA.

## Scope and safety
- Source inspection only in this checkpoint; no source-code changes yet.
- No Neon Production queries, writes, migrations, grants, RLS changes, secrets, account provisioning, deployment, or DNS changes.
- No alternate branch, database, or environment created.
- Existing CI is DB-free and uses synthetic H5P fixtures; it does not prove Production behavior or genuine Lumi interoperability.

## W1.0 — Source audit

### Confirmed source paths
- Frontend player: frontend/src/H5PActivityPlayer.tsx
- Frontend learning workspace: frontend/src/LearningWorkspace.tsx
- Frontend player preparation: frontend/scripts/prepare-h5p-player.mjs
- Backend H5P lifecycle and asset routes: backend/src/learning.ts
- Storage adapters: backend/src/h5p-storage.ts
- xAPI ingestion and progress projection: backend/src/xapi.ts
- Package validator/extractor: backend/scripts/validate_h5p_packages.py, backend/scripts/extract_h5p_package.py
- Current browser tests: frontend/tests/h5p-player.spec.ts
- Current storage tests: backend/test/h5p-storage.test.cjs
- Current xAPI contract tests: backend/test/xapi-contract.test.cjs
- CI workflow: .github/workflows/ci.yml

### Implemented in source (not newly verified against Production)
1. H5P upload endpoint is PUT /api/teacher/materials/:materialId/h5p-package; it checks assigned Tutor ownership, content type, archive size, and validates/extracts before persisting.
2. Neon storage adapter stages package content, writes archive and extracted assets through the request transaction, and uses SHA-256 storage keys.
3. Upload transaction writes version metadata, active package pointer, material content metadata, and audit event.
4. Student asset endpoint is GET /api/student/materials/:materialId/h5p-content/*; it is enrollment- and publication-gated.
5. H5P runtime dependency is h5p-standalone@3.8.2; player currently switches between synthetic fixture assets and authenticated Student package assets.
6. xAPI ingestion accepts only answered statements, ignores client actor identity, derives student identity from authenticated session, checks published/enrolled material, serializes attempt numbering, deduplicates event IDs, and projects normalized score/progress.
7. Archive validator checks extension, compressed/uncompressed size, file count, duplicate names, traversal, symlinks, encryption, manifest, main library, dependencies, semantics, and referenced JS/CSS resources.

### Gaps / blockers discovered
1. Browser playback tests use generated synthetic H5P.LesCadasQuiz fixtures and mocked API responses. They do not demonstrate genuine Lumi Desktop exports or compatibility with standard Lumi content libraries.
2. No real Lumi .h5p package has been supplied/verified in this session. Lumi compatibility remains BLOCKED pending real exports.
3. Tutor workspace creates and uploads H5P packages, but its preview UI explicitly reports that H5P preview is unavailable. A Tutor preview route/player mode is still needed.
4. H5P player has no visible package validation report/version history workflow in the current workspace.
5. prepare-h5p-player.mjs builds fixture assets as part of normal dev/build preparation. CI playback proof is therefore fixture-backed.
6. Current upload/authorization and database policies use legacy role names admin/teacher/student; confirmed product model is Owner/Admin LES/Tutor/Student/Parent. Role/schema changes need a separate backward-compatible design and explicit Production migration approval.
7. Migration 006_h5p_neon_durable_storage.sql exists in GitHub and defines archive/asset BYTEA storage, but its presence in source does not prove it is applied to Production. Production schema changes remain approval-gated.
8. Current CI workflow intentionally avoids database provisioning and DB integration. It proves static, fixture, typecheck, and build behavior only.
9. No CI run has yet been observed for any new Wave 1 implementation commit because no implementation commit has been made in this checkpoint.

## Workstream status after W1.0
| Workstream | Status | Evidence / next action |
|---|---|---|
| W1.0 Source audit | DONE (read-only source map) | This log |
| W1.1 Lumi compatibility | BLOCKED | Needs genuine Lumi exports and content-type matrix |
| W1.2 H5P runtime | PARTIAL | Runtime and fixtures exist; real packages and Tutor preview need testing |
| W1.3 Package lifecycle | PARTIAL | Source lifecycle exists; review UI, version UX, and real-package tests remain |
| W1.4 xAPI & progress | PARTIAL | Source + fixture/contract tests exist; persisted end-to-end evidence unavailable |
| W1.5 Mantine UX | PARTIAL | Mantine shell exists; learning workspace remains mostly legacy/native UI |
| W1.6 Integration & QA | PARTIAL | CI #264 baseline passed; real Lumi and DB-backed acceptance remain open |

## Next implementation order
1. Add Tutor-safe preview for draft H5P packages, without weakening Student enrollment/publish gates.
2. Add a package inspection/validation response contract and a visible Tutor validation report.
3. Add version history and rollback controls only after verifying the actual API/schema contract.
4. Expand H5P runtime tests around cleanup, resize, keyboard/focus, missing libraries, and failed asset loading.
5. Extend xAPI tests for actor binding, cross-student event-ID replay, duplicates, rapid events, and progress invariants.
6. Prepare Lumi compatibility validation now with fixtures and static contracts. Validate genuine exports only after the approved dashboard is accessible; do not ask the operator for exports before then.
7. Reconcile Owner/Admin LES/Tutor/Student/Parent permissions in a separate migration proposal; no Production apply without explicit approval.

## Acceptance policy
A workstream can be marked DONE only with code evidence and its relevant tests. Genuine Lumi compatibility requires genuine Lumi export after dashboard accesss. Production readiness requires separately approved operator acceptance and must not be inferred from CI.

## Planning refresh — 2026-12-25

- CI #266 / run 51687856365 completed SUCCESS on baseline SHA 43a79bf30a7de2c4f893fb2d46caa72bde6eb9d0. This is CI evidence only, not real Lumi or Production proof.
- Detailed parallel marathon plan added at docs/WAVE1_NEXT_MARATHON_PLAN.md.
- Roadmap advanced to v1.34 in section 13.26 and now records lanes A–I, dependency order, acceptance gates and safety constraints.
- Current next execution priorities: Tutor draft preview + authorization; structured validation report + publish gate; Tutor package UX; read-only version history; H5P runtime hardening; xAPI replay/idempotency; genuine Lumi acceptance; role policy design.
- No source implementation code changed in this planning refresh. No Neon Production query/write/migration/grant/RLS change, bootstrap account, deployment, DNS, secret access, or alternate branch/database/environment.

### CI interpretation
CI #266 passing does not close W1.1–W1.6. It does not prove genuine Lumi package compatibility, Production schema alignment, Neon persistence, live role/RLS enforcement, or operator UAT.

## Implementation checkpoint — 2026-12-25

### Commits
- `81cec8971d4891fe61b56b03629e5737e5a8622d` — `feat(h5p): expose tutor-scoped package version history`.
- `e8d4ef89227f2147fcafaeee32fafbfef3ed1cfc` — `test(h5p): cover tutor-scoped package version history`.
- `adf244360298bc53054642a34f30993b7eecd869` — `feat(h5p): show tutor package version history`.
- Roadmap checkpoint commit: `8799cec69c6313a57f51f739313029884840f84a`.

### Implemented in this checkpoint
1. Added `GET /api/teacher/materials/:materialId/h5p-versions`.
2. Endpoint requires legacy Tutor role `teacher`, validates UUID, and filters rows by `class_teachers.teacher_id`.
3. Response omits storage keys and binary package/archive data.
4. Added a source-contract test asserting Tutor guard, assigned-class predicate, descending version order, checksum presence, and absence of storage internals.
5. Added a Tutor workspace disclosure to load and display version metadata.

### CI evidence
- CI #269 / run `51690136735`: SUCCESS on `677efc9f2154a29e999bfc82dd07a22fed934247` (baseline only).
- CI #270 / run `51690578690`: IN PROGRESS on `81cec8971d4891fe61b56b03629e5737e5a8622d` when this log was prepared; includes backend endpoint but not later frontend UI.
- CI #271 / run `51690595748`: CANCELLED on `e8d4ef89227f2147fcafaeee32fafbfef3ed1cfc`.
- Exact-SHA CI for latest frontend and documentation commits is still required. No pass claim for latest HEAD.

### Remaining Wave 1 work
- Tutor draft preview route and preview-only player mode.
- Structured package validation DTO/report and publication gate.
- H5P player lifecycle, keyboard/focus, resize and failure-state hardening.
- xAPI cross-student replay, duplicate/retry and progress invariant tests.
- Genuine Lumi Desktop exports for representative quiz, non-quiz and media/library-dependent content.
- Owner/Admin LES/Tutor/Student/Parent permission matrix and migration proposal; no Production migration.
- Integrated regression and exact latest-main-SHA CI.

### Safety / acceptance
No Neon Production mutation, migration, grants/RLS change, Owner bootstrap, deployment, DNS operation, alternate branch, alternate database, or alternate environment. Synthetic fixtures remain synthetic and do not certify Lumi interoperability. Wave 1 remains IN PROGRESS.


## Tutor draft preview checkpoint — 2026-12-25

### Commits
- `fd0bb6df26e0b8d916bc0ebd0233edb21629f89d` — Tutor-assigned draft asset route.
- `61449c3048213da93cb4e0c9c7b1dd3f88d4722d` — non-recording H5P player preview mode.
- `41ad396975d26aedd7b5d22a23d0b18630358b1b` — Tutor workspace preview toggle.
- `1b0b5282aa08902c145a9b390fdaec02f10d7bfd` — stable callback for preview player.
- `6031bf00a5c8c27476a8608dac9a985baa9b5922` — preview authorization/isolation contract test.
- Roadmap update commit: `cddcaeaf270d22fd6d4f6a2b85d3a075628ca49d`.

### Implemented
1. Tutor preview asset endpoint verifies the authenticated Tutor is assigned to the material's class before reading any package asset.
2. Preview response uses private/no-store caching and the same path normalization/storage reader as package assets.
3. Student asset endpoint remains separately guarded by publication and active enrollment.
4. Player preview mode uses Tutor preview URL and does not attach the xAPI event listener; the UI states that preview results are not recorded.
5. Tutor workspace exposes a preview toggle only when packageAvailable is true.

### CI
- CI #270 / run `51690578690`: SUCCESS on `81cec8971d4891fe61b56b03629e5737e5a8622d`; validates version history backend and its test.
- CI #276 / run `51690742869`: IN PROGRESS on `61449c3048213da93cb4e0c9c7b1dd3f88d4722d` at the last poll; does not include subsequent UI wiring and final preview contract test.
- CI runs for intermediate commits after #276 were cancelled as newer commits were pushed. Exact-SHA CI for current main is still required.
- Do not mark preview lane DONE until current-SHA typecheck, tests, browser suite and build are green.

### Remaining
Structured validation DTO/report and publish gate; full runtime lifecycle hardening; expanded xAPI replay/actor/idempotency/progress tests; genuine Lumi export acceptance; Owner/Admin LES/Tutor/Student/Parent policy/migration proposal; integrated final regression.

No Neon Production changes, migration, grant/RLS change, deployment, DNS change, bootstrap action or alternate branch/database/environment. Wave 1 remains IN PROGRESS.


## 1.1 — Latest CI audit and follow-up (2026-12-25)

- Checked all CI state known at this checkpoint. Run #290 / 51692180648 on `d8514b26dfccf5107a9ad96eea4db77eeb94498c` failed in backend contract tests: 41/42 passed; the single failure was an overly strict SQL-whitespace regex in the Tutor preview authorization test. Typecheck passed; later frontend/browser/build steps were skipped.
- Corrected that test and committed `7010fa57bba855133ec682f83c56aebd60d20eb9` to `main`. Run #291 / 51692864911 for the exact correction SHA was IN_PROGRESS when this log was updated. Must be polled to terminal status and all failed jobs fixed before calling CI green.
- No Production DB, deployment, DNS, or Owner bootstrap operations performed.

### Work queued for next marathon
1. CI closure and exact-SHA verification.
2. Lumi editor/server integration; do not confuse player-only support with authoring capability.
3. Mantine migration across Owner, Admin LES, Tutor, Student, Parent/Guardian.
4. Full H5P authoring-to-learning vertical slice and mocked browser/API coverage.
5. Security, accessibility, observability and negative role regression.
6. Full test/build/CI closure and synchronized roadmap/plan/readiness evidence.

Genuine Lumi package compatibility remains an operator acceptance test after approved dashboard access. Do not request package exports before that point.


## Wave 1 verification update — 2026-12-25 (CI #302)

- Verified main HEAD: `ebc902844ede019dcf54165107b909a832af8701`; GitHub Actions CI #302 / run `51702009622` is **SUCCESS** on this exact SHA.
- CI stages all passed: H5P fixture/archive safety, dependency install, workspace typecheck, backend build + 43 pure contract tests, frontend unit tests, H5P browser playback + mocked xAPI forwarding, and production build.
- The recent H5P upload contract regression is closed: API returns `validation.status: 'valid'`; metadata is sourced from the persisted upload result; the stale test assertion now checks `uploaded.metadata`.
- Current code includes Tutor H5P upload, structured validation summary, draft preview, read-only version history, publish gate, Student published/enrolled playback, and xAPI/mock browser coverage. CI evidence is synthetic/fixture-backed, not genuine Lumi interoperability or Production DB evidence.
- **Wave 1 is NOT 100% complete.** Remaining acceptance work: (1) integrate and verify a genuine Lumi authoring workflow or document the agreed Lumi Desktop import/export boundary; no Lumi authoring/editor package is currently integrated, (2) genuine Lumi package compatibility matrix after the dashboard is accessible, (3) reconcile Owner/Admin LES/Tutor/Student/Parent requirements with legacy admin/teacher/student roles, (4) complete security review of all route families and runtime/storage retention/failure handling, (5) verify actual Production schema/storage configuration only under the existing read-only/approval rules, and (6) product UAT on an accessible approved deployment.
- Do not claim real Lumi compatibility from synthetic `H5P.LesCadasQuiz` fixtures. Do not request Lumi exports before the dashboard is accessible. Do not deploy, mutate Neon Production, apply migrations, provision accounts, or change DNS without explicit operator approval.
- Next execution priority: close code-only role/security/runtime gaps with DB-free tests; keep role migration as a proposal until explicit approval; then update this document set and wait for CI on the exact resulting SHA. Genuine Lumi interoperability and deployed product UAT remain acceptance gates, not silently waived items.


## Latest implementation checkpoint — 2026-12-25 (CI #307 remediation / #308 PASS)

### Verified commit and CI
- Commit: `b50b3215b836ec6bf3e9a9e29e0b25d1c512b747`.
- CI #308 / run `51720750831`: **SUCCESS** on the exact commit.
- All workflow steps passed: H5P fixture validation, workspace dependency install, Playwright Chromium, workspace typecheck, backend build + pure contract tests, frontend unit tests, H5P browser playback/xAPI forwarding with mocked API, and production build.

### Audit findings and changes
1. CI #307 failure was an over-specific static regex at `backend/test/xapi-contract.test.cjs:119`; corrected to match the actual concatenated upload URL path.
2. H5P upload now checks `publication_status = 'draft'` before reading the body and rechecks it under `FOR UPDATE OF lm` inside the persistence transaction. A published/archived material returns HTTP 409 `h5p_upload_requires_draft`.
3. Tutor UI only exposes upload/replacement for drafts; published/archived package replacement is explicitly disallowed in the UI.
4. Added contract assertions for the initial guard, locked transaction recheck, error code and UI behavior.

### Wave 1 status
CI #308 closes the latest code regression only. Wave 1 remains IN PROGRESS because genuine Lumi interoperability, role architecture, complete runtime/accessibility review, full authorization audit, Production migration/storage readiness, and approved operator acceptance are still open. Synthetic fixtures and mocked API are not genuine Lumi or Production evidence.

### Wave 2/3 opening audit
- Source trace confirms `backend/src/h5p-storage.ts` implements `NeonH5PPackageStorage` using `h5p_package_blobs` and `h5p_package_assets` BYTEA rows, immutable INSERT/SELECT behavior and transaction-scoped access. `getH5PPackageStorage()` selects this adapter in production.
- Migration `006_h5p_neon_durable_storage.sql` is present in GitHub, but its presence does not prove it is applied to Neon Production. No Production catalog query or migration was performed in this checkpoint.
- Role source still declares `admin/teacher/student`; Owner and Parent/Guardian are not implemented as runtime roles. Migration 008 bootstraps first Admin, not Owner. Do not relabel it.
- Player uses H5P Standalone 3.8.2; current browser tests use generated LES CADAS fixtures and mocked xAPI API. Genuine Lumi package compatibility remains unverified.
- Detailed execution plan: `docs/WAVE2_WAVE3_EXECUTION_PLAN.md`.

No Neon Production changes, deployment, DNS, secret access, bootstrap account creation, or alternate branch/database/environment.


## Route security and Wave 2/3 execution — 2026-12-25

- CI #310 failed only on two incorrect static route count expectations (14 expected, 13 actual); 48/50 backend tests passed. Typecheck passed; later workflow stages were skipped.
- Corrected the count and inventory total (37 routes). CI #311 PASS on exact SHA `adffaf5db9bd2ab689016796fdc59a0b200c1e7d`; all workflow stages passed.
- Commit `50a4867df2ee21f3fb88361faa2861f7903262e8` adds `docs/ROLE_CONTRACT.md`, `docs/H5P_STORAGE_RECONCILIATION.md`, and DB-free role/SQL scope contract tests. Exact-SHA CI is pending.
- Route scope assertions are source-level contracts only. They do not prove live RLS or replace database-backed negative tests.
- Storage retention worker, orphan scan, restore exercise for current Neon BYTEA schema, H5P player lifecycle teardown/remount, full Mantine dashboard migration and human acceptance remain open.
- Target roles are design-only; runtime roles remain `admin/teacher/student`. No migration, Production access/mutation, bootstrap, deployment, or DNS action occurred.

## Finalization marathon checkpoint — 2026-12-25 (CI #317)

- Verified main HEAD: 802a8244da287e3c4b1c81e52fde528eac37e407.
- CI #317 / run 51726800561: SUCCESS on the exact HEAD. All workflow steps passed: H5P fixture/archive validation, dependencies, Playwright Chromium, all-workspace typecheck, backend contract tests, frontend unit tests, H5P browser playback/xAPI forwarding with mocked API, and production build.
- Batch A's SQL scope assertion mismatch was corrected without relaxing the Tutor class/actor filters. Current static route/security and SQL source contracts pass; independent Admin query/mutation review and dynamic negative tests remain.
- H5P runtime lifecycle is not complete: current player does not yet prove deterministic player destruction, multi-instance isolation, remount behavior or complete listener/resource cleanup.
- Package storage has SHA-256 checks and immutable package rows in source. Orphan detection, reference-aware retention and recovery tooling are not yet implemented/proven on the current storage design.
- xAPI client queue serializes delivery and retries stable statement IDs. Backend idempotency is present in source; event replay/conflict/order and progress projection need broader executable coverage.
- Mantine v8 is installed and provider/theme are active; Login uses Mantine components. Admin/Tutor/Student workspaces still contain legacy HTML/CSS and are not fully migrated.
- Tutor draft authoring, H5P upload validation, preview, version history and publish gate exist. Student launch/progress and fixture playback exist; lifecycle-safe resume/accessibility still need work.
- Synthetic fixture and mocked API tests do not establish genuine Lumi interoperability or Production behavior.
- No Neon Production mutation/migration, secret read, account provisioning, deployment, hosting or DNS action occurred.
- Wave 1, Wave 2 and Wave 3 remain IN PROGRESS. CI #317 is a green baseline, not blanket completion.


## Current execution authority — 2026-12-26

Follow Master Roadmap Section 13.60 for current priorities, exact CI baseline, and approved scope. Do not follow any older task wording that implies permission for Production writes/migrations, alternate branches/databases, hosting/DNS provisioning, deployment, or paid trials. Genuine Lumi exports remain deferred until the dashboard is accessible after explicit deployment approval.
