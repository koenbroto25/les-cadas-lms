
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


## Execution checkpoint — CI #327 and lifecycle fix (2026-12-25)

- CI #327 (run 51736862618) on `dc3d1368248c78f78b0d359a5ccd13e58c4e971f`: fixture validation, install, Chromium, typecheck, backend tests and frontend unit tests passed; browser H5P playback failed for both fixtures because 6 radio inputs were rendered where 3 were expected; production build was skipped.
- Root-cause direction: React StrictMode replays effects in development. The player started overlapping asynchronous H5P constructors against one mount during effect replay. The test correctly retains the expected count of 3.
- Remediation commit: `545a2e45c91abbe49d5111b99cdd2a4c914e740b` memoizes the in-flight initialization promise by mount configuration so effect replay shares one H5P initialization. Exact-SHA CI is pending verification.
- Immediate owner lane: B (H5P runtime lifecycle) blocks release regression; complete the exact-SHA CI loop before expanding feature scope.
- Do not call the fix complete until both fixture tests, all remaining browser tests, and production build pass on the same exact SHA.

## CI reconciliation — 2026-12-25

- CI #328 / run 51737171969: SUCCESS on exact code SHA `545a2e45c91abbe49d5111b99cdd2a4c914e740b`. All workflow steps passed, including H5P browser/xAPI and production build. Playwright: 21 passed.
- CI #331 / run 51737227750: SUCCESS on exact documentation SHA `df8d2fb6f172d5db73f9eb5d3a90be77cd4c06e0`. All workflow steps passed.
- The StrictMode duplicate-initialization regression is fixed for the current fixture browser path. The broader lifecycle matrix (teardown/remount, multi-instance, failed load and listener cleanup) remains an open acceptance item.
- CI #328: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51737171969
- CI #331: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51737227750

### Current workstream state
| Lane | Status | Next concrete exit evidence |
|---|---|---|
| A — API/Admin security | PARTIAL | Route-by-route SQL/middleware review and executable wrong-role/class/enrollment/cross-student tests |
| B — H5P lifecycle | PARTIAL | Multi-instance, true unmount/remount, prop change, failure recovery and listener cleanup tests |
| C — package integrity/recovery | PARTIAL | Report-only orphan scan, reference-aware retention planner and checksum recovery tests |
| D — xAPI/progress | PARTIAL | Replay identity, same-ID conflict, event ordering, retry and monotonic progress tests |
| E — Mantine workspaces | PARTIAL | Admin/Tutor/Student responsive, keyboard and accessibility regression |
| F — Tutor/Student journey | PARTIAL | Complete synthetic author/upload/preview/publish/resume/progress journey |

CI success is a regression gate, not a substitute for these product acceptance criteria. All Production and deployment boundaries remain unchanged.


### Marathon execution sequence (parallel analysis, serialized integration)
| Lane | Parallel work now | Integration gate |
|---|---|---|
| B — H5P runtime | Review StrictMode/remount/multi-instance/failed-load cases and pinned runtime teardown support | Browser lifecycle tests green; no duplicate DOM or xAPI listeners |
| A — API security | Route/middleware inventory and Admin SQL review; classify static vs executable evidence | Negative role/class/enrollment tests pass |
| C — storage | Design report-only orphan scan, retention candidate planner, checksum recovery | Synthetic dry-run and recovery tests pass; no destructive deletion |
| D — xAPI | Review retry identity, duplicate/conflict, event order and progress semantics | Replay cannot inflate attempts or regress progress |
| E — UI | Audit Admin/Tutor/Student Mantine migration and accessibility gaps | Role journeys and responsive/a11y checks pass |
| F — product | Audit Tutor draft/upload/preview/publish and Student resume/progress | Full synthetic Tutor-to-Student journey passes |

Parallel work is limited to independent inspection and test design; changes sharing files or depending on the H5P lifecycle fix must be integrated sequentially on `main`. No alternate branches, Neon Production mutations, deployment, hosting or DNS work.


## Execution checkpoint — CI #341–#346 and storage scanner — 2026-12-25

