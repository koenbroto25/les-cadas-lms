# API Route Security Matrix

Updated: 2026-12-25  
Repository: `koenbroto25/les-cadas-lms`  
Branch: `main` only

## Purpose and limits

This is a source-level inventory of Express route registrations and their declared middleware. It is not proof of live database/RLS enforcement, deployed behavior, or a complete penetration test. Automated tests assert route-family middleware ordering, explicit role guards, auth endpoint classification, and route inventory counts. Query-level class/enrollment scope still requires endpoint-by-endpoint review and negative tests.

Legacy runtime roles remain `admin`, `teacher`, and `student`. Target roles Owner, Admin LES, Tutor, Student, Parent/Guardian are not yet implemented in the runtime.

## Route inventory

The current source inventory contains 37 API route declarations across the six route modules: Auth 8, Admin 10, Catalog 4, Tutor 1, Learning 13, and xAPI 1.

| Mounted prefix | Method + path | Declared gate | Data-scope review |
|---|---|---|---|
| `/api/auth` | POST /login | Public; credentials verified by auth lookup | Token/session function contract |
| `/api/auth` | POST /password/change | requireAuth | Current actor only; session revocation |
| `/api/auth` | GET /admin/bootstrap/status | Public status | No account data returned |
| `/api/auth` | POST /admin/bootstrap | Public endpoint; constant-time bootstrap token required | First Admin creation only; operator-controlled |
| `/api/auth` | POST /admin/password/forgot | Public, rate-limited | Generic response; email delivery token flow |
| `/api/auth` | POST /admin/password/reset | Public, rate-limited | One-time reset token |
| `/api/auth` | GET /me | requireAuth | Current session actor |
| `/api/auth` | POST /logout | Public; token is optional | Deletes only supplied session token |
| `/api/admin` | GET /users | requireAuth + admin | Admin-scoped list; query/RLS review remains |
| `/api/admin` | POST /users | requireAuth + admin | Creates Tutor/Student only; Admin creation blocked |
| `/api/admin` | PATCH /users/:userId | requireAuth + admin | User ID validated; RLS and self-deactivation safeguards |
| `/api/admin` | GET /classes | requireAuth + admin | Admin class list; query/RLS review remains |
| `/api/admin` | POST /classes | requireAuth + admin | Admin-only create |
| `/api/admin` | PATCH /classes/:classId | requireAuth + admin | Admin-only update |
| `/api/admin` | POST /classes/:classId/teachers | requireAuth + admin | Assignment mutation; FK/constraint review |
| `/api/admin` | POST /classes/:classId/students | requireAuth + admin | Enrollment mutation; FK/constraint review |
| `/api/admin` | DELETE /classes/:classId/teachers/:teacherId | requireAuth + admin | Assignment removal |
| `/api/admin` | PATCH /classes/:classId/students/:studentId | requireAuth + admin | Enrollment status mutation |
| `/api/admin` | GET /subjects | requireAuth + admin | Catalog list |
| `/api/admin` | POST /subjects | requireAuth + admin | Catalog create |
| `/api/admin` | PATCH /subjects/:subjectId | requireAuth + admin | Catalog update |
| `/api/admin` | POST /classes/:classId/subjects | requireAuth + admin | Class-subject assignment |
| `/api/teacher` | GET /classes/:classId/students | requireAuth + teacher | Query filters assigned class by current teacher |
| `/api` | GET /teacher/classes | requireAuth + teacher | Query filters class assignment by current teacher |
| `/api` | GET /teacher/classes/:classId/materials | requireAuth + teacher | Query filters class assignment by current teacher |
| `/api` | POST /teacher/materials | requireAuth + teacher | Insert-select requires assigned class subject |
| `/api` | PUT /teacher/materials/:materialId/h5p-package | requireAuth + teacher | Assignment check plus locked draft recheck |
| `/api` | GET /teacher/materials/:materialId/h5p-versions | requireAuth + teacher | Query filters assigned class |
| `/api` | GET /teacher/materials/:materialId/h5p-preview/* | requireAuth + teacher | Query filters assigned class; private/no-store |
| `/api` | PATCH /teacher/materials/:materialId | requireAuth + teacher | Assignment and publication gate require deeper review |
| `/api` | GET /teacher/results | requireAuth + teacher | Tutor assignment scope requires deeper review |
| `/api` | GET /student/materials/:materialId/h5p-content/* | requireAuth + student | Published/enrollment gate |
| `/api` | GET /student/classes | requireAuth + student | Current student enrollment scope |
| `/api` | POST /student/materials/:materialId/open | requireAuth + student | Published/enrollment gate |
| `/api` | GET /student/materials | requireAuth + student | Current student enrollment scope |
| `/api` | GET /student/progress | requireAuth + student | Current student progress scope |
| `/api/student` | POST /materials/:materialId/xapi | requireAuth + student | Published/enrollment gate; server-derived actor; event ID idempotency |

## Explicitly public / token-based auth routes

- Login is intentionally public.
- Bootstrap status is public and reports only availability.
- First-Admin bootstrap is protected by a configured high-entropy bootstrap token and rate limit. It is not a user self-registration endpoint and must remain an operator-controlled action.
- Password forgot/reset are token-based public flows and rate-limited.
- Logout accepts no session as a valid no-op and clears the cookie.
- Password change and session identity require authentication.

## Route-level controls observed

- Admin router installs `requireAuth` and `requireAdmin` before route declarations.
- Catalog router installs `requireAuth` and `adminOnly` before route declarations.
- Tutor router installs `requireAuth` and `teacherOnly` before route declarations.
- Learning router installs `requireAuth` globally and each route declares a Tutor or Student role guard.
- xAPI router installs `requireAuth` and `studentOnly` before route declarations.
- Mutation routes are additionally covered by the application same-origin mutation guard.
- Login, bootstrap, and password recovery endpoints have rate-limit middleware at application mount.

## Remaining audit actions

1. Source-level SQL scope assertions now cover assigned Tutor class/material/roster/results reads, Student active enrollment/published material/progress scope, and xAPI cross-student event replay handling (`backend/test/sql-scope-contract.test.cjs`).
2. Live negative authorization tests against a database are still pending; CI in this repository is intentionally DB-free and no Neon Production testing is authorized.
3. Verify RLS policy/grant behavior against the approved Production schema only after explicit permission; do not infer from source.
4. Reconcile legacy roles with the target Owner/Admin LES/Tutor/Student/Parent contract via proposal and DB-free tests before any migration.
5. Treat this matrix as a living artifact: update route counts and tests whenever routes are added, removed or moved.

## Evidence

- Static contract test: `backend/test/route-security-matrix.test.cjs`.
- Existing tests: `backend/test/xapi-validation.test.cjs`, `backend/test/xapi-contract.test.cjs`, `backend/test/security.test.cjs`.
- CI #310 on `2e81fa1556097761d8f799a6cadbd7475fd775a6` exposed an incorrect expected count (14 instead of 13) in two inventory assertions. The correction passed all workflow stages in CI #311 on exact SHA `adffaf5db9bd2ab689016796fdc59a0b200c1e7d`.


## Additional authorization and scanner evidence — 2026-12-25

### CI and code changes
- CI #342 PASS on `99f9c794d66f0d8831b5e48512fda7b9d1b7c471`: fixed missing TypeScript declaration for the H5P event classifier.
- CI #343 PASS on `49904c7b25140baa4ee5218b0c1d18b5e7a68991`: read-only H5P scanner implementation typechecks.
- CI #344 failed because the scanner test mock matched two similar SQL fragments incorrectly; CI #345 PASS on `793162ec5eadde8186185b8670ccbb238784bef2` after correction.
- CI #346 PASS on `89f9322d4d719dde6bda34953e4146cb9e11423d`; all CI stages passed.

### Authorization test classification
- The latest code batch centralizes role decisions in `backend/src/authorization.ts` and adds unit tests for unauthenticated 401, wrong-role 403, route-specific error codes and allowed roles.
- The same helper is used by Admin, Catalog, Tutor, Learning and xAPI middleware.
- Cross-class, inactive-enrollment, unpublished-material and cross-student query scope remains covered by source-level SQL contracts. These tests do not execute real authenticated route requests against PostgreSQL.
- The role-helper code batch is awaiting its own exact-SHA CI. Do not count it as a terminal PASS until that run completes.

### H5P scanner boundary
- Scanner checks `SHOW transaction_read_only` as its first statement and refuses to continue unless the current transaction is read-only.
- It requires the caller to provide a client already in an explicit `BEGIN READ ONLY` transaction.
- Mock tests passed in CI #345/#346. This does not prove Production schema, RLS, grants or actual data integrity.
- No Neon Production query, migration, grant, RLS change or cleanup was performed.

### Open security work
1. Dynamic cross-class and enrollment negative tests still need an approved isolated test database or a route harness with injected mock clients.
2. Review every Admin mutation for transaction context, audit trail and least privilege.
3. Reconcile legacy roles (`admin/teacher/student`) with the target role model without migration until explicit approval.
4. Keep Production verification and all mutations approval-gated.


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


## Admin mutation audit-contract checkpoint — CI #357 (2026-12-25)

- backend/test/route-security-matrix.test.cjs now asserts that all eight Admin mutation routes use withUserContext(actor(request), ...) and include an INSERT INTO audit_events operation.
- Exact-SHA CI #357 / run 51750014073 PASS on 4a2ce770e76705a4dbadfa6cd0d91c750c98b8c6.
- Classification: source-level contract only. It confirms the current route source contains actor-context and audit-write patterns; it does not execute the routes, prove transaction commit/rollback behavior, or verify persisted audit rows in PostgreSQL.
- Dynamic negative authorization tests and approved live RLS verification remain open. No Neon Production query or mutation was performed.


## Dynamic route verification checkpoint — CI #364 (2026-12-25)

A new test-only Pool injection is guarded by NODE_ENV=test and is not exposed as an HTTP endpoint. Supertest now exercises the real Express route/middleware stack with a deterministic in-memory Pool substitute.

| Scenario | Dynamic result | Scope |
|---|---|---|
| Missing session to Student xAPI | 401 | Express/auth route |
| Teacher role to Student xAPI | 403 | Express role middleware |
| Student role to Tutor classes | 403 before transaction client | Express role middleware |
| Inaccessible/unpublished/inactive enrollment fixture | 404, no attempt/progress writes | xAPI route with fake Pool |
| Exact xAPI replay | Duplicate, no additional attempt | xAPI route with fake Pool |
| Same event ID with changed payload | 409 conflict | xAPI route with fake Pool |
| Lower incomplete score after completion | Completion and best score do not regress | Progress route with fake Pool |
| Eight concurrent distinct events | Attempt numbers 1–8; progress increments eight times | Fake Pool lock simulation |

Exact CI #364 / run 51752796935 PASS on SHA b31cb8b182dc01323b971fc051e3d963fb86248f.

**Evidence boundary:** these are dynamic Express route and application-flow tests, not PostgreSQL integration tests. They do not prove RLS, PostgreSQL advisory-lock semantics, transaction rollback/isolation, or live cross-workspace data isolation. Those remain open and approval-gated for Production.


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
