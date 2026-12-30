# Tutor Dashboard — T0 Audit and T1/T2 Execution Report

Date: 2026-12-30  
Repository: `koenbroto25/les-cadas-lms`  
Branch: `main`  
Audit baseline: `444fba690f192ea1a8fd5e286bb485436e6a9e56`  
Implementation commits: `bd1a1edcaed17ee2177e9c4039bc5db8d129281f`, `8675a534425e9af26773f9741b0d556314586ace`, `fa029d9a0016e8f4c630a7043ce2b132f23d003b`

## Executive result

The source audit confirms that a Tutor workspace already existed in the application; the earlier statement that its implementation was not verified should not be read as proof that no dashboard code existed. The remaining distinction is that source-level and mocked-CI acceptance do not prove that a Tutor can access a deployed online environment.

- T0 repository audit: **PASS — source inventory and role boundaries identified**.
- T1 minimum dashboard: **PASS at repository implementation scope**, with one loading/retry defect fixed.
- T2 automated functional acceptance: **IN PROGRESS — initial browser run failed 3 new Tutor assertions while 70 browser tests passed; assertions were corrected in commit `b290b91f0f5470451b25540146802615a8343c28`; exact-SHA rerun is not yet evidenced.**
- T3 online access proof: **NOT VERIFIED**. No online login/session evidence was collected and no deployment was performed. A read-only Vercel account check found no Vercel project linked to `koenbroto25/les-cadas-lms` and no deployment matching `les-cadas-lms`; this does not rule out an externally hosted environment, but no authorized external URL was identified in repository documentation.
- P1 Lumi: **NOT STARTED**.

## T0 — Source and role audit

### Frontend inventory

| Area | Files | Observed implementation |
|---|---|---|
| Login/session bootstrap | `frontend/src/App.tsx`, `frontend/src/services/api-client.ts` | Login through `/api/auth/login`; session bootstrap through `/api/auth/me`; logout through `/api/auth/logout`. |
| Role navigation and paths | `frontend/src/routing/role-routes.ts` | Tutor role is represented internally as `teacher`; UI label is Tutor. Canonical routes include `/workspace/teacher`, `/workspace/teacher/my-classes`, `/workspace/teacher/students`, `/workspace/teacher/materials`, and `/workspace/teacher/learning-results`. |
| Tutor overview | `frontend/src/App.tsx` | Shows assigned-class, student and material metrics from `GET /api/teacher/classes`; includes dashboard loading/error/retry handling and an empty-state message. |
| Tutor class/material workspace | `frontend/src/LearningWorkspace.tsx` | Assigned classes and subjects; draft creation; text/link/video/H5P material; edit/archive/reorder; H5P upload/validation, version history and preview; publication remains guarded by H5P isolation policy. |
| Tutor roster/results | `frontend/src/TeacherClassInsights.tsx` | Class-scoped roster and learning results, loading/error/retry and empty states. |
| H5P player | `frontend/src/H5PActivityPlayer.tsx` | Shared player integration; delivery remains fail-closed where isolated-origin requirements are unmet. |

### Backend and authorization inventory

| Area | Files | Observed implementation |
|---|---|---|
| Authentication | `backend/src/auth.ts` | Session cookie is HttpOnly, SameSite=Lax, secure in production; authenticated identity is resolved server-side from the session. |
| Tutor API boundary | `backend/src/teacher.ts` | Router applies `requireAuth` and `teacherOnly`; assigned-class student query is scoped to authenticated Tutor ID and assigned class. |
| Shared role guard | `backend/src/authorization.ts` | Central role authorization helper. |
| Application mount | `backend/src/app.ts` | Teacher/Tutor API router is mounted with other role-specific route families. |

### Role and route observations

