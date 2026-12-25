# LES CADAS LMS — Wave 2 & Wave 3 Parallel Execution Plan

Date: 2026-12-25  
Repository: `koenbroto25/les-cadas-lms`  
Branch: `main` only  
Baseline at opening: `b50b3215b836ec6bf3e9a9e29e0b25d1c512b747` — CI #308 PASS; latest confirmed code baseline: `adffaf5db9bd2ab689016796fdc59a0b200c1e7d` — CI #311 PASS

## Purpose and truthful status

Wave 1 is **not closed**. CI #308 closes the latest regression only. Genuine Lumi interoperability, runtime/accessibility acceptance, role architecture, approved Production schema/storage preflight and product acceptance remain open.

Wave 2 and Wave 3 are opened as parallel engineering workstreams, not declared complete. Work that can be safely done in repository code, documentation and DB-free CI proceeds now. Any task requiring Production migration, Production writes, first Owner/Admin provisioning, secrets, deployment or DNS is a separate approval gate.

## Non-negotiable operating constraints

- Only this repository and branch `main`; never create another branch, PR branch or alternate repository.
- Only the existing Neon Production project/database/default branch `main`. No disposable/preview/staging/local/alternate database.
- No Neon Production schema/data/grant/RLS changes or migration execution without explicit specific approval.
- No secret reading, printing or copying.
- No first Owner/Admin account provisioning.
- No deployment, hosting, DNS or Vercel action without explicit approval. A prior deployment pause remains in force; CI work does not override it.
- Synthetic fixtures and mocked API evidence must be labelled; they are not real Lumi, Production or human UAT proof.
- Do not request genuine Lumi exports until the dashboard/Tutor workflow is finished and accessible through an approved environment.

## Wave 1 — finish remaining core-engine gates

| Lane | Work | Deliverable | Acceptance |
|---|---|---|---|
| W1-A | Complete route-by-route authorization audit | Route inventory + negative contract tests | Every route has auth, role and class/enrollment scope |
| W1-B | H5P runtime lifecycle | Browser tests for unmount/remount, multiple instances, event listener cleanup, failed assets and responsive focus | No stale player state or duplicate xAPI delivery |
| W1-C | xAPI/progress invariants | DB-free contract tests plus isolated integration harness only if already present and permitted | Duplicate/replay/out-of-order events do not inflate attempts or corrupt best score |
| W1-D | Lumi compatibility harness | Compatibility matrix and validator reports | Synthetic fixture claims remain separate; genuine acceptance after dashboard access |
| W1-E | Tutor learning UX | Consistent upload/validation/version/preview/publish/student resume/result experience | Typecheck, unit and browser regression |
| W1-F | Closeout | Exact-SHA CI and updated evidence docs | All code-addressable gates pass; external gates remain explicitly pending |

## Wave 2 — engine, storage, security and operations

### Parallel lanes
1. **W2-A — H5P storage reconciliation:** trace adapter, migration 006, RLS policies, grants, asset routes, size limits, integrity and backup assumptions. Deliver a source-to-schema map and Production preflight checklist; no Production queries or writes without approval.
2. **W2-B — package lifecycle:** immutable versions, active pointer semantics, orphan detection, retention/deletion proposal, failure compensation and checksum tests.
3. **W2-C — xAPI and reporting:** event normalization, server-derived actor, replay/idempotency, ordered delivery, score semantics, progress projection and Tutor result aggregation.
4. **W2-D — security matrix:** enumerate every mounted API route and test unauthenticated, wrong-role, wrong-class, inactive enrollment, unpublished material and cross-student access.
5. **W2-E — operational readiness:** config validation, health/readiness, structured redaction, backup/restore and recovery runbook. No secrets or production changes.
6. **W2-F — integration QA:** CI gates and a traceable acceptance matrix on exact main SHA.

### Wave 2 exit
- Source/schema/storage contract consistent.
- Package upload → validation → immutable version → preview → publish → enrolled playback → xAPI → progress has automated coverage.
- Route/role/class authorization matrix passes.
- Retention, backup/restore and operational recovery documented and tested in permitted isolated CI.
- Exact-SHA CI passes.
- Production migration and live runtime proof remain separate, approval-gated criteria; never infer them from CI.