### Exact-SHA results
- CI #341 failed because `H5PActivityPlayer.tsx` imported `isXapiEventForMaterial` but the `.d.mts` module declaration omitted that export.
- Commit `99f9c794d66f0d8831b5e48512fda7b9d1b7c471`; CI #342 PASS.
- Commit `49904c7b25140baa4ee5218b0c1d18b5e7a68991`; CI #343 PASS with read-only scanner implementation.
- CI #344 exposed a mock-client matcher defect in the new scanner test. The mock returned blob-page data for the missing-reference UNION query.
- Commit `793162ec5eadde8186185b8670ccbb238784bef2`; CI #345 PASS after narrowing mock matching.
- Commit `89f9322d4d719dde6bda34953e4146cb9e11423d`; CI #346 PASS after strengthening the no-mutation SQL assertion.

### Scanner contract
- First statement: `SHOW transaction_read_only`.
- Reject unless the current transaction reports `on`; no storage-table query runs on rejection.
- Caller owns the explicit read-only transaction. Scanner does not open, commit, rollback, write, delete or clean up storage.
- Mock coverage validates non-read-only rejection, paged read path, page-size bounds and absence of mutation statements.
- Production scanner has not been run. Production read-only preflight requires separate explicit approval.

### Workstream status
| Lane | Current status | Exit evidence still required |
|---|---|---|
| A — API security | PARTIAL | Shared role guard and denial tests are implemented in the latest batch; exact-SHA CI pending. Cross-class/enrollment remain static contracts until an approved test database exists. |
| B — H5P lifecycle | PARTIAL | Add multi-instance, prop-change and exact listener teardown/cleanup browser coverage. |
| C — storage integrity | CODE PARTIAL / MOCK CI PASS | Scanner is report-only and read-only guarded; Production run, actual retention policy, backup/restore remain unverified. |
| D — xAPI/progress | PARTIAL | Monotonicity and replay source contracts expanded; persisted concurrency and Student/Tutor read consistency need DB-backed tests. |
| E — workspaces/accessibility | PARTIAL | Complete Admin/Tutor/Student workspace UX plus keyboard/focus/labels/contrast/responsive checks. |
| F — Tutor/Student journey | PARTIAL | One synthetic shared-flow test from Tutor draft/upload/preview/publish through Student open/resume/completion and Tutor result refresh. |
| Lumi UAT | BLOCKED | Wait until Tutor dashboard is actually accessible; only then perform genuine Lumi export/import compatibility UAT. |

Do not declare the product release-ready. No Neon Production query or mutation, deployment, hosting/DNS change, account bootstrap or migration was performed.


## Finalization checkpoint — CI #350–#352 and browser acceptance expansion (2026-12-25)

### Exact-SHA CI reconciliation
| CI | SHA | Result | Evidence |
|---|---|---|---|
| #350 / run 51746551663 | `393c6c4c5cda4b5fea1d66fe8de286b03bb790fa` | FAILURE | Backend contract suite: 69 passed, 1 failed. Two source assertions used incorrectly escaped regex patterns for literal SQL dots; workspace typecheck passed. |
| #351 / run 51748347015 | `27d316f88b65e8d3cb5e027fdc6ec6f656eab7a7` | PASS | Corrected the two assertions to literal string checks. All workflow stages passed, including typecheck, backend, frontend, H5P browser/xAPI and production build. |
| #352 / run 51748684310 | `f49cfc84ba4bc118a0edfa60e87f4ba1b1ee7d4b` | PASS | All stages passed: 71 backend tests, 5 frontend unit tests, 27 Playwright browser tests, and production build (764 modules transformed). |