- Owner, Admin LES, Tutor, Student and Guardian are distinct product roles. The current code uses `teacher` as the internal Tutor role value; this is a naming compatibility convention, not a separate role.
- Frontend role route resolution falls back to the authenticated user's own overview when a URL for another role is entered. Backend APIs separately enforce authentication and role checks; frontend route fallback is not treated as the security boundary.
- Tutor APIs use assigned-class scope. Existing backend tests cover non-Tutor denial before opening a transaction and prevent roster reads outside the authenticated Tutor's assigned class.
- Route metadata includes capability labels, but the actual enforcement must continue to be treated as the backend route/RLS policy, not merely the frontend metadata.

## T1 — Minimum Tutor Dashboard implementation

### Existing features confirmed

- Authenticated Tutor workspace shell and navigation.
- Overview cards for assigned classes, active students and materials.
- Assigned class/material workspace and roster/results subviews.
- Loading, error, retry and empty-state patterns in Tutor views.
- Keyboard-operable navigation, accessible names and responsive viewport checks are already represented in the existing browser suite.

### Defect found and fixed

In `frontend/src/LearningWorkspace.tsx`, the assigned-class request had two UX/recovery defects:
1. The initial empty class array could render the “no assigned class” state before the request completed.
2. The visible “Coba lagi” action incremented a reload key used by the materials effect, but the initial class-list effect did not depend on that key. A failed class-list request therefore could not actually be retried by that control.

Fix applied:
- Added explicit `classesLoading` state and an accessible loading status.
- Suppressed the empty state until the class request completes.
- Made the class-list effect re-run on retry and clear the previous error before the request.
- Preserved the existing assigned-class, material and student flows.

Commit: `bd1a1edcaed17ee2177e9c4039bc5db8d129281f`.

## T2 — Automated functional acceptance

### Existing test evidence in repository

- `frontend/tests/role-workspaces.spec.ts`: Tutor overview, assigned classes/materials, roster, results, editing/archiving, navigation semantics, keyboard access, responsive checks and automated axe scans.
- `frontend/tests/tutor-student-journey.spec.ts`: mocked browser journey across Tutor authoring/upload/preview/publication, Student playback/progress and Tutor results. H5P content and API are synthetic/mocked, not a real Lumi package or live database.
- `frontend/tests/role-routing.spec.ts`: authenticated route/deep-link/history and expired-session coverage; previously focused on Owner/Admin route cases.
- `backend/test/teacher-route.integration.test.cjs`: in-memory pool tests for non-Tutor denial and assigned-class scope.
- `backend/test/route-boundary-matrix.integration.test.cjs`: role mismatch and malformed identifier rejection before transaction.

### New acceptance tests

Added `frontend/tests/tutor-dashboard-acceptance.spec.ts`:
1. Tutor canonical deep link, refresh persistence and redirect away from an Admin route.
2. Explicit safe empty state when no class is assigned.
3. Dashboard metrics API error followed by successful retry.
4. Assigned-class request loading/error/retry recovery after the T1 fix.

Test commits:
- `8675a534425e9af26773f9741b0d556314586ace`
- `fa029d9a0016e8f4c630a7043ce2b132f23d003b`

### CI scope and limits

The existing GitHub Actions workflow runs Ubuntu browser/typecheck/build verification and a Windows clean-clone/typecheck/test/build job. Browser tests use mocked APIs; backend test fixtures include in-memory pool contracts. A green result proves the checked code/test scope on that exact SHA, not online user access, live Neon behavior, real Tutor credentials, or a deployed environment.

