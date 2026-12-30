# LES CADAS LMS — Final Release Acceptance Tracker

> **Current operating baseline — 2026-12-27.** The authoritative live status is [Master Roadmap](ROADMAP.md). Only GitHub `main` and Neon Production `main` are permitted. Migration 015 is applied and verified; no further Production mutation is authorized without separate approval. CI #1013 PASS on SHA `59e39e7350ed4d37ead0da897b2f753dd75ad123` (backend 193/193, frontend 11/11, Playwright 68/68, build 771 modules, Linux and Windows). P0/P1 engineering progress is recorded in the latest checkpoint below. H5P delivery remains fail-closed; backup/restore and real PostgreSQL authorization/transaction acceptance remain open. No deployment or DNS/hosting provisioning was performed. Historical records below remain historical.


Date: 2026-12-27
Repository: koenbroto25/les-cadas-lms
Branch: main
Latest code-bearing SHA: dc9daf5ee90823fe8af549b1a56308d6c948575e — CI #715 PASS. Latest documentation baseline before this sync: 85c652efedfddb4b5461f752bc74e2e01d082e6c — CI #717 PASS.
Latest code-bearing CI #715: SUCCESS. Latest documentation CI #717: SUCCESS — https://github.com/koenbroto25/les-cadas-lms/actions/runs/51907673294.

## Acceptance matrix

| Gate | Status | Evidence / remaining |
|---|---|---|
| Existing CI baseline | PASS | Exact-SHA CI #317 all steps passed. |
| Route inventory and static SQL contracts | PASS | Current backend contract suite plus dynamic Express route guards using fake Pool; live PostgreSQL/RLS negative audit remains. |
| H5P fixture playback | PASS | Playwright with synthetic fixture and mocked API only. |
| H5P app-managed lifecycle and multi-instance | PASS — fixture CI | CI #364: multi-instance, navigation unmount/remount, real fixture interaction, and no post-unmount xAPI forwarding. h5p-standalone public API has no documented destroy() method; native internal disposal remains an upstream limitation. |
| Package SHA and immutable storage source | PARTIAL | Existing adapter source; orphan scan, retention planner and recovery tooling remain. |
| xAPI duplicate handling and progress | PASS — fake Pool route tests | CI #364: exact replay, changed-payload conflict, 8 concurrent events, attempt numbering, best-score and completion monotonicity. Live PostgreSQL transaction/RLS behavior remains unverified. |
| Admin/Tutor/Student Mantine workspace | PARTIAL | Provider/theme/login exist; workspace migration remains. |
| Tutor authoring/publish | SYNTHETIC CI PASS | Draft, upload, preview, publish and Student completion/Tutor result journey passes with fixtures/mocks; operator UAT remains pending. |
| Student resume/progress | PARTIAL | Open/progress endpoints and player exist; continuity and lifecycle/accessibility remain. |
| Accessibility | NOT VERIFIED | Automated role journeys and responsive smoke are not a complete accessibility audit. |
| Genuine Lumi package compatibility | NOT VERIFIED | Await accessible dashboard and genuine package UAT. |
| Neon Production and deployment | APPROVAL GATED | No migration, mutation, provisioning or deployment authorized/performed. |

## Release blockers
1. Complete independent route-by-route Admin and SQL scope audit.
2. Implement H5P instance teardown/remount and multi-instance tests.
3. Implement report-only orphan detection, reference-aware retention planning and checksum recovery tooling.
4. Expand xAPI replay/conflict/order and progress projection tests.
5. Migrate Admin, Tutor and Student workspaces to Mantine while preserving H5P isolation.
6. Complete Tutor/Student learning journey and accessibility regression.
7. Obtain a final exact-SHA CI PASS and synchronize all status documents.

## Evidence rules
- A CI pass applies only to its exact commit SHA.
- Static source assertions are not runtime authorization proof.
- Synthetic fixture/mock tests are not genuine Lumi compatibility or Production evidence.
- No Production database or deployment action is implied by engineering readiness.
- Never mark a gate complete without an executable test, code inspection record, or operator acceptance artifact.

## Operator-only gates
- Neon Production migration/schema/RLS/grant/data operations: explicit approval required.
- First Owner/Admin bootstrap: explicit approval required.
- Deployment, hosting, DNS: explicit approval required.
- Genuine Lumi export UAT: only after dashboard/Tutor UX is accessible.


## Latest regression checkpoint — 2026-12-25

