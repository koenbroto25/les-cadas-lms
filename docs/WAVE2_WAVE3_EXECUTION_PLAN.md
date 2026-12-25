
# LES CADAS LMS — Finalization Marathon Execution Plan

Date: 2026-12-25
Repository: koenbroto25/les-cadas-lms
Branch: main only
Verified baseline: 802a8244da287e3c4b1c81e52fde528eac37e407 — CI #317 PASS

## Objective
Finish product work in parallel workstreams with explicit file ownership, stable API contracts, small sequential commits and exact-SHA CI. Do not report completion based on a plan or green baseline alone.

## Hard constraints
- Only repository branch main; no feature branches or PR branches.
- No alternate DB, staging, disposable Neon branch, or local DB use for this task.
- No Neon Production schema/data/grant/RLS changes or migration without explicit approval.
- Do not read secrets, provision Owner/Admin, deploy, change hosting or DNS without explicit approval.
- Tests use synthetic fixtures and mocked APIs. Clearly distinguish them from real Lumi and Production acceptance.
- Do not request Lumi exports until Tutor/dashboard UX is accessible.

## Baseline
CI #317 / run 51726800561 passed on exact SHA 802a8244da287e3c4b1c81e52fde528eac37e407. All existing workflow steps passed: fixture validation, dependency install, Chromium, typecheck, backend contracts, frontend tests, mocked H5P playback/xAPI and production build.

## Parallel workstreams

### A — API security and Admin access
- Inventory every mounted route and middleware.
- Inspect each Admin read and mutation query for actor/role scope, parameter binding, transaction context, audit coverage and mass-assignment.
- Add negative tests for unauthenticated, wrong-role, cross-class, inactive enrollment, unpublished content and cross-student access.
- Keep source assertions separate from executable behavior tests.
- Exit: all route contracts pass and no authorization gap is left unclassified.

### B — H5P runtime lifecycle
- Establish the supported teardown API for the pinned h5p-standalone version before coding cleanup.
- Ensure one instance per mount; do not share a promise/DOM target across independent mounts.
- Add multi-instance, unmount/remount, prop-change, failed-load and repeated event tests.
- Remove exact registered dispatcher listeners on teardown; avoid global listener removal.
- Exit: no duplicate xAPI dispatch and no stale DOM/listener after teardown.

### C — package integrity and recovery
- Validate archive checksum, extracted asset checksum, metadata and package version linkage.
- Implement read-only/report-only orphan scan first; never delete referenced blobs.
- Add retention planner that returns candidates and reason codes; deletion remains disabled unless separately approved.
- Add recovery command/library with dry-run, checksum verification and no secret output.
- Test corrupt archive, missing asset, duplicate upload, stale version pointer, referenced orphan candidate and recovery mismatch using synthetic data.
- Exit: deterministic report and checksum-verified recovery tests.

### D — xAPI and progress
- Verify stable event ID across retry and exact payload replay.
- Test same-ID same-student duplicate, same-ID other-student conflict, ordered events, transient retries and permanent errors.
- Verify attempt number, attempts count, completion monotonicity and best-score semantics.
- Verify Student and Tutor read models agree.
- Exit: replay cannot inflate attempts or regress completed progress.

### E — Mantine workspace migration
- Migrate shared layout and navigation first, then Admin, Tutor and Student.
- Use Mantine form controls, tables, notifications, loading/error/empty states and accessible dialog patterns.
- Keep API endpoints, role checks and data contracts unchanged.
- Keep H5P player subtree and its styles isolated from Mantine/global CSS.
- Exit: responsive and accessibility browser checks pass for all three roles.

### F — Tutor/Student product journey
- Tutor: draft create/edit, package upload, validation report, version list, preview, publish, archive and clear recovery/error messages.
- Student: active class/material discovery, open/resume, H5P playback, progress refresh, completion and best score.
- Test unavailable/unpublished/archived packages and network failures.
- Exit: complete synthetic Tutor-to-Student journey passes.

## Integration and release
1. Finish Batch A security contracts before widening any route.
2. Land B/C/D as isolated implementation batches, one at a time, with CI completed between dependent commits.
3. Land E/F UI batches after contracts stabilize.
4. Run full typecheck, unit, backend, browser, security, accessibility and build gates.
5. Update roadmap, execution log, readiness and acceptance evidence with exact SHA/run links.
6. Wait for the exact final SHA CI to finish. If any check fails, inspect logs, fix the cause and rerun.
7. Do not deploy or mutate Production as part of this marathon.

## Status at this checkpoint
| Lane | Status |
|---|---|
| A API/Admin security | PARTIAL |
| B H5P lifecycle | OPEN |
| C storage integrity/recovery | PARTIAL |
| D xAPI/progress | PARTIAL |
| E Mantine dashboards | PARTIAL |
| F Tutor/Student journey | PARTIAL |
| Integration exact-SHA CI | BASELINE PASS; final implementation CI pending |

The application is not declared 100% complete. Genuine Lumi compatibility, live Production behavior, approved deployment and human acceptance remain separate gates.
