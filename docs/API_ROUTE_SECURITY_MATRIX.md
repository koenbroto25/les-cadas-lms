# API Route Security Matrix

> **Current operating boundary — 2026-12-27.** Work remains on GitHub `main` and the single Neon Production `main`. Migration 015 is applied and verified; no further Production schema/data/grant/RLS mutation, migration, credential read, account provisioning, hosting/DNS change or deployment is authorized without separate explicit approval. H5P delivery/publication remains fail-closed pending a different-registrable-domain content host. This matrix is source-level evidence, not populated-data RLS or live-user UAT.


Updated: 2026-12-31  
Repository: `koenbroto25/les-cadas-lms`  
Branch: `main` only

## Purpose and limits

This is a source-level inventory of Express route registrations and their declared middleware. It is not proof of live database/RLS enforcement, deployed behavior, or a complete penetration test. Automated tests assert route-family middleware ordering, explicit role guards, auth endpoint classification, and route inventory counts. Query-level class/enrollment scope still requires endpoint-by-endpoint review and negative tests.

Runtime roles in Production now include `owner`, `admin`, `teacher`, `student`, and `guardian`. Migrations 010 and 011 are applied on canonical Neon Production `main`; Guardian link policies and distinct Owner identity guards are live. See `docs/ROLE-RLS-AUDIT.md` and `docs/NEON_MAIN_READ_ONLY_AUDIT_2026-12-27.md` for verified catalog and negative-check evidence. Real linked-account UAT remains open.

## Route inventory

The current source inventory contains 77 API route declarations across nine route modules: Auth 9, Owner 10, Admin 11, Catalog 4, Tutor 1, Learning 17, xAPI 3, Guardian 4, and Finance 18.