Links: [CI #350](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51746551663) · [CI #351](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51748347015) · [CI #352](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51748684310)

### Newly verified test coverage on CI #352
- Added source-level negative SQL scope contracts for Tutor cross-class reads/results, Student cross-student class/material/progress reads, inactive enrollment, and unpublished material open/xAPI ingestion.
- Added a two-player H5P browser test: separate material event routing, simultaneous instances, unmount, and a post-unmount dispatcher event that must not create another xAPI request.
- Added keyboard focus, visible focus indicator and accessible label checks for Admin, Tutor and Student workspaces. Existing mobile/tablet/desktop no-horizontal-overflow checks remain in the suite.
- Added one synthetic browser journey: Tutor creates an H5P draft, uploads a fixture package, previews without recording, publishes; Student opens and completes the package; Tutor sees the completed result.
- The existing transient manifest failure/retry test remains active.

### Evidence limits and release disposition
- Cross-class/enrollment negative cases are source-level SQL contract assertions. They do not execute real authenticated requests against PostgreSQL and are not live RLS/authorization proof.
- H5P multi-instance and Tutor–Student journey use deterministic fixture packages and mocked API/storage. They are not genuine Lumi package UAT or Production storage verification.
- The CI production build is a build artifact check, not an authorized deployment.
- Genuine Lumi UAT remains blocked until the Tutor dashboard is actually accessible. Do not request a genuine Lumi export before that condition.
- No Neon Production query/migration/data/grant/RLS change, Owner/Admin bootstrap, deployment, hosting or DNS operation was performed.

**Release status: IN PROGRESS.** CI #352 is a verified regression milestone, not a declaration of 100% release acceptance.


## Finalization marathon checkpoint — CI #354 and #357 (2026-12-25)

- CI #354 / run 51749879300: PASS on exact SHA d9dcd772fdd558a78b4fe5d8c9877711c50c667d after updating actions/checkout and actions/setup-node to v5. Node.js 20 action-runtime warning no longer appears.
- CI #357 / run 51750014073: PASS on exact SHA 4a2ce770e76705a4dbadfa6cd0d91c750c98b8c6. Backend 72/72, frontend unit 6/6, Playwright 27/27, production build 764 modules.
- Added xAPI queue retry-exhaustion recovery test and Admin 8/8 mutation actor-context/audit source-contract test.
- CI #355 and #356 were cancelled/superseded; neither is counted as PASS.
- Remaining CI log warnings: punycode DEP0040 and Vite proxy ECONNREFUSED for some unmocked API requests. Both remain investigation items.
- Lane A remains PARTIAL (source audit contract improved; dynamic route/database negatives remain). Lane B remains PARTIAL (fixture multi-instance/unmount evidence; full destroy/prop-change/remount and genuine Lumi remain). Lane C remains CODE/MOCK PASS, no Production scan. Lane D remains PARTIAL, no persisted concurrency proof. Lanes E/F remain synthetic CI PASS with human/deployed UAT pending.
- No deployment, Neon Production query/mutation/migration/grant/RLS change, hosting/DNS operation or bootstrap was performed.
- Release remains IN PROGRESS.


## No-deployment hardening checkpoint — CI #364 (2026-12-25)

- CI #364 / run 51752796935: PASS on exact SHA b31cb8b182dc01323b971fc051e3d963fb86248f.
- Backend 76/76, frontend unit 6/6, Playwright 28/28, production build 764 modules.
- Vite proxy failures: fixed in the Playwright harness using a deterministic API stub on 127.0.0.1:3001 and the regular H5P fixture preparation script. Explicit unmocked API fallback test added. CI #364 has no ECONNREFUSED log entries.
- punycode DEP0040: traced to setup-node@v5 action initialization (warning appeared before project commands); upgraded to actions/setup-node@v6.2.0. No warning in CI #364.
- Dynamic route/progress: real Express routes exercised via Supertest with a fake in-memory Pool; missing session, wrong role, inaccessible content, replay, conflict, completion/best-score monotonicity and concurrent attempt numbering pass. This is not live PostgreSQL/RLS evidence.
- H5P: remount after navigation now tested with a real fixture interaction and event forwarding; unmount prevents further app-level forwarding. The public h5p-standalone API does not document a destroy() method, so do not claim internal native teardown.
- Tutor preview journey remains synthetic and asserts that preview does not record results.
- Interim CI #359–#363 failed while the new tests and test harness were being corrected; CI #364 is the first final green run after those corrections.
- Remaining gates: live PostgreSQL/RLS, Production storage/backup, human accessibility review, physical-device tests, genuine Lumi package interoperability, and operator UAT. They require live DB or an approved accessible deployment.
- No deployment, Neon Production query/mutation/migration/grant/RLS change, hosting/DNS operation or bootstrap was performed.
- Release remains IN PROGRESS.


## Engineering audit checkpoint — CI #366 (2026-12-25)

Exact implementation SHA: `6d303d8f97a9767fa93a228ed19a67d648216989` — CI #366 PASS (run 51754688251). Backend 77/77, frontend unit 6/6, Playwright 29/29, production build 764 modules. No deployment or Production database operation was performed.

### 1. Tutor UX and navigation audit
- PASS: role navigation is exposed through a named `nav`, exactly one current page is marked with `aria-current="page"`, keyboard focus is visible, and mobile/tablet/desktop layouts have no page-level horizontal overflow in the tested journeys.
- PASS: synthetic Tutor journey covers draft creation, H5P upload/validation, preview without xAPI persistence, publication, Student completion, and Tutor result visibility.
- PARTIAL: navigation is client-side component state, not URL-backed routing. Refresh/deep-link/browser back-forward restoration to a selected workspace section is not implemented. Add only if desired product behavior is confirmed.
- PARTIAL: upload is a two-request workflow (create draft, then upload package). A failed upload can leave a draft without a valid package; existing draft upload path can recover, but explicit partial-success/retry UX should be strengthened.

### 2. Attempt/progress/completion/replay audit
- PASS: replay identity, changed-payload conflict, monotonic completion/best score, serialized concurrent event numbering, and rollback-on-progress-write-failure are covered in the fake-Pool Express route harness.
- IMPORTANT SEMANTIC GAP: the xAPI route persists each unique `answered` statement as one `activity_attempts` row and increments `attempts_count` per statement. A multi-question H5P package may emit multiple answered statements within one learner activity run. Thus the current count is reliably an answered-event count, not yet proven to mean a whole-activity attempt. Existing fixtures are single-question. UI labels currently say “Percobaan”; confirm intended semantics and test a multi-question package before treating this as a true attempt count.
- PARTIAL: Student “Lanjutkan” restores the last-accessed activity, but no persisted H5P `contentUserData` state is configured. This is activity-level resume, not proven restoration to the learner's exact question/interaction state.
- NOT VERIFIED: fake-Pool rollback simulation is not PostgreSQL transaction/RLS proof. Live transaction behavior remains approval-gated.

### 3. Security and transaction failure tests
- PASS: CI #366 adds an injected progress-write failure after attempt insertion; the route returns 500, both fake transaction tables roll back, and retry records attempt number 1 exactly once.
- Evidence limit: transaction rollback is simulated by the in-memory Pool; PostgreSQL rollback, advisory-lock semantics and RLS remain unverified.

### 4. Accessibility automation
- PASS — smoke only: CI #366 checks named visible Tutor controls, accessible navigation name, single current page, keyboard focus, and existing responsive role journeys.
- NOT A WCAG CONFORMANCE AUDIT: no axe-core/ARIA APG full scan, contrast audit, screen-reader review, or H5P content accessibility audit has been completed. This gate remains PARTIAL.

### 5. H5P lifecycle / teardown decision
- Confirmed pinned dependency: `h5p-standalone@3.8.2`. Its public constructor returns a Promise and supports `embedType: 'div' | 'iframe'`; the public README/API does not document an instance `destroy()` method. See the upstream [README](https://github.com/tunapanda/h5p-standalone/blob/v3.8.2/README.md) and [v3.8.2 release](https://github.com/tunapanda/h5p-standalone/releases/tag/v3.8.2).
- Current app-managed cleanup removes only the player mount DOM and unregisters its exact xAPI listener. This prevents stale application forwarding and removes the embedded player DOM, but in `embedType: 'div'` the package loads scripts/styles into the parent document; removing DOM is not proof that all library-global resources/timers are disposed.
- Recommended robust isolation: evaluate a per-player disposable iframe realm with a narrow postMessage xAPI bridge, then test load failure, unmount during pending initialization, multi-instance isolation, remount and no post-unmount events. Do not call an undocumented `destroy()` method or claim native teardown until verified upstream.

### 6. Documentation reconciliation
- This checkpoint supersedes older historical “proxy error / punycode OPEN” entries: CI #364 already verified those fixes; CI #365 verified documentation; CI #366 verifies this audit/test batch.
- Current product status remains **IN PROGRESS**. Production RLS, storage/backup, true multi-question attempt semantics, full accessibility, per-player H5P isolation, approved deployment, physical-device UAT and genuine Lumi compatibility remain open.

No deployment, Neon Production query/migration/grant/RLS/data operation, hosting/DNS change or Owner/Admin bootstrap was performed. Do not request genuine Lumi exports before the Tutor dashboard is accessible.