## Wave 3 — roles, workspace UX and user journeys

### Parallel lanes
1. **W3-A — role contract:** define Owner (developer/ultimate owner), Admin LES (delegated operations), Tutor, Student and Parent/Guardian. Keep Owner separate from the legacy first-Admin bootstrap.
2. **W3-B — schema/migration proposal:** map legacy `admin/teacher/student` to target roles; specify data backfill, bootstrap transition, route/RLS changes, rollback and audit. Proposal/tests only; no Production migration.
3. **W3-C — Mantine workspace migration:** migrate shared shell, navigation, tables, forms, dialogs, loading/empty/error/success states incrementally; retain H5P DOM/CSS isolation.
4. **W3-D — Admin/Tutor journeys:** close Admin subject/class-subject assignment and Tutor roster/results/material management gaps; enforce server-side class scope.
5. **W3-E — Student journey:** resume state, progress, score details, completion semantics, accessible player wrapper and clear unsupported-package messaging.
6. **W3-F — Parent/Guardian design:** verified guardian-student link, invitation/approval/revocation, read-only scoped APIs, audit and anti-enumeration tests. Implement only after core learning-engine and role contracts are stable; do not widen access based on email matching.
7. **W3-G — design/accessibility QA:** responsive viewports, keyboard/focus, labels, contrast, touch targets and role navigation.

### Wave 3 exit
- Target role contract is reflected consistently in UI/API/authorization design and tests.
- No Owner privilege can be obtained through Admin registration or bootstrap.
- Mantine workspaces pass visual/browser/type/build regression and H5P runtime remains isolated.
- Student progress is server-derived.
- Parent access is restricted to verified, active links and revocation is effective.
- Exact-SHA CI passes. Human UAT remains owner-controlled and deployment separately approved.

## Dependency order and parallelism

- Start W1-A/W1-B/W1-C/W2-A/W2-D/W3-A/W3-C in parallel with explicit file ownership and API contracts.
- W2-B depends on W2-A storage findings; W2-C integrates W1-C xAPI invariants.
- W3-B depends on W3-A role contract and W2-D route inventory.
- W3-D/W3-E can proceed with current legacy roles while target role design remains additive; do not silently rename roles.
- W3-F is design-first and must not delay core Student learning; implementation follows role/schema design.
- Integrate small commits to `main`, wait for each CI run to finish, fix failures and rerun before continuing with dependent changes.

## First execution checkpoint

- CI #308: PASS on `b50b3215b836ec6bf3e9a9e29e0b25d1c512b747`.
- Source trace: production H5P adapter in `backend/src/h5p-storage.ts` writes archive and extracted assets to `h5p_package_blobs` / `h5p_package_assets` BYTEA tables inside the transaction.
- Migration 006 exists in repository; Production application is unverified and remains approval-gated.
- Runtime roles remain legacy `admin/teacher/student`; Migration 008 bootstrap creates Admin, not Owner.
- H5P player uses `h5p-standalone 3.8.2`; current browser acceptance uses synthetic LES CADAS fixtures and mocked xAPI API.
- No Production migration/query/write, secret access, bootstrap, deployment or DNS operation performed in this checkpoint.


## Execution checkpoint — 2026-12-25

- CI #310 failure corrected; CI #311 PASS on exact SHA `adffaf5db9bd2ab689016796fdc59a0b200c1e7d`.
- Added route SQL scope source-contract tests, target role contract and H5P storage reconciliation proposal in commit `50a4867df2ee21f3fb88361faa2861f7903262e8`; exact-SHA CI pending.
- Remaining implementation: H5P player teardown/remount and multi-instance browser tests; package orphan/retention tooling and checksum recovery tests; operational redaction/runbook; Admin/Tutor/Student Mantine migration; Student resume/accessibility; end-to-end product acceptance.
- Parent and Owner runtime roles remain unimplemented; only design proposal is recorded. No migration or Production action authorized.
