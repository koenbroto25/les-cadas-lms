# B2 — Tutor and Student learning journey

**Accountable owner:** B2 learning-workflow lane (integration accountable: repository maintainer).  
**Baseline:** `main` at `ce665eaac869c5204a98dea1406ccb5ab4996494`; CI #1026 PASS.  
**Status:** mocked vertical journey exists; production learning acceptance open.

## Scope and file ownership
Tutor classes, roster, material authoring/draft/preview/publish, Student published learning/progress, H5P player and xAPI. Primary files: `frontend/src/LearningWorkspace.tsx`, `frontend/src/TeacherClassInsights.tsx`, `frontend/src/H5PActivityPlayer.tsx`, `frontend/src/xapi-event-queue.mjs`, `backend/src/learning.ts`, `backend/src/teacher.ts`, `backend/src/xapi.ts`, and `frontend/tests/tutor-student-journey.spec.ts`, `frontend/tests/h5p-player.spec.ts`, `frontend/tests/xapi-event-queue.test.mjs`.

## Audit findings
- Tutor and Student workspaces and API routes exist.
- A browser journey exercises Tutor author/upload/preview/publish, Student completion and Tutor result visibility using mocked API and deterministic fixture assets.
- xAPI queue/replay and monotonic-progress logic have deterministic tests.
- Fixture playback and mocked upload do not establish genuine Lumi interoperability, external content isolation, or real learner-state persistence.
- H5P delivery/publication remains fail-closed pending the isolated content-origin gate.

## Work packages
1. Trace each Tutor/Student UI action to API contract, authorization and class/enrollment scope.
2. Add negative tests for unassigned Tutor class and non-enrolled Student resources.
3. Verify draft cannot be consumed as published; publish/revoke transitions must invalidate stale access.
4. Strengthen xAPI duplicate/replay, ordering, retry and progress invariants.
5. Keep fixture-only tests clearly labelled and retain H5P fail-closed behavior.

## Acceptance criteria
- One deterministic mocked Tutor-to-Student journey passes.
- Cross-class and cross-student negative cases return safe denials.
- Draft/private H5P resources are not delivered to learners.
- xAPI replay does not duplicate attempts or regress progress.
- No claim of real Lumi or production storage proof without external evidence.

## Evidence and blockers
Evidence: `frontend/tests/tutor-student-journey.spec.ts`, `frontend/tests/h5p-player.spec.ts`, `backend/src/learning.ts`, `backend/src/xapi.ts`.  
Blockers: isolated content origin/TLS/CSP and signed asset delivery; genuine Lumi package review deferred until Tutor dashboard access and approved delivery path. No Lumi export requested in this phase.