Latest completed acceptance CI: run `52591751961` (workflow #1083), exact SHA `60fa2e880e93817c1bad2d29594cba2a0aa01697`, conclusion **FAILURE**. Windows clean-clone job passed typecheck, backend pure contracts, frontend unit tests and production build. Ubuntu browser job had 70 passed and 3 failed, all in `tutor-dashboard-acceptance.spec.ts`: a class name assertion targeted hidden text, and two error assertions expected an internal error code rather than rendered UI text. Corrected those assertions in commit `b290b91f0f5470451b25540146802615a8343c28`. CI #1084 (run `52593384684`) for that commit was cancelled after a subsequent documentation push superseded it; no successful exact-SHA rerun is evidenced. T2 remains IN PROGRESS, not PASS.

## Remaining gaps and blockers

1. **T3 online access is BLOCKED / NOT VERIFIED.** No existing authorized non-production deployment URL or real Tutor account/session evidence is available in the accessible project context. Creating an environment would require deployment/hosting changes, which remain disallowed without separate explicit approval. T3 cannot be closed by mocked browser CI.
2. No populated real Tutor account/class relationship was tested against a live database. Existing tests are mocked or in-memory contract/integration fixtures.
3. Internal naming remains `teacher` in role values/API/routes while product copy says Tutor. Keep API compatibility; a broader rename is not part of this pass.
4. Real Lumi editor/player integration, genuine export interoperability and isolated-origin delivery remain outside T0–T2.
5. P1 remains gated; no Lumi package was installed.

## Safety and execution controls

- Changes were made directly on existing `main`; no new branch was created.
- No Vercel deployment, hosting/DNS/TLS change, cloud provisioning, paid activation, Neon Production mutation, migration, seed, or credential read was performed.
- No genuine Lumi Desktop/H5P export was requested.
- H5P player/publication isolation remains fail-closed.

## Final gate decision for this session

| Gate | Status |
|---|---|
| T0 repository audit | PASS |
| T1 minimum Tutor workspace implementation | PASS — repository scope; loading/retry defect fixed |
| T2 automated functional acceptance | IN PROGRESS — run #1083 failed 3 Tutor assertions; corrected assertions await exact-SHA CI rerun |
| T3 online Tutor access | BLOCKED / NOT VERIFIED — no authorized non-production URL and real Tutor login evidence |
| P1 Lumi integration | NOT STARTED |
| Release | NO-GO |


---

## Exact-SHA acceptance reconciliation — 2026-12-30

This dated addendum supersedes the earlier T2 status above, which reflected the state before the final retry-selector assertion and CI rerun.

- Final Tutor browser acceptance test was corrected to open the Mantine class Select before asserting the recovered option. The preceding CI failure showed the option existed in the DOM but was hidden while the dropdown was closed; this was a test visibility issue, not evidence that the class API failed to return the option.
- Final test commit: `567d13b9701a87dc3951109e21c96dd37699534`.
- CI #1097, run `52678880774`, completed on that exact SHA with both jobs PASS:
  - Windows clean-clone, typecheck, tests and production build: PASS.
  - Linux static, browser, typecheck and production build: PASS.
- T2 automated functional acceptance: **PASS — exact-SHA CI evidence recorded**.
- T3 online Tutor access: **NOT VERIFIED**. CI does not establish a deployed accessible Tutor environment or real account login.
- Genuine Lumi interoperability: **PENDING ACCEPTANCE**; do not request exports until the dashboard is accessible and the operator explicitly approves.
- H5P preview/publication/delivery remains fail-closed pending different-registrable-domain isolation proof.
- No deployment, hosting/DNS/TLS provisioning, cloud/paid provisioning, Neon Production mutation/migration/seed, or account provisioning was performed.

Evidence: https://github.com/koenbroto25/les-cadas-lms/actions/runs/52678880774


---

## Latest T2 reconciliation — CI #1106 (2026-12-30)

This section supersedes the earlier CI #1097-only T2 checkpoint above.

- Tutor Dashboard T2 automated acceptance: **PASS** on exact documentation/test SHA `7e6790f770c86bbd5ae22dba41b328fbda1362ef`.
- CI #1106 / run `52700349009`: Linux and Windows jobs PASS — https://github.com/koenbroto25/les-cadas-lms/actions/runs/52700349009.
- This confirms repository-level automated Tutor dashboard acceptance, including the corrected visible Select-option assertion and retry/error UI assertions.
- T3 online Tutor access remains **NOT VERIFIED**; no approved accessible environment or real Tutor login evidence was established.
- Genuine Lumi acceptance remains pending; do not request exports until T3 access is proven and explicit operator approval is given.
- H5P preview, publication and Student delivery remain fail-closed pending isolated-origin security proof.