| Mounted prefix | Method + path | Declared gate | Data-scope review |
|---|---|---|---|
| `/api/auth` | POST /login | Public; credentials verified by auth lookup | Token/session function contract |
| `/api/auth` | POST /password/change | requireAuth | Current actor only; session revocation |
| `/api/auth` | GET /admin/bootstrap/status | Public status | No account data returned |
| `/api/auth` | POST /admin/bootstrap | Public endpoint; constant-time bootstrap token required | First Admin creation only; operator-controlled |
| `/api/auth` | POST /owner/bootstrap | Public endpoint; constant-time OWNER_BOOTSTRAP_TOKEN and rate limit | Atomic one-time Owner creation; no session returned |
| `/api/owner` | GET /overview | requireAuth + owner | Role-checked SECURITY DEFINER aggregate function; no direct learner identity, enrollment, attempt, progress, Guardian-link or audit-row access |
| `/api/owner` | GET /audit | requireAuth + owner | Bounded page (1–100), action/entity/date filters; SECURITY DEFINER projection returns actor label and event identifiers but omits free-form metadata |
| `/api/owner` | GET /admins; POST /admins; PATCH /admins/:adminId | requireAuth + owner | Owner-only Admin list/create/edit; role is fixed to admin, password hash is never returned, mutations append audit events |
| `/api/owner` | POST /admins/:adminId/password; POST /admins/:adminId/revoke-sessions | requireAuth + owner | Password reset and session revocation; all existing sessions are revoked on password reset |
| `/api/owner` | POST /admins/:adminId/deactivate; POST /admins/:adminId/reactivate; DELETE /admins/:adminId | requireAuth + owner | Deactivate/reactivate and guarded permanent deletion; deletion is rejected when retained operational records reference the Admin |
| `/api/auth` | POST /admin/password/forgot | Public, rate-limited | Generic response; email delivery token flow |
| `/api/auth` | POST /admin/password/reset | Public, rate-limited | One-time reset token |
| `/api/auth` | GET /me | requireAuth | Current session actor |
| `/api/auth` | POST /logout | Public; token is optional | Deletes only supplied session token |
| `/api/admin` | GET /users | requireAuth + admin | Admin-scoped list; query/RLS review remains |
| `/api/admin` | POST /users | requireAuth + admin | Creates Tutor/Student/Guardian; Admin creation blocked |
| `/api/admin` | PATCH /users/:userId | requireAuth + admin | User ID validated; RLS and self-deactivation safeguards |
| `/api/admin` | GET /classes | requireAuth + admin | Admin class list; query/RLS review remains |
| `/api/admin` | POST /classes | requireAuth + admin | Admin-only create |
| `/api/admin` | PATCH /classes/:classId | requireAuth + admin | Admin-only update |
| `/api/admin` | POST /classes/:classId/teachers | requireAuth + admin | Assignment mutation; FK/constraint review |
| `/api/admin` | POST /classes/:classId/students | requireAuth + admin | Enrollment mutation; FK/constraint review |
| `/api/admin` | DELETE /classes/:classId/teachers/:teacherId | requireAuth + admin | Assignment removal |
| `/api/admin` | PATCH /classes/:classId/students/:studentId | requireAuth + admin | Enrollment status mutation |
| `/api/admin` | POST /guardians/:guardianId/invitations | requireAuth + admin | Admin verifies guardian authority, records consent verification, issues one-time hashed token; guardian acceptance still required |
| `/api/admin` | GET /subjects | requireAuth + admin | Catalog list |
| `/api/admin` | POST /subjects | requireAuth + admin | Catalog create |
| `/api/admin` | PATCH /subjects/:subjectId | requireAuth + admin | Catalog update |
| `/api/admin` | POST /classes/:classId/subjects | requireAuth + admin | Class-subject assignment |
| `/api/teacher` | GET /classes/:classId/students | requireAuth + teacher | Query filters assigned class by current teacher |
| `/api` | POST /h5p/blob-read-url | Ed25519-signed short-lived H5P bearer grant; no LMS session cookie | Verifies signature, expiry, asset scope and shared revocation; checks immutable manifest; issues exact-path private Blob GET URL capped at 30 seconds |
| `/api` | GET /teacher/classes | requireAuth + teacher or admin | Admin sees active classes; Tutor is filtered to assigned classes |
| `/api` | GET /teacher/classes/:classId/materials | requireAuth + teacher or admin | Admin can view materials in active classes; Tutor only assigned class |
| `/api` | POST /teacher/materials | requireAuth + teacher or admin | Admin can create across active classes; Tutor insert-select requires assigned class subject |
| `/api` | PUT /teacher/materials/:materialId/h5p-package | requireAuth + teacher or admin | Admin can upload across active classes; Tutor assignment check plus locked draft recheck |
| `/api` | GET /teacher/materials/:materialId/h5p-versions | requireAuth + teacher or admin | Admin can inspect all active-class versions; Tutor sees assigned class only |
| `/api` | GET /teacher/materials/:materialId/h5p-preview/* | requireAuth + teacher or admin | Admin/Tutor draft-package scope; private/no-store |
| `/api` | POST /teacher/materials/:materialId/h5p-grant | requireAuth + teacher or admin | Issues short-lived draft preview grant for the assigned Tutor/Admin scope; requires isolated content-host readiness |
| `/api` | POST /h5p-grants/revoke | requireAuth + teacher, admin or student | Verifies signed grant ownership and writes JTI to shared Upstash revocation store; fails closed when unavailable |
| `/api` | POST /student/materials/:materialId/h5p-grant | requireAuth + student | Issues short-lived grant only for published H5P material with active student enrollment; requires isolated content-host readiness |
| `/api` | PATCH /teacher/materials/:materialId | requireAuth + teacher or admin | Admin can edit/publish/archive across active classes; Tutor remains assignment-scoped |
| `/api` | GET /teacher/results | requireAuth + teacher | Tutor assignment scope requires deeper review |
| `/api` | GET /student/materials/:materialId/h5p-content/* | requireAuth + student | Published/enrollment gate |
| `/api` | GET /student/classes | requireAuth + student | Current student enrollment scope |
| `/api` | POST /student/materials/:materialId/open | requireAuth + student | Published/enrollment gate |
| `/api` | GET /student/materials | requireAuth + student | Current student enrollment scope |
| `/api` | GET /student/progress | requireAuth + student | Current student progress scope |
| `/api/student` | POST /materials/:materialId/xapi | requireAuth + student | Published/enrollment gate; server-derived actor; event ID idempotency |
| `/api/student` | GET /materials/:materialId/h5p-state | requireAuth + student | Own learner state only; published H5P material and active enrollment; RLS policy in migration 009 |
| `/api/student` | PUT /materials/:materialId/h5p-state | requireAuth + student | Bounded state payload; own learner state only; reset/clear semantics; RLS policy in migration 009 |
| `/api/guardian` | GET /children | requireAuth + guardian | Active guardian/student links only; summary excludes student email |
| `/api/guardian` | GET /children/:studentId | requireAuth + guardian | Linked child classes and progress only; unlinked IDs return 404 |
| `/api/guardian` | POST /invitations/accept | requireAuth + guardian | One-time SHA-256 token, expiry, authenticated explicit acceptance, audit event |
| `/api/guardian` | DELETE /children/:studentId | requireAuth + guardian | Guardian can revoke own link; audit event; subsequent reads are denied |

## Finance routes

Finance routes are mounted at `/api/finance` and install `requireAuth` before route registration. Each handler then checks its explicit role (`admin`, `owner`, `student`, or `guardian`). Privileged financial mutations call narrowly scoped transaction functions in `database/migrations/013_finance_transaction_functions.sql`; the API does not accept actor IDs from the browser. Invoice issuance, package/expense proposals, payment recording, Owner verification/decisions, in-app outbox dispatch and read-only reconciliation are present in source. Their route tests use a deterministic fake Pool and migration assertions are static; neither is proof of PostgreSQL behavior, FORCE RLS, function ownership, or true concurrent transaction safety.

| Mounted prefix | Method + path | Role | Transaction boundary |
|---|---|---|---|
| `/api/finance` | GET /billing/invoices | Student, Guardian | Own/linked-student invoice query; RLS scope is source-only |
| `/api/finance` | GET /admin/invoices | Admin | Invoice listing |
| `/api/finance` | POST /admin/payments | Admin | `finance_record_payment` atomic receipt reservation |
| `/api/finance` | GET /admin/students; GET /admin/packages | Admin | Active reference data |
| `/api/finance` | POST /admin/invoices | Admin | `finance_issue_invoice` server-side package price and idempotency |
| `/api/finance` | POST /admin/package-proposals | Admin | `finance_submit_package_proposal` |
| `/api/finance` | POST /admin/expenses | Admin | `finance_submit_expense` |
| `/api/finance` | GET /owner/reconciliation | Owner | Read-only cashbook/source comparison |
| `/api/finance` | POST /owner/notifications/dispatch | Owner | `finance_dispatch_notification_outbox` bounded batch |
| `/api/finance` | GET /owner/overview; GET /owner/approvals | Owner | Aggregate and pending-review queries |
| `/api/finance` | POST /owner/payments/:id/verify | Owner | `finance_verify_payment` |
| `/api/finance` | POST /owner/payments/:id/reject | Owner | `finance_reject_payment`; reason required, no cashbook reversal |
| `/api/finance` | POST /owner/expenses/:id/decision | Owner | `finance_decide_expense` |
| `/api/finance` | POST /owner/settings/:id/decision | Owner | `finance_decide_settings_proposal` |
| `/api/finance` | GET /notifications | Any authenticated role | Recipient-scoped inbox read |
| `/api/finance` | POST /notifications/:id/read | Any authenticated role | Recipient-scoped read-state update |

## Explicitly public / token-based auth routes

- Login is intentionally public.
- Bootstrap status is public and reports only availability.
- First-Admin bootstrap is protected by a configured high-entropy bootstrap token and rate limit. It is not a user self-registration endpoint and must remain an operator-controlled action.
- First-Owner bootstrap is protected by a separate server-only OWNER_BOOTSTRAP_TOKEN and rate limit. The database function serializes attempts and refuses a second Owner; the endpoint returns no session. Remove the token after provisioning.
- Password forgot/reset are token-based public flows and rate-limited.
- Logout accepts no session as a valid no-op and clears the cookie.
- Password change and session identity require authentication.

## Route-level controls observed

- Admin router installs `requireAuth` and `requireAdmin` before route declarations.
- Catalog router installs `requireAuth` and `adminOnly` before route declarations.
- Tutor router installs `requireAuth` and `teacherOnly` before route declarations.
- Learning router installs `requireAuth` globally; shared material-authoring routes allow Admin or Tutor, with Admin-wide active-class scope and Tutor assignment scope. Student routes remain Student-only; results remain Tutor-only.
- xAPI router installs `requireAuth` and `studentOnly` before route declarations.
- Guardian router installs `requireAuth` and `guardianOnly` before route declarations; only invitation acceptance and own-link revocation mutate guardian-link state.
- Owner router installs `requireAuth` and `requireOwner` before route declarations; Owner does not inherit Admin routes. Overview and audit call role-checked SECURITY DEFINER read models; Owner Admin lifecycle routes are separately role-guarded, fixed to role='admin', audited and covered by route tests. Migration 016 adds the Owner-only RLS policy for Admin rows and remains source-only pending explicit Production migration approval.
- Guardian router installs `requireAuth` and `guardianOnly` before route declarations; all four routes are read-only except explicit invitation acceptance and link revocation.
- Mutation routes are additionally covered by the application same-origin mutation guard.
- Login, bootstrap, and password recovery endpoints have rate-limit middleware at application mount.

## Remaining audit actions

1. Source-level SQL scope assertions now cover assigned Tutor class/material/roster/results reads, Student active enrollment/published material/progress scope, and xAPI cross-student event replay handling (`backend/test/sql-scope-contract.test.cjs`).
2. Live negative authorization tests against a database are still pending; CI in this repository is intentionally DB-free and no Neon Production testing is authorized.
3. Verify RLS policy/grant behavior against the approved Production schema only after explicit permission; do not infer from source.
4. Guardian migration 010 and Owner migration 011 are already applied to canonical Production `main`. Do not reapply them. Any future migration still requires explicit approval for its exact operation and target.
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
- The latest code batch centralizes role decisions in `backend/src/authorization.ts` and adds unit tests for unauthenticated 401, wrong-role 403, route-specific error codes and allowed roles, including Guardian.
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


## H5P learner-state routes — prepared schema contract (2026-12-25)

The xAPI router now exposes three student-only route declarations: xAPI event ingestion plus GET/PUT learner-state endpoints. The state endpoints require a published H5P material and active enrollment, derive the actor from the authenticated session, and store state separately from scored attempts. The migration `009_h5p_content_user_data.sql` defines per-student/material/sub-content rows, FORCE RLS, a student self-scope policy, and least-privilege runtime grants.

Migration 009 is committed as a reviewed migration artifact only. It has **not** been applied to Neon Production. Production migration and live PostgreSQL/RLS acceptance remain explicitly approval-gated. CI tests exercise the real Express route stack with a deterministic in-memory Pool and static migration contracts; they are not PostgreSQL/RLS proof.


## Guardian link state transition privilege boundary

The runtime role has column-scoped SELECT/INSERT on `parent_student_links`, with no SELECT access to token hashes, expiry or consent-verification metadata and no direct UPDATE privilege. Guardian acceptance and revocation use `public.accept_guardian_invitation(text)` and `public.revoke_guardian_student_link(uuid)`; both are SECURITY DEFINER with fixed search path and require the authenticated Guardian identity/role. Acceptance additionally validates the 64-character token hash and unexpired pending link. Admin reissue uses `public.reissue_guardian_invitation(uuid, uuid, text, timestamptz)`, requires the Admin context and active Guardian/Student accounts, and permits only revoked links or expired pending invitations with a maximum seven-day expiry. PUBLIC EXECUTE is revoked; EXECUTE is granted to `les_cadas_runtime`. Active links and unexpired pending invitations return HTTP 409.


## Finance API — role and transaction boundaries (2026-12-26)

| Route | Role | Transaction boundary |
|---|---|---|
| `GET /api/finance/admin/students` | Admin | Active student directory, read-only |
| `GET /api/finance/admin/packages` | Admin | Active package catalog, read-only |
| `POST /api/finance/admin/invoices` | Admin | `finance_issue_invoice`: server-derived active package price, row share lock, advisory idempotency lock, audit and outbox |
| `POST /api/finance/admin/package-proposals` | Admin | `finance_submit_package_proposal`: validated proposal, advisory idempotency lock, audit and Owner outbox |
| `POST /api/finance/admin/expenses` | Admin | `finance_submit_expense`: pending expense, advisory idempotency lock, audit and Owner outbox |
| `POST /api/finance/admin/payments` | Admin | `finance_record_payment`: invoice row lock, remaining-balance cap, advisory idempotency lock, audit and Owner outbox |
| `GET /api/finance/owner/reconciliation` | Owner | Read-only comparison of cashbook entries with verified payments and approved expenses |
| `POST /api/finance/owner/notifications/dispatch` | Owner | `finance_dispatch_notification_outbox`: bounded batch, `FOR UPDATE SKIP LOCKED`, recipient-scoped in-app inbox creation |

All finance routes are behind session authentication and route-level role checks. Privileged mutations are intended to execute through narrowly granted SECURITY DEFINER functions with a fixed search path; API code does not accept actor IDs from the browser.

**Evidence boundary:** Finance route tests use the deterministic fake Pool. SQL migration checks are static assertions only. Neither proves PostgreSQL parsing, function ownership/BYPASSRLS behavior, grants, FORCE RLS, advisory lock behavior, or real transaction rollback. Migrations 010–013 remain source-only and Neon Production remains untouched. Outbox delivery in this phase is an Owner-triggered bounded in-app dispatch operation; no external email provider or scheduled worker is enabled.

## Production migration 015 and full audit status — 2026-12-27

Migration 015 is now applied on Neon Production canonical `main`. `public.app_owner_audit_page(...)` is SECURITY DEFINER with fixed `search_path`, checks Owner role, omits free-form audit metadata, and is executable only by `les_cadas_runtime` (non-BYPASSRLS). PUBLIC and privileged login role `les_cadas_app` do not have EXECUTE. Owner smoke invocation succeeded; Admin role was denied. The historical notes above that state migration 015 is pending/source-only are superseded by this dated status.

Current catalog evidence: 32/32 public tables RLS-enabled, 15 FORCE RLS, 78 policies, 26 SECURITY DEFINER functions, migration registry 001–015. This does not replace populated-data RLS tests or live role UAT. Full backend/frontend/API findings are in `docs/FULL_APPLICATION_AUDIT_2026-12-27.md`.

## P0/P1 follow-up — 2026-12-27
- Cross-role dynamic route denial now explicitly covers Owner, Admin, Tutor, Student, Guardian and Finance route families. Denials must happen before a transaction client opens.
- Finance role matrix remains 18 endpoints; all nine privileged Finance transition calls are mediated by FinanceService/FinanceRepository while route middleware and actor-scoped transaction boundaries remain in the HTTP layer.
- This improves source-level layering but does not constitute complete OpenAPI 3.1 coverage or live PostgreSQL/RLS/concurrency proof.
- H5P content remains fail-closed pending a separately hosted different-registrable-domain origin. See docs/H5P_CONTENT_ISOLATION_ARCHITECTURE.md.
- Backup procedure: see docs/PRODUCTION_BACKUP_RECOVERY_RUNBOOK.md; logical dump and full restore remain pending.

## OpenAPI route inventory — 2026-12-27
- Machine-readable inventory: docs/openapi.json, OpenAPI 3.1.0.
- Coverage: 77 Express route declarations across 69 unique paths, verified against source by backend/test/api-openapi-inventory.test.cjs.
- Cookie session security and x-required-roles annotations are included.
- The specification deliberately marks request/response schemas as inventory-only. Endpoint-specific schemas and generated client compatibility remain P1 work.


## Machine-readable OpenAPI inventory

See [docs/openapi.json](openapi.json), OpenAPI 3.1.0. It inventories all 77 route declarations across 69 paths, includes cookie-session security and role annotations, and defines success response envelopes and request schemas for Auth, Finance, and the new Owner Admin lifecycle endpoints. Several legacy request schemas still use GenericObject and should be expanded before treating the document as a fully typed generated-client contract.


## Current schema and traceability debt — 2026-12-30

The source inventory remains **77 route declarations across 69 unique paths** and is asserted by `backend/test/api-openapi-inventory.test.cjs`. Current OpenAPI 3.1 maturity is:
- 62 operations: `inventory-only; endpoint-specific request/response schemas remain to be completed`.
- 3 operations: request schema exists but response schema is pending (Admin bootstrap, Owner bootstrap, Owner expense decision).
- Cookie-session security and `x-required-roles` annotations are present; they are not substitutes for endpoint-specific schemas.

Selected route-family guard, malformed-ID and cross-role pre-transaction denial tests exist, and source-level SQL scope assertions cover key Tutor/Student/Guardian/xAPI paths. Full action-by-action mapping from every route to middleware, query scope, RLS policy/function, and positive/negative test is still **IN PROGRESS**. Live PostgreSQL/RLS/transaction/concurrency proof remains NOT VERIFIED and approval-gated.

Latest exact-SHA CI #1109 passes on `b5a7912c9f171b11b9d53e70fd44de8cb228d58b`: backend 207, frontend unit 11, browser 73, H5P archive validator 12, typecheck and Linux/Windows builds. This is repository-level evidence only.


## 2027-01-01 — Batch security mapping and negative-test status

The 77-operation inventory above is the route declaration index. The following source-to-policy mapping identifies the enforcement layers and the evidence currently exercised by automated tests; it must not be interpreted as proof that every individual SQL statement has passed a live RLS test.

| API family | Route modules | SQL/RLS enforcement boundary | Automated negative evidence | Remaining evidence |
|---|---|---|---|---|
| Auth (9) | `backend/src/auth.ts` | Narrow `app_auth_*` SECURITY DEFINER functions; session identity lookup; current-actor password change | Auth contract tests, missing-session and invalid-role tests | Live function grants/catalog and session revocation UAT |
| Owner (10) | `backend/src/owner.ts` | Owner-only runtime context; migration 011/015/016 functions and audit projection | Owner/Admin route integration and cross-role route matrix | Live Owner account lifecycle RLS and populated-data negative tests |
| Admin (11) | `backend/src/admin.ts` | `withUserContext`, runtime role and RLS policies on users/classes/enrollments | Admin route integration and role-boundary tests | Per-handler cross-tenant data fixtures and live RLS verification |
| Catalog (4) | `backend/src/catalog.ts` | Admin guard; subjects/class-subject relationships under runtime RLS | Route inventory and role-boundary tests | SQL predicate-to-policy proof per mutation |
| Tutor (1) | `backend/src/teacher.ts` | Assigned-class predicate plus RLS | Tutor route integration and cross-role tests | Cross-class two-Tutor negative data fixture |
| Learning (17) | `backend/src/learning.ts` | Role guard plus class assignment/enrollment/publication SQL and RLS; H5P grants bound to actor | Learning route contract, H5P enrollment/assignment/grant-owner assertions | Full per-endpoint two-account SQL fixture coverage and deployed-origin acceptance |
| xAPI (3) | `backend/src/xapi.ts` | Student actor derived server-side; active enrollment and published material checks | xAPI route integration, replay and actor-spoofing tests | Live cross-student RLS and production event ingestion |
| Guardian (4) | `backend/src/guardian.ts` | Active Guardian/student link RLS and authenticated acceptance | Guardian route integration and unlinked-ID denial tests | Real linked-account UAT and live populated-data negative tests |
| Finance (18) | `backend/src/finance.ts` | Explicit role checks, runtime RLS and narrow finance SECURITY DEFINER functions | Finance route integration and migration contract tests | Full operation-by-operation account/tenant negative fixtures and live RLS proof |

### Newly added regression assertions

- H5P Student grant SQL must require published H5P material, active class, active enrollment for the requesting student, and bind `subjectId` to the authenticated actor.
- H5P Tutor grant SQL must require a draft package and the assigned Tutor (or Admin exception); revocation must reject a grant whose signed `subjectId` differs from the authenticated actor.
- H5P Blob-store tests reject a manifest whose storage key is tampered and reject an asset whose manifest hash is forged.
- Existing grant tests already cover expiry, signature tampering, wrong material, out-of-scope paths, revocation and shared-reader/writer behavior.

### Acceptance boundary

The source inventory covers all 77 declared operations, but a complete endpoint-by-endpoint mapping from each handler SQL statement to exact table, policy, function and grant is still **OPEN**. Existing role-boundary tests cover representative route families, not all 77 operations with two real users and populated rows. No Production migration, data mutation or live credential test was performed. Do not mark Gate C or the 77-operation security acceptance complete until the remaining per-operation and live RLS evidence exists.
