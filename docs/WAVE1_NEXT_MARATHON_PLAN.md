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

# WAVE 1 — Next Parallel Marathon Plan

Date: 2026-12-25
Repository: koenbroto25/les-cadas-lms
Branch: main only
Planning baseline: 43a79bf30a7de2c4f893fb2d46caa72bde6eb9d0
Baseline CI: #266 / run 51687856365 — SUCCESS on the exact planning baseline SHA.

## 1. Objective
Complete the Lumi/H5P core learning-engine path and integrate it into the current LMS UX. Prioritize an end-to-end vertical slice over unrelated LMS feature expansion:
Tutor creates draft → uploads .h5p → receives structured validation → previews safely → versions package → publishes → enrolled Student plays → xAPI is persisted → progress/results are derived and visible.

## 2. Parallel workstreams and dependency gates

| Lane | Workstream | Parallel tasks | Deliverables | Exit criteria |
|---|---|---|---|---|
| A — Package contract | H5P package inspection | Extract a stable validation DTO from existing validator/storage metadata; distinguish archive safety, manifest validity, dependency closure, and runtime support; preserve actionable error codes. | Typed validation contract and API response tests. | Valid/invalid package cases return stable structured results without leaking filesystem paths or internals. |
| B — Tutor preview | Draft preview authorization | Add a Tutor-only preview route that verifies class assignment and draft ownership; serve draft assets through an isolated preview context; never widen Student asset route. | Draft preview endpoint and access matrix tests. | Assigned Tutor can preview own draft; other Tutor, Student, unauthenticated user and unrelated class are denied. |
| C — Tutor UX | Upload and validation report | Upgrade LearningWorkspace H5P upload state, progress/error handling, validation summary, library/dependency details, preview action and publish gating. | Mantine-aligned H5P package panel integrated into Tutor workspace. | Tutor can understand package state and actionable errors; publish disabled until package passes validation. |
| D — Version lifecycle | Immutable versions | Inspect actual 005/006 schema and current endpoints; add read-only version history first; design rollback as active-pointer switch only if schema/transaction guarantees are proven. | Version history endpoint/UI and lifecycle contract tests. | Prior versions remain immutable; no destructive overwrite; rollback is auditable and atomic. |
| E — Runtime hardening | H5P player wrapper | Test unmount/remount, event listener cleanup, multiple player instances, asset failures, resize, focus, keyboard and responsive layout; avoid stale initialization promises. | Runtime hardening patch and browser regression coverage. | No duplicate xAPI events/listeners; no stale player DOM; accessible error and unsupported-type states. |
| F — xAPI integrity | Event pipeline | Add tests for cross-student event-ID replay, actor spoofing, duplicate delivery, retries, rapid answers, score normalization and progress invariants. Fix source only where tests expose a concrete bug. | Expanded contract/security tests. | Server-derived actor; cross-user replay rejected or safely isolated; duplicates do not inflate attempts/progress. |
| G — Lumi interoperability | Genuine export acceptance | Request genuine Lumi Desktop .h5p exports covering quiz, non-quiz and library/media-dependent types; record app version, package checksum, main library and dependency closure. | Compatibility matrix and reproducible test fixtures sourced from real exports. | Each declared supported content type imports and plays without mock runtime/API. |
| H — Role and policy | Owner/Admin LES/Tutor/Student/Parent | Map route, API, DB policy and UI access; propose backward-compatible role migration; keep bootstrap Owner separate from Admin LES. | Role matrix, migration proposal and negative authorization tests. | No UI-only security; no privilege escalation; Production migration remains approval-gated. |
| I — QA integration | Continuous integration | Add/adjust unit, API contract, browser and security tests for each lane; run CI on exact final SHA; wait, repair and rerun. | CI evidence and final acceptance matrix. | All relevant checks pass on one exact main SHA; fixtures and real-package evidence clearly separated. |

## 3. Execution sequence

### Sprint W1-A — Contracts and access boundaries
- Start lanes A, B, D (read-only schema inspection), F, H (design only), and I in parallel.
- Agree on one package validation response contract and one preview authorization contract before UI integration.
- No database migration, production schema inspection, grant change or runtime configuration change without explicit approval.

### Sprint W1-B — Vertical slice
- Implement Tutor draft preview route and tests.
- Implement package validation report DTO and Tutor-facing UI.
- Implement version history read endpoint/UI using only verified existing schema.
- Integrate preview into Tutor workspace; preserve Student published/enrolled asset route unchanged.

### Sprint W1-C — Runtime and learning results
- Harden H5P player lifecycle and accessibility.
- Expand xAPI security/idempotency/progress tests.
- Add Student playback/resume/result states using server-returned progress.
- Confirm no client-supplied actor, score or completion value is trusted beyond server validation and existing contract.

### Sprint W1-D — Lumi compatibility and acceptance
- Prepare the automated import/compatibility test harness using fixtures and static contracts now. Defer genuine Lumi export testing until the approved dashboard is accessible to the operator; do not request exports before then.
- Test each package type in real browser with non-mocked package assets and API path where an approved isolated test harness exists.
- Record unsupported content types explicitly; do not claim universal H5P/Lumi compatibility.

### Sprint W1-E — Regression and closeout
- Run all package, API, role, xAPI, browser, build and static checks.
- Run CI on the exact latest main SHA and wait for completion.
- On any failure: inspect failing job, fix root cause, commit to main, rerun CI on the new exact SHA, repeat until green or a documented external blocker remains.
- Update ROADMAP, WAVE1_EXECUTION_LOG and APP_READINESS_CHECKLIST with evidence and exact SHA.