| Gate | Status | Evidence / remaining |
|---|---|---|
| CI #327 exact-SHA | FAIL | Run 51736862618 on `dc3d1368248c78f78b0d359a5ccd13e58c4e971f`; all static/unit stages passed, two H5P browser fixture cases failed with 6 radio inputs instead of 3; production build skipped. |
| H5P StrictMode initialization fix | PENDING CI | Commit `545a2e45c91abbe49d5111b99cdd2a4c914e740b` shares in-flight initialization for identical mount configuration to prevent overlapping constructors during effect replay. |
| Final production build | BLOCKED | Workflow skips build after browser failure; must pass on same exact SHA as browser tests. |

CI #327 evidence: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51736862618

The H5P browser test remains strict at 3 radio inputs. No test expectation was relaxed. Release acceptance remains IN PROGRESS; do not infer genuine Lumi compatibility, Production database behavior, deployment readiness, or human UAT from fixture CI.

## Reconciled CI evidence — 2026-12-25

| Gate | Status | Exact evidence |
|---|---|---|
| H5P StrictMode duplicate initialization fix | PASS — fixture path | Commit `545a2e45c91abbe49d5111b99cdd2a4c914e740b`; in-flight initialization is shared for identical mount configuration. |
| CI #328 code regression | PASS | Run 51737171969 on exact SHA `545a2e45c91abbe49d5111b99cdd2a4c914e740b`; all stages passed, Playwright 21/21, production build PASS. |
| CI #331 documentation regression | PASS | Run 51737227750 on exact SHA `df8d2fb6f172d5db73f9eb5d3a90be77cd4c06e0`; all stages passed. |
| Broader H5P lifecycle matrix | NOT VERIFIED | Multi-instance, full unmount/remount, prop change, failure recovery and listener cleanup still require explicit tests. |
| API/Admin dynamic authorization audit | PARTIAL | Static contracts pass; route-by-route independent review and executable negative cases remain. |
| Package recovery and retention | PARTIAL | Orphan scan, reference-aware retention planner and checksum recovery tests remain. |
| xAPI replay/order/progress | PARTIAL | Expand retry identity, same-ID conflict, ordering and progress consistency coverage. |
| Mantine role workspaces and accessibility | PARTIAL | Admin/Tutor/Student workspace migration and accessibility UAT remain. |
| Full Tutor-to-Student journey | PARTIAL | Broader authoring, publish, resume and recovery journey remains. |

CI #328: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51737171969  
CI #331: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51737227750

**Release remains IN PROGRESS.** The exact-SHA CI baseline is green, but this does not certify genuine Lumi interoperability, Neon Production behavior, approved deployment, or human UAT. Operator-only gates remain approval-gated.



## CI reconciliation — 2026-12-25 (CI #341–#346)

| Gate | Status | Evidence / limit |
|---|---|---|
| xAPI module declaration | PASS | CI #342 on `99f9c794d66f0d8831b5e48512fda7b9d1b7c471`; all stages passed after adding the missing `.d.mts` export declaration. |
| Read-only H5P scanner implementation | PASS — code CI | CI #343 on `49904c7b25140baa4ee5218b0c1d18b5e7a68991`; scanner implementation typecheck and regression suite passed. |
| Scanner mock boundary tests | PASS | CI #345 on `793162ec5eadde8186185b8670ccbb238784bef2`; CI #346 on `89f9322d4d719dde6bda34953e4146cb9e11423d`; non-read-only rejection, mock read path and SQL mutation-token checks passed. |
| Neon Production storage scan | NOT RUN | No explicit approval to inspect Production; no Production query was made. |
| API role denial unit tests | IMPLEMENTED — CI PENDING | Shared role authorization helper and role-denial tests are in the latest code batch; do not mark verified until its exact-SHA CI is terminal. |
| Cross-class / enrollment negative behavior | PARTIAL | Source-level SQL-scope contracts only; no live DB-backed negative tests. |
| xAPI progress monotonicity | PARTIAL | Source contract assertions cover attempt idempotency, monotonic completion/best score, advisory locking and read-model fields; no Production integration claim. |
| H5P teardown / multi-instance | PARTIAL | Retry, remount and dispatcher isolation covered; full multi-instance and listener teardown remain open. |
| Admin/Tutor/Student accessibility | PARTIAL | Existing role workspace browser tests are synthetic; full keyboard, screen-reader, contrast and responsive acceptance remain. |
| Full Tutor-to-Student journey | PARTIAL | Separate synthetic role journeys exist; end-to-end shared author/publish/student completion is not yet certified. |
| Genuine Lumi UAT | BLOCKED ON DASHBOARD ACCESS | No genuine Lumi export/UAT yet. Wait until Tutor dashboard is accessible. |