## 4. Priority order
1. Tutor draft preview and strict authorization.
2. Structured validation report and publish gate.
3. Tutor package management UX.
4. Read-only package version history; rollback only after safe atomic semantics are proven.
5. H5P runtime lifecycle/accessibility hardening.
6. xAPI actor binding, replay/idempotency and progress invariants.
7. Genuine Lumi package compatibility.
8. Owner/Admin LES/Tutor/Student/Parent policy design and migration proposal.

## 5. Explicit non-goals / safety controls
- No branch other than main; no second repository, database, preview DB or local substitute.
- No Neon Production schema/data/grant/RLS mutation and no migration execution without explicit specific approval.
- No Owner/Admin account creation or bootstrap.
- No deployment, DNS, or hosting changes without explicit approval.
- Do not use synthetic fixtures as evidence of genuine Lumi compatibility.
- Do not claim Production persistence from mocked tests or DB-free CI.
- Do not change role vocabulary by simple relabeling of existing Admin accounts.
- Keep H5P runtime assets isolated from Mantine styling and global DOM lifecycle.

## 6. Required operator input
- **NONE for Lumi packages at this stage.** The dashboard/Tutor UX is not finished and the operator cannot access the product workflow to generate/export packages.
- Finish product UX and acceptance first. Deployment only after explicit operator approval. Once accessible, the operator may supply genuine Lumi exports for final interoperability acceptance.
- Explicit specific approval remains required before Production migration/schema/configuration or deployment actions.


## 7. Completion definition
Wave 1 is complete only when the vertical slice works end-to-end with genuine package evidence, Tutor/Student authorization tests pass, xAPI persistence/progress invariants pass in an approved test context, UX acceptance passes, and CI is green on the exact final main SHA. Any Production-only checks remain separately labeled until explicitly authorized.

## 7.1 — CI failure correction and next marathon (2026-12-25)

- Run #290 (51692180648), SHA `d8514b26dfccf5107a9ad96eea4db77eeb94498c`: **FAILURE**. 41/42 backend contract tests passed; one preview-route assertion failed only because the regex assumed spaces around SQL equality. Typecheck passed. Later frontend/browser/build steps were skipped.
- Fixed the preview assertion to `/ct\\.teacher_id\\s*=\\s*\\$2/` and committed to `main`: `7010fa57bba855133ec682f83c56aebd60d20eb9`.
- Run #291 (51692864911) on exact fix SHA was **IN_PROGRESS** at update time; not yet a passing gate.

### Parallel execution order
A. Close exact-SHA CI gate first; fix and rerun failures.
B. Lumi authoring editor/server integration and full H5P authoring lifecycle (not player-only).
C. Mantine migration for all role workspaces and responsive states.
D. Tutor-to-Student H5P workflow with draft, preview, validation, version, publish, playback and xAPI.
E. Security/accessibility/observability and negative role tests.
F. Full regression, documentation synchronization and acceptance readiness.

Lanes B–E can run in parallel with file ownership boundaries; A gates integration and F closes the release candidate. No deployment, DNS or Neon Production mutation without explicit approval. Genuine Lumi package UAT is deferred until dashboard access exists; do not request exports earlier.


## Wave 1 verification update — 2026-12-25 (CI #302)

- Verified main HEAD: `ebc902844ede019dcf54165107b909a832af8701`; GitHub Actions CI #302 / run `51702009622` is **SUCCESS** on this exact SHA.
- CI stages all passed: H5P fixture/archive safety, dependency install, workspace typecheck, backend build + 43 pure contract tests, frontend unit tests, H5P browser playback + mocked xAPI forwarding, and production build.
- The recent H5P upload contract regression is closed: API returns `validation.status: 'valid'`; metadata is sourced from the persisted upload result; the stale test assertion now checks `uploaded.metadata`.
- Current code includes Tutor H5P upload, structured validation summary, draft preview, read-only version history, publish gate, Student published/enrolled playback, and xAPI/mock browser coverage. CI evidence is synthetic/fixture-backed, not genuine Lumi interoperability or Production DB evidence.
- **Wave 1 is NOT 100% complete.** Remaining acceptance work: (1) integrate and verify a genuine Lumi authoring workflow or document the agreed Lumi Desktop import/export boundary; no Lumi authoring/editor package is currently integrated, (2) genuine Lumi package compatibility matrix after the dashboard is accessible, (3) reconcile Owner/Admin LES/Tutor/Student/Parent requirements with legacy admin/teacher/student roles, (4) complete security review of all route families and runtime/storage retention/failure handling, (5) verify actual Production schema/storage configuration only under the existing read-only/approval rules, and (6) product UAT on an accessible approved deployment.
- Do not claim real Lumi compatibility from synthetic `H5P.LesCadasQuiz` fixtures. Do not request Lumi exports before the dashboard is accessible. Do not deploy, mutate Neon Production, apply migrations, provision accounts, or change DNS without explicit operator approval.
- Next execution priority: close code-only role/security/runtime gaps with DB-free tests; keep role migration as a proposal until explicit approval; then update this document set and wait for CI on the exact resulting SHA. Genuine Lumi interoperability and deployed product UAT remain acceptance gates, not silently waived items.


## Current execution authority — 2026-12-26

Follow Master Roadmap Section 13.60 for current priorities, exact CI baseline, and approved scope. Do not follow any older task wording that implies permission for Production writes/migrations, alternate branches/databases, hosting/DNS provisioning, deployment, or paid trials. Genuine Lumi exports remain deferred until the dashboard is accessible after explicit deployment approval.