CI links: [#342](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51742802941), [#343](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51743009473), [#344](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51743026003), [#345](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51743294337), [#346](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51743306581).

**Release remains IN PROGRESS.** Scanner CI does not equal Production scan. Mocked role/progress tests do not equal live authorization or database integration. No deployment, Neon Production mutation, migration, grant or RLS change was performed.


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


## Finalization marathon checkpoint — CI #353–#357 (2026-12-25)

| Gate | Status | Exact evidence / remaining |
|---|---|---|
| CI workflow runtime | PASS | CI #354 on d9dcd772fdd558a78b4fe5d8c9877711c50c667d; checkout/setup-node upgraded to v5, all workflow stages pass, Node.js 20 action-runtime warning absent. |
| xAPI queue recovery after exhausted retries | PASS — unit | CI #357 on 4a2ce770e76705a4dbadfa6cd0d91c750c98b8c6; backend 72/72 and frontend 6/6. Failed event retries twice, subsequent event is processed. |
| Admin mutation audit contract | PASS — source contract | CI #357 verifies all eight Admin mutation routes use actor context and include audit_events writes. This does not prove database commit behavior or audit persistence. |
| Playwright fixture browser suite | PASS | CI #357: 27 passed. Uses deterministic fixtures and mocked APIs; not live hosting or Production evidence. |
| Production build | PASS — build only | CI #357: 764 modules transformed; build completed. No deployment occurred. |
| Vite proxy ECONNREFUSED logs | OPEN | Some unmocked /api/* calls still log connection-refused in Playwright. Trace and replace with explicit deterministic stubs or explain. |
| punycode deprecation | OPEN | DEP0040 remains in npm dependency tree; identify transitive package before remediation. |
| Live authorization / PostgreSQL RLS | NOT VERIFIED | No live DB negative test or Production query was performed. |
| Human/device/Lumi UAT | BLOCKED / NOT TESTED | Wait for approved deployment and accessible Tutor dashboard; only then run operator and genuine Lumi acceptance. |

CI #353: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51748894834  
CI #354: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51749879300  
CI #357: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51750014073

The release remains **IN PROGRESS**. The two intermediate CI runs #355 and #356 were cancelled/superseded and are not counted as passing evidence. No Neon Production operation, deployment, hosting/DNS change, or Owner/Admin bootstrap was performed.


## No-deployment hardening checkpoint — CI #364 (2026-12-25)

| Gate | Status | Exact evidence / remaining |
|---|---|---|
| Vite proxy ECONNREFUSED | PASS | Test-only API stub listens on 127.0.0.1:3001; Playwright starts asset preparation and Vite; explicit unmocked API fallback test passes. No ECONNREFUSED entries in CI #364 logs. |
| punycode DEP0040 | PASS | setup-node upgraded to v6.2.0; no punycode warning in CI #364 logs. |
| Dynamic route guards | PASS — fake Pool | 401 missing session, 403 wrong role, 404 inaccessible content; role denial before transaction. No live DB. |
| xAPI replay/progress | PASS — fake Pool | Exact replay, event ID conflict, completion monotonicity, best-score max, attempt count, 8 concurrent distinct events. No live PostgreSQL/RLS. |
| H5P lifecycle | PASS — fixture | Multi-instance and navigation remount tested through a real fixture interaction; post-unmount app listener does not forward events. Native h5p-standalone destroy API is not documented. |
| Tutor preview | PASS — fixture | Preview does not persist/forward xAPI in synthetic journey. |
| CI #364 | PASS | Run 51752796935, SHA b31cb8b182dc01323b971fc051e3d963fb86248f; backend 76/76, frontend unit 6/6, Playwright 28/28, build 764 modules. |

Interim debugging runs #359–#363 failed on newly added tests and were corrected; none is counted as a pass. The latest exact SHA #364 is green.

CI #364: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51752796935

Release remains **IN PROGRESS**. No deployment, Neon Production query/migration/grant/RLS operation, hosting/DNS change or Owner/Admin bootstrap was performed. Device tests, genuine Lumi interoperability and operator UAT require an accessible dashboard and explicit deployment approval.


## Historical P0-P1 execution checkpoint — CI #377 (superseded by CI #421 and #516)

Implementation SHA: `15a96b3c13aa07869b91ce8fd3e602da6da40741` — [CI #377 PASS](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51758592174). Evidence: backend 78/78, frontend unit 6/6, Playwright 31/31, production build 764 modules.

### P0 — code-level implementation

- **Logical H5P attempts:** frontend creates one xAPI `context.registration` per player mount. Backend groups multiple `answered` events with the same registration into one logical attempt, stores the stable logical `attemptNumber` in event JSONB, and preserves unique per-event sequencing for the existing database uniqueness constraint. Student progress increments once per registration; Tutor results aggregate distinct registrations. Legacy events without registration retain one-event/one-attempt fallback.
- **Replay and transaction behavior:** exact replay remains idempotent; changed payload conflicts; distinct answers in one registration remain auditable; a new registration increments the logical attempt; monotonic score/completion, concurrency and injected progress-write rollback are tested.
- **H5P teardown:** player now uses the pinned library's supported `embedType: 'iframe'`. A small custom script bridges xAPI from the player frame with `postMessage`; the parent validates both same-origin and the exact iframe `contentWindow`. Unmount removes the frame and parent message listener. No undocumented `destroy()` API is called.
- **Evidence boundary:** transaction and security route tests still use the fake in-memory Pool. They do not prove PostgreSQL rollback, RLS, advisory locks, grants, or live cross-workspace isolation.

### P1 — code-level implementation

- **Tutor navigation:** workspace section is stored in the `section` URL query parameter; refresh, deep links, back and forward restore the selected section.
- **Upload recovery:** if the draft is created but the first H5P upload fails, the UI retains the draft, explains the partial success and exposes the existing draft upload form for retry. Browser test forces a 503 then verifies successful retry.
- **Accessibility smoke:** automated tests cover accessible names for visible interactive controls, named navigation, one current-page item, keyboard activation and a 4.5:1 contrast threshold for the active Tutor navigation label. This is a targeted smoke check, not a full axe-core/WCAG, screen-reader or H5P-content accessibility audit.

### Remaining gates — not falsely marked complete

- **H5P exact-state resume:** not implemented. “Lanjutkan” currently reopens the activity, not the exact question/interaction state. Durable `contentUserData` requires a user-state persistence contract/schema and explicit approval before any Production schema change. No migration was applied.
- **Live PostgreSQL/RLS verification:** remains open. Do not use an alternate/local/staging database and do not touch Neon Production without explicit approval.
- Full axe-core scan, screen-reader review, physical-device UAT, live operator UAT, genuine Lumi export interoperability, approved deployment, storage/backup acceptance remain open.
- Product/release status remains **IN PROGRESS**, not 100% complete.

No deployment, Neon Production query/migration/grant/RLS/data operation, hosting/DNS change or Owner/Admin bootstrap was performed. Genuine Lumi exports remain a later acceptance gate; do not request them before the Tutor dashboard is accessible.


## Historical P0/P1 follow-up — attempt continuity and automated accessibility (superseded by CI #421 and #516)

Latest implementation checkpoint on `main`: `b26ea4b1a604926dbda03ff424f41847eb881691`.

| Gate | Status | Evidence / limitation |
|---|---|---|
| Logical attempt continuity across remount/reload | IMPLEMENTED — CI pending | Session-scoped registration persists across same-tab reload and route remount; new registration begins only after a completion-marked event is saved. |
| Retry retains logical registration | IMPLEMENTED — code path | Registration is not cleared on failed xAPI persistence; same statement queue retry identity remains unchanged. |
| Attempt helper unit tests | ADDED — CI pending | Covers reload/remount reuse, completion rotation, and per-material isolation. |
| Full page reload browser regression | ADDED — CI pending | First answer is persisted as incomplete, page reloads, next answer must reuse the same registration. |
| axe-core WCAG 2.1 A/AA scans | ADDED — CI pending | Three role workspace scans for Admin, Tutor and Student. Any reported violation must be reviewed and fixed; a test added is not a passing audit. |
| Session storage disabled | PARTIAL | In-memory fallback handles component remounts only; full reload continuity cannot be guaranteed when browser storage is blocked. |
| Exact H5P question/answer resume | NOT IMPLEMENTED | Requires durable H5P user-state persistence and an approved schema contract. |
| Live PostgreSQL transaction/RLS | NOT VERIFIED | Fake Pool tests are not a substitute for live PostgreSQL/RLS tests. No Production access/change authorized. |

CI links:
- Earlier implementation run #379: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51759582721
- Combined attempt/accessibility run #386: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51759693139

Do not mark these new tests PASS until CI reaches a terminal successful conclusion for the exact relevant SHA. The accessibility suite may identify violations that require remediation.

**Release remains IN PROGRESS.** No Neon Production query, migration, schema/data/grant/RLS mutation, deployment, hosting or DNS change was performed. Genuine Lumi exports remain deferred until the Tutor dashboard is accessible.


## P0/P1 closure checkpoint — CI #421 (2026-12-25)

Verified repository state:
- Branch: `main`
- HEAD: `abd2de20225c6029286991c9cd9dc9dd6f96a8e5`
- GitHub Actions: [run #421 — PASS](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51766658809)

### P0 — code implementation and automated verification

| Area | Status | Evidence / boundary |
|---|---|---|
| Logical attempt continuity | PASS | Registration survives same-tab reload/remount; incomplete events retain identity and completion rotates it. |
| H5P exact-state persistence | PASS — code + fixture browser test | Reads the actual H5P Core `contentUserData` cache shape, maps it to the bounded learner-state API contract, and restores it on player initialization. |
| H5P reload resume | PASS — browser | Test selects an unfinished answer, waits for state persistence, reloads the page, and verifies the same interaction is restored. |
| H5P lifecycle / preview isolation | PASS — browser | Preview does not record student results; iframe player lifecycle and parent message handling remain isolated. |
| Tutor → Student → Tutor journey | PASS — browser | Draft creation, upload retry after synthetic 503, preview, publish, student playback/completion, and Tutor results are exercised. |
| API/state validation and transaction contracts | PASS — automated tests | Bounded state payloads, access checks, replay/attempt behavior, and rollback contracts pass with mocked/in-memory database tests. |
| Accessibility automation | PASS — CI checks | Automated workspace scans/checks pass. Manual screen-reader review and accessibility of arbitrary imported H5P content remain separate UAT gates. |
| Typecheck, unit tests, production build | PASS | All jobs in CI #421 completed successfully. |

### P0 — release gates still requiring explicit approval or real environment

- Migration `009_h5p_content_user_data.sql` is prepared in the repository but **has not been applied**. Neon Production remains unchanged. Applying it requires the user's explicit approval.
- Live PostgreSQL transaction, RLS, grants, and cross-workspace isolation are **not verified**. The passing route/transaction tests use an in-memory Pool and do not substitute for real PostgreSQL evidence.
- Production deployment and live role-journey verification remain unperformed. No deployment or DNS change was made.
- Genuine Lumi Desktop export interoperability and physical-device acceptance remain later UAT gates; do not request Lumi exports before the Tutor dashboard is accessible.

### P1 — status

- Tutor navigation, upload recovery, and the automated accessibility checks are implemented and covered by CI.
- At the earlier CI #421 checkpoint, Parent/Guardian was not yet implemented. This item was subsequently delivered in repository source and passed code-level CI #516; see the later Guardian checkpoint below. Production activation still requires explicit migration approval.

**Historical release decision at the CI #421 checkpoint:** code-level checks were green, but the product was not production-ready. Guardian P1 source work was completed later and passed CI #473. Outstanding Production migration approval, live PostgreSQL/RLS proof, genuine Lumi interoperability, and device/live UAT still prevent a Production-ready decision.

No Neon Production query, migration, schema/data/grant/RLS mutation, deployment, hosting or DNS change was performed in this checkpoint.


## Guardian workspace implementation checkpoint — security-hardened CI PASS #516 (2026-12-25)

### Implemented in repository source (not Production-enabled)
- Runtime role union includes `guardian`; Admin user form supports Guardian account creation.
- Admin invitation route requires `guardianConsentConfirmed: true`, verifies active Guardian and Student accounts, stores a SHA-256 token digest, records consent verification actor/time, and returns a one-time token valid for seven days.
- Guardian must authenticate and accept the invitation. Acceptance is one-time, expires, is audited, and activates only the matching guardian/student link.
- Guardian workspace displays linked children, active classes, progress status, best score, and attempt counts. Guardian access is read-only for learning data.
- Guardian may revoke their own link; subsequent linked-child reads are denied.
- Prepared migration `010_guardian_student_links.sql` adds role constraint, relationship/invitation schema, FORCE RLS policies, column-scoped SELECT/INSERT grants, no direct runtime UPDATE grant, token-hash/expiry constraints, and SECURITY DEFINER accept/revoke/reissue transitions.
- Added route-level fake-Pool tests, migration security contracts, route inventory checks, and browser journeys for Admin invitations and Guardian acceptance/revocation.
- Guardian now passes automated axe-core WCAG 2.1 A/AA, keyboard navigation, and responsive overflow checks across mobile, tablet, and desktop.

### Not yet accepted
- **Code-level CI acceptance achieved on exact HEAD `94db63e52b0b914d7800391d4eaa6dbdb72c7a9c`**: 87 backend tests, 9 frontend unit tests, 43 browser tests, typecheck, and production build all PASS. [CI #516](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51774701343).
- Migration 010 has **not** been applied. Neon Production schema/data/grants/RLS remain unchanged.
- Live PostgreSQL/RLS and transaction validation are not performed; in-memory route tests do not establish Production authorization.
- Admin-to-Guardian token delivery is manual/out-of-band; no email notification or automatic expiration cleanup is implemented.
- Physical device and real operator UAT require an approved deployment; no deployment has occurred.

**Release status remains IN PROGRESS.** No Neon Production operation, deployment, hosting, or DNS change was performed.


## Guardian transition least-privilege hardening — CI PASS #516 (2026-12-25)

**Verified exact HEAD:** `94db63e52b0b914d7800391d4eaa6dbdb72c7a9c`. [CI #516 PASS](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51774701343).

- Runtime has column-scoped SELECT/INSERT only on `parent_student_links`; SELECT excludes invitation hashes, expiry and consent audit metadata. No direct runtime UPDATE grant exists.
- Guardian acceptance/revocation use narrow SECURITY DEFINER functions with fixed search path and Guardian actor/role checks. Acceptance validates a 64-character SHA-256 hash and an unexpired pending invitation.
- Admin reissue uses a separate Admin-only function, checks active Guardian/Student accounts, and allows only revoked links or expired pending invitations. It refreshes consent verification audit fields and enforces a maximum seven-day expiry.
- Active links and unexpired pending invitations are not silently replaced; Admin receives HTTP 409.
- Migration contracts and route tests cover least-privilege grants, token secrecy, duplicate/active conflicts, acceptance replay, revocation, reissue after revocation, expired-token rejection and reissue after expiry.

**Still not accepted:** migration 010 is not applied to Neon Production; live PostgreSQL/RLS/function-owner validation remains unverified. No deployment, Production database mutation, hosting, or DNS change was performed. Release remains **IN PROGRESS**.


## Guardian least-privilege follow-up — source checkpoint

- Removed the Guardian direct-UPDATE policy from migration 010. Guardians cannot mutate relationship rows through ordinary SQL; acceptance and revocation are exclusively through scoped functions.
- Removed direct runtime INSERT privileges as well. Admin invite creation now calls `create_guardian_invitation`, which stamps the Admin actor into consent/invitation audit fields, verifies active Guardian and Student identities, validates a SHA-256 token digest and a maximum seven-day expiry, and permits reissue only through the existing revoked/expired-only function.
- The application no longer issues direct INSERT statements against `parent_student_links`.
- Migration contract coverage now asserts that no runtime DML privilege or Guardian UPDATE policy exists and checks the Admin-only SECURITY DEFINER creation function.
- This is source hardening, **not live database proof**. Migration 010 remains unapplied; PostgreSQL grants, policy interaction with the existing policies, function owner/BYPASSRLS posture and live denial cases must still be validated after explicit Production approval.
- No Neon Production access/change, deployment, hosting or DNS operation was performed.


---

## P0/P1 release-gate reconciliation — 2026-12-26

This is the current release decision and supersedes older checkpoint summaries in this document.

### Evidence verified
- CI #704 PASS on exact implementation SHA `9cb86a638e5624d4d3a57af8478a3b37234d5b40`.
- CI #705 SUCCESS on documentation SHA `944907498b6db16b97783ce414a6e479ccbe2f48`; the run has one completed job with successful fixture validation, Chromium setup, typecheck, backend/frontend tests, mocked H5P/xAPI browser tests and build.
- Current CI is database-free. It must remain so under the project's single-Neon-Production-main policy.
- H5P checksum-on-read, private/no-store Student asset caching, read-only storage reconciliation, review-only retention planning and iframe message-source checks are present in source.

### P0 blockers — not accepted
1. **Untrusted H5P execution isolation:** same-origin iframe and postMessage validation do not isolate package JavaScript from the application origin. A dedicated content origin and a verified restrictive browser policy are required.
2. **Backup/recovery:** no current evidence for Neon backup inclusion of H5P BYTEA tables, PITR, restore, RPO/RTO or a successful authorized recovery exercise.
3. **Production schema/storage:** source scanner exists but has not been run against Neon Production. No claim of Production readiness is made.

### P1 blockers — not accepted
1. Live Admin/Tutor/Student integration and authorization UAT are pending; CI uses fixtures/mocked APIs.
2. Manual keyboard, screen-reader and physical-device accessibility acceptance is pending.
3. Genuine Lumi interoperability remains deferred until the dashboard is accessible.

### Acceptance policy
- CI PASS is exact-SHA source evidence, not live database, backup, security-isolation or human UAT evidence.
- Do not create a second database/branch or use disposable PostgreSQL to simulate recovery.
- No Neon Production query, migration, data/schema/grant/RLS change, credential read, deployment or DNS/hosting change without separate explicit approval.
- Do not request genuine Lumi exports before the dashboard is accessible.

**Final disposition: IN PROGRESS — NOT READY.**


## Current release disposition — 2026-12-26

- Release remains **IN PROGRESS — NOT READY**. CI #717 is documentation/static/browser/typecheck/build verification on documentation SHA `85c652efedfddb4b5461f752bc74e2e01d082e6c`, not new application behavior.
- Latest code-bearing SHA recorded here: `dc9daf5ee90823fe8af549b1a56308d6c948575e`, CI #715 PASS.
- H5P preview, Student asset delivery and publication are fail-closed pending isolated content-origin implementation. Do not claim the Tutor-to-Student H5P journey is currently available.
- Neon Production read-only inspection found zero H5P package/blob/version/asset/material records; no Production writes, migration, grants/RLS changes, or restore test occurred.
- History retention metadata is 6 hours and no snapshots were listed; backup/restore, PITR, RPO/RTO remain NOT VERIFIED.
- H5P isolation is design-only; deployment is not approved; no hosting budget/provider/domain/DNS provisioning is approved.
- Genuine Lumi compatibility, human UAT, live Production transaction/RLS behavior, durable recovery drill, and deployment remain NOT VERIFIED / NOT RUN.


---

## Current execution directive and exact-SHA checkpoint — 2026-12-27

The operator has authorized continued GitHub pushes and repository finalization while explicitly deferring all Vercel-dependent work until Vercel deployment is intentionally resumed. Human verification is to begin only after an approved accessible environment exists.

### Completed in this checkpoint

- API error logging now uses a bounded sanitized label. Exception messages and potentially sensitive SQL, paths, connection strings and credentials are not emitted by the terminal Express error handler.
- Regression tests cover secret/path/message redaction and hostile custom error names.
- Exact HEAD `aded65ed8f396f289cb6e82babeb158a41a2353b` passed CI #931: Linux static/browser/typecheck/backend/frontend/build and Windows clean-clone/typecheck/backend/frontend/build. [CI #931](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51995947598).

### Explicitly skipped until deployment is resumed

- Vercel deployment, preview/review environment, production domain routing and live browser access.
- Dedicated isolated H5P content origin and its browser/security acceptance. H5P preview, Student asset delivery and publication remain fail-closed until that boundary is implemented and verified; a same-origin iframe or environment toggle is not sufficient.
- Human role UAT, physical-device/screen-reader review and genuine Lumi package interoperability. Genuine Lumi exports remain deferred until Tutor UX is accessible.

### Separate gates that deployment alone does not close

- Neon Production migration execution and live PostgreSQL/RLS/transaction proof remain unapproved. Do not apply migrations 009–014 or perform Production writes/queries without separate explicit approval for the exact operation.
- Production backup coverage, PITR, restore, RPO/RTO and recovery exercise remain unverified. Do not create an alternate database or Neon branch to simulate them.
- Production H5P storage reconciliation and Owner/Admin bootstrap remain unperformed.

### Operating boundaries

- Only GitHub branch `main`; no temporary or alternate branch.
- No Neon Production mutation, migration, grants/RLS change, credential read, hosting or DNS change.
- No manual Vercel deployment initiated as part of this work. GitHub pushes may trigger pre-existing provider integrations; this checkpoint does not treat that as authorization to operate Vercel.
- Synthetic fixtures, mocked API journeys and CI PASS are source-level evidence only; they do not establish live database behavior, H5P isolation, backup/restore, human UAT or production readiness.

**Disposition: IN PROGRESS — repository CI green at the checkpoint, but release acceptance remains open for the explicit environment/data/security gates above.**


---

## Consolidated final release decision — 2026-12-27

**NOT READY FOR PRODUCTION.** Owner, Admin LES, Tutor, Student, Guardian and Finance source work and DB-free automated contracts are present. API/auth/session protections, role boundaries, H5P package validation/storage/integrity, xAPI retry/replay, fixture-backed resume, Mantine role UI and targeted accessibility automation have repository evidence.

P0/P1 acceptance still open:
- H5P contains executable untrusted content. A dedicated cookie-isolated content origin and restrictive CSP/browser isolation proof are required before preview, publication or Student asset delivery. The current gate intentionally remains fail-closed.
- Live PostgreSQL session functions, RLS/grants, transaction rollback, locking/concurrency and cross-role isolation have not been proven. In-memory/fake-Pool tests are not equivalent.
- Production schema/storage reconciliation and migration application are not performed.
- Backup coverage, PITR, restore, RPO/RTO and a recovery exercise are not verified.
- Manual keyboard/screen-reader/device review, human role UAT and genuine Lumi interoperability await an approved accessible environment.

CI #934 / run 51999415369 passed on exact SHA 9a5a66fa5ecd523cb7e5a3c4d7b16c96e8beea7b (Linux and Windows): https://github.com/koenbroto25/les-cadas-lms/actions/runs/51999415369. A later docs commit needs a fresh exact-SHA run.

No Vercel deployment, Neon Production query/migration/schema/data/grant/RLS mutation, credential access, account bootstrap, hosting or DNS operation is authorized/performed here. No alternate branch or database is permitted. Genuine Lumi exports remain deferred until Tutor UX is accessible.


## Current P0/P1 checkpoint — 2026-12-27

| Gate | Status | Current evidence / remaining |
|---|---|---|
| Migration 015 | PASS | Applied on Neon Production main; Owner audit function runtime-only EXECUTE, Owner smoke pass, Admin/Tutor/Student/Guardian denied. |
| SECURITY DEFINER catalog | PASS — catalog | 26 functions, all fixed search_path, zero PUBLIC EXECUTE. |
| Role route denial | PASS — mocked Express | Cross-role matrix for Owner/Admin/Tutor/Student/Guardian/Finance; live populated-data RLS UAT remains open. |
| H5P isolated content origin | BLOCKED | Architecture and fail-closed regression added; separate registrable domain, hosting/TLS, signed asset grants and browser security acceptance remain. |
| Backup | PARTIAL | PowerShell custom-format pg_dump script with TOC/SHA-256 committed; not yet executed. New Neon snapshot rejected by provider snapshot limit. |
| Restore drill | BLOCKED | One-branch/one-database policy and no approved restore target; do not restore over Production as a test. |
| Finance layering | PARTIAL PASS | All nine Finance transition calls use FinanceRepository/FinanceService; other router SQL extraction remains. |
| API contract | PARTIAL PASS | OpenAPI 3.1 inventory covers 65 routes/59 paths; Auth and Finance write request schemas defined; remaining request and response schemas pending. |
| Finance DB transaction proof | BLOCKED | Static/mocked tests pass; real PostgreSQL locking, rollback, concurrency and FORCE RLS are not certified under current no-alternate-DB rule. |
| Full route-to-RLS traceability | IN PROGRESS | Role matrix and source contracts exist; complete action-to-policy/function/negative-test mapping remains. |
| Exact-SHA CI #1013 | PASS | [Run #1013](https://github.com/koenbroto25/les-cadas-lms/actions/runs/52016028173), SHA `59e39e7350ed4d37ead0da897b2f753dd75ad123`. |

**Release disposition:** NOT PRODUCTION-READY. Do not mark P0/P1 complete until the external H5P host, logical backup/restore acceptance, real role UAT and PostgreSQL transaction evidence are completed.


---

## Current finalization checkpoint — 2026-12-30

**Current code/test SHA:** `b5a7912c9f171b11b9d53e70fd44de8cb228d58b`  
**CI #1109:** PASS on exact SHA — https://github.com/koenbroto25/les-cadas-lms/actions/runs/52737422313

| Acceptance area | Status | Current evidence / remaining |
|---|---|---|
| Owner/Admin/Tutor/Student/Guardian selected contracts | AUTOMATED PASS | 207 backend, 11 frontend unit and 73 browser tests; real-account UAT remains |
| H5P archive validation | AUTOMATED PASS | 12 Python tests, including malformed JSON, missing dependency and missing library resource |
| H5P storage/version/checksum/reconciliation | SOURCE/CONTRACT PASS | Fake-Pool/static contracts and synthetic fixtures; live storage/restore proof remains |
| OpenAPI | PARTIAL | 65 operations/59 paths; 62 inventory-only, 3 response schemas pending |
| Route-to-RLS traceability | PARTIAL | Selected source/negative-role/SQL-scope tests; full action mapping and live RLS not proven |
| Accessibility | AUTOMATED BASELINE PASS | Selected five-role axe/responsive/browser checks; human keyboard/screen-reader/zoom/device signoff remains |
| Backup/recovery | PREPARED, NOT EXECUTED | Script/runbook and archive checks exist; no logical dump or restore drill evidenced |
| H5P isolated origin | BLOCKED | No separate registrable domain and cross-origin security proof |
| Tutor online access / Lumi | NOT VERIFIED / PENDING | T2 automated PASS; T3 online access absent; genuine Lumi acceptance waits for accessible dashboard and explicit approval |
| Release | NO-GO | External and human gates remain open |

CI #1107 passed but discovered only 9 H5P validator tests due test placement; corrected test registration is verified by CI #1109 with 12 tests. CI #1108 was cancelled by the subsequent corrective push and is not counted.

No Vercel deployment, Neon Production mutation/migration/seed, credential access, hosting/DNS/TLS provisioning, account bootstrap, cloud/paid provisioning or restore operation was performed. Release approval is separate from CI.
