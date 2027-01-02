# LES CADAS LMS — Role Feature and System Traceability

**Audit date:** 2026-12-27  
**Source baseline:** GitHub main, roadmap commit d226f34adaedd1d6b42744be6bad58be9850b211  
**Purpose:** repository-grounded R0 inventory for roadmap Section 13.84. This is a source-code audit, not proof of live Production behavior or human UAT.

## 1. Executive assessment

| Area | Current source evidence | Assessment |
|---|---|---|
| Owner | Aggregate governance, Owner Finance approvals/reconciliation, filtered/paginated audit read model and Owner-only audit workspace | R2 source implementation and DB-free CI complete; live Neon audit UAT remains pending separately approved migration 015 and Production verification. |
| Admin | People/classes, subject catalogue, enrollments, Guardian invitations, materials and Finance maker workflows | R2 source implementation and mocked browser acceptance complete; scheduling/attendance/dedicated reports are outside the R2 acceptance slice and remain future scope. |
| Tutor | Assigned classes, roster, materials/H5P upload/version, results | Partial; H5P execution remains security-gated; live data journeys unverified. |
| Student | Classes, published materials, open/progress, xAPI, H5P state, billing read | Partial; H5P delivery fail-closed; live learner journey unverified. |
| Guardian | Invitation acceptance, linked children, progress, own-link revoke, billing read | Partial; populated-data lifecycle UAT outstanding. |
| Finance | Admin records payment; Owner approves/rejects; Student/Guardian scoped invoice read | Source workflows exist; Finance is a capability split, not a distinct login role. |
| Frontend routing | One Dashboard with query-string section navigation; dedicated /admin portal | Incomplete route system; no nested route registry or role layout system evidenced. |
| Frontend API layer | Repeated component-local fetch wrappers | Incomplete shared typed API client/service layer. |
| Backend architecture | Express domain routers; SQL/business logic largely in handlers | Domain routers exist; consistent controller/service/repository layering not evidenced. |
| Database | Migrations 001–014; 32/32 tables RLS-enabled; 15 FORCE RLS; 78 policies | Catalog baseline complete; populated-data authorization and full role UAT outstanding. |

## 2. Role navigation and screens

Navigation is defined in frontend/src/App.tsx.

| Role | Current navigation | Rendered modules |
|---|---|---|
| Owner | Ringkasan, Governance, Manajemen Admin, Keuangan, Audit, Keamanan akun | OwnerWorkspace, OwnerAdminManagement, OwnerFinanceWorkspace, OwnerFinanceOperationsWorkspace, AccountSecurity |
| Admin | Ringkasan, Pengguna, Kelas, Mata pelajaran, Materi, Keuangan, Keamanan akun | AdminManagement, AdminSubjects, LearningWorkspace, AdminFinanceWorkspace, AdminFinanceOperationsWorkspace, AccountSecurity |
| Tutor | Ringkasan, Kelas saya, Daftar siswa, Materi, Hasil belajar, Keamanan akun | LearningWorkspace, TeacherClassInsights, AccountSecurity |
| Student | Beranda, Kelas saya, Materi belajar, Progres, Tagihan, Keamanan akun | LearningWorkspace, StudentGuardianBillingWorkspace, AccountSecurity |
| Guardian | Ringkasan, Anak saya, Tagihan, Keamanan akun | GuardianWorkspace, StudentGuardianBillingWorkspace, AccountSecurity |

### Frontend findings
- All authenticated roles share one Dashboard component and app shell.
- Non-Admin navigation changes query parameter section and listens to popstate; URL paths do not identify nested role pages. This is transitional navigation, not a complete route system.
- /admin is a dedicated Admin portal; the normal sign-in is shared for Owner, Tutor, Student and Guardian.
- No central route registry declares route metadata, required role/capability, layout, breadcrumbs and fallback.
- Feature components repeat fetch/JSON/error helpers; a shared typed API client is not evidenced.
- LearningWorkspace is shared by Admin, Tutor and Student; role-specific capability and state acceptance must remain explicit.
- Owner governance is aggregate-first. Searchable audit and broader governance controls are not evidenced as complete.

## 3. Backend route inventory

The source contains 64 route declarations across nine route modules. This is a source inventory, not proof of live behavior.

| Module and mount | Count | Routes |
|---|---:|---|
| Auth /api/auth | 9 | POST login; POST password/change; GET admin/bootstrap/status; POST admin/bootstrap; POST owner/bootstrap; POST admin/password/forgot; POST admin/password/reset; GET me; POST logout |
| Owner /api/owner | 10 | GET overview; GET audit; GET/POST admins; PATCH/DELETE admins/:adminId; POST admins/:adminId/password; POST admins/:adminId/revoke-sessions; POST admins/:adminId/deactivate; POST admins/:adminId/reactivate |
| Admin /api/admin | 11 | GET/POST users; PATCH users/:userId; GET/POST classes; PATCH classes/:classId; POST classes/:classId/teachers; POST classes/:classId/students; DELETE classes/:classId/teachers/:teacherId; PATCH classes/:classId/students/:studentId; POST guardians/:guardianId/invitations |
| Catalog /api/admin | 4 | GET/POST subjects; PATCH subjects/:subjectId; POST classes/:classId/subjects |
| Tutor /api/teacher | 1 | GET classes/:classId/students |
| Learning /api | 13 | GET teacher/classes; GET teacher/classes/:classId/materials; POST teacher/materials; PUT teacher/materials/:materialId/h5p-package; GET teacher/materials/:materialId/h5p-versions; GET teacher/materials/:materialId/h5p-preview/*; PATCH teacher/materials/:materialId; GET teacher/results; GET student/classes; POST student/materials/:materialId/open; GET student/materials; GET student/progress; GET student/materials/:materialId/h5p-content/* |
| xAPI /api/student | 3 | POST materials/:materialId/xapi; GET materials/:materialId/h5p-state; PUT materials/:materialId/h5p-state |
| Guardian /api/guardian | 4 | GET children; GET children/:studentId; POST invitations/accept; DELETE children/:studentId |
| Finance /api/finance | 18 | GET billing/invoices; GET admin/invoices; POST admin/payments; GET admin/students; GET admin/packages; POST admin/invoices; POST admin/package-proposals; POST admin/expenses; GET owner/reconciliation; POST owner/notifications/dispatch; GET owner/overview; GET owner/approvals; POST owner/payments/:id/verify; POST owner/payments/:id/reject; POST owner/expenses/:id/decision; POST owner/settings/:id/decision; GET notifications; POST notifications/:id/read |

Public operational endpoints also exist: GET /api/health and GET /api/ready.

## 4. Role feature coverage and gaps

| Role | Existing feature/API evidence | Missing or unaccepted scope |
|---|---|---|
| Owner | Aggregate overview; filtered/paginated audit; Admin account lifecycle; Finance approval/rejection, expense/settings decisions and reconciliation | Migration 016 RLS deployment approval, populated Owner/Admin account/session UAT, and transaction concurrency/rollback acceptance |
| Admin | User CRUD; classes and Tutor/Student assignments; subject catalogue; material authoring; Finance invoice/payment maker | Schedule/attendance; dedicated operational reports/export; complete lifecycle/audit/pagination acceptance |
| Tutor | Assigned class list; roster; materials and H5P upload/version/preview endpoints; results | Complete class detail UX; results filters; populated same-class/cross-class UAT; H5P isolated-origin acceptance |
| Student | Own classes/materials/open/progress; xAPI; H5P state; invoice read | Live progress persistence/replay; full learning journey; H5P delivery gate; populated enrollment UAT |
| Guardian | Invitation accept; linked children/detail; revoke own link; invoice read | Real invitation/consent/expiry/revocation UAT; full linked-child billing scope proof |
| Finance capability | Admin invoice/payment submission; Owner approval; Student/Guardian read-only invoice endpoint | Live transaction and ledger tests; concurrency, duplicate/idempotency and maker-checker proof against populated data |

Schedule/attendance and dedicated operational reports are not evidenced in inspected frontend/backend source. They must not appear as functional controls until schema/API/UI are implemented, or be explicitly deferred.

## 5. Backend architecture assessment

### Exists
- Express app mounts Auth, Admin, Catalog, Tutor, Learning, xAPI, Guardian, Owner and Finance routers.
- Shared authorization helper exists; protected routes apply role middleware.
- User-scoped SQL uses withUserContext; narrow trusted workflows use withSystemUserContext.
- Finance has finance-contract and finance-domain modules.
- Security middleware includes Helmet, same-origin mutation guard, rate limits and request body limits.

### Incomplete
- Several routers contain SQL and domain state transitions directly inside route handlers.
- A consistent per-domain service/repository module structure is not evidenced.
- Validation and response/error envelopes are implemented inline and are not yet a uniform API contract.
- Audit coverage, transaction boundaries and idempotency must be traced action by action.

**Target:** thin routers; domain rules in services; parameterized SQL and transaction logic in repositories; shared request/response schemas; consistent sanitized errors.

## 6. Database and RLS baseline

Live Neon audit dated 2026-12-27 confirms:
- Migrations 001–014 are present in the production schema_migrations ledger.
- 32 public base tables; RLS enabled on 32/32; 15 also FORCE RLS; 78 policies.
- Five identity roles: owner, admin, teacher, student, guardian.
- 13 Finance-related tables.
- les_cadas_runtime has BYPASSRLS=false and no role/database creation privileges; it cannot read password_hash or Guardian invitation token hashes.
- Fifteen relevant Guardian/Owner/Finance/bootstrap security-definer functions have fixed search paths, no PUBLIC EXECUTE, and explicit runtime grants.
- No real users, classes or learning materials were present at audit time. Read-only negative checks used a reserved non-existent identity and do not prove populated relationship behavior.

| Data domain | Main tables/functions | Access principle |
|---|---|---|
| Identity/session | app_users, app_sessions, auth_password_resets, auth functions | Self identity; session/token data backend-only; Admin cannot manage Owner identity |
| Academic structure | classes, subjects, class_subjects, class_teachers, class_enrollments | Admin manages; Tutor assigned-class scope; Student own active enrollment |
| Learning content | learning_materials, H5P package metadata, versions, blobs and assets | Admin operational management; Tutor assignment scope; Student published/enrolled only |
| Learning evidence | activity_attempts, student_progress, H5P per-user state | Student own; Tutor assigned class; Guardian linked read-only; Owner aggregate only |
| Family/consent | parent_student_links and transition functions | Admin verifies/issues invitation; Guardian accepts/revokes own link; token metadata protected |
| Finance | migrations 012–014 finance tables/functions | Admin maker; Owner approver; Student/Guardian scoped read |
| Governance | audit_events, schema_migrations, Owner overview function | Audited actions; Owner aggregate summary; schema ledger not runtime-facing |

RLS enabled on all tables does not alone prove correct per-role access. Review permissive-policy OR composition, restrictive policies, grants, function ownership, transaction-local context and populated relationship cases. No Production mutation is authorized by this inventory.

## 7. Frontend and routing gaps

| Concern | Current state | Required work |
|---|---|---|
| Routing | Dashboard sections use query parameter; /admin portal separate | Canonical route registry, nested role layouts, backend-derived role guards, 401/403/404, refresh/back/forward |
| API client | Repeated local fetch wrappers | Shared typed client, consistent credentials/errors, cancellation and response contracts |
| Navigation | Role arrays in App.tsx | Single route metadata source for navigation, guards, breadcrumbs and active state |
| Forms | Local Mantine forms and validation | Shared validation conventions, server error mapping, duplicate-submit protection |
| Accessibility | Automated tests cover selected journeys | Complete route coverage plus manual keyboard/screen-reader/zoom review |
| Responsive | Automated selected viewport checks | Manual review of all role workspaces on mobile/tablet/desktop |

## 8. Existing test inventory and limits

Backend tests include authorization, route-security-matrix, route-boundary-matrix, Owner audit and Owner Admin lifecycle, Admin, Teacher, Guardian, Finance, xAPI and H5P isolation suites. Frontend browser tests include role-workspaces, Tutor/Student journey, Guardian workspace, Admin portal/invitations, Owner Finance rejection and H5P player.

Mocked browser tests and source/contract tests prove selected UI and code contracts, not live Neon behavior or human acceptance. The exact test set and current CI run must be checked for each new commit.

## 9. Prioritized gaps

| Priority | Gap | Outcome |
|---|---|---|
| P0 | No complete route registry/role layout system | Deep links and route refresh/history with server-derived guards |
| P0 | H5P execution isolation not accepted | Keep delivery fail-closed until dedicated origin and browser policy pass |
| P0 | Real accounts and role UAT unavailable | Do not claim production readiness; account provisioning needs explicit approval |
| P1 | Shared typed frontend API client absent | Centralized request, response and error handling |
| P1 | Backend service/repository boundaries incomplete | Incremental refactor with unit/transaction contracts |
| P1 | Owner audit/governance details limited | Dedicated scoped APIs and UI with redaction |
| P1 | Admin schedule/attendance and reports absent from inspected source | Explicit scope decision; implement schema/API/UI only if approved |
| P1 | Action-level route/API/RLS traceability incomplete | Matrix row per action and positive/negative tests |
| P2 | Manual accessibility/responsive acceptance open | Review every role workspace |
| P2 | Canonical API schema documentation incomplete | OpenAPI or equivalent |

## 10. R0 conclusion and next wave

R0 source inventory is complete enough to identify the current shape and material gaps. The audit does not certify every SQL predicate, every RLS policy, live account behavior or human usability.

Next implementation order: R1 route registry/shared API client; R2 Owner/Admin; R3 Tutor; R4 Student; R5 Guardian; R6 backend/data hardening; R7 automated/accessibility/local review; R8 explicitly authorized live UAT, H5P isolated-origin and genuine Lumi acceptance.

No new GitHub branch, Neon branch/database, synthetic Production data, account bootstrap, Production migration, Vercel deployment or paid service is implied or authorized by this document.

## 9. R1 follow-up — current frontend routing and API integration (2026-12-27)

The sections above preserve the R0 source inventory baseline. R1 has since implemented the frontend foundation:

- Route source of truth: `frontend/src/routing/role-routes.ts`; role route metadata includes role, section, canonical path, label, workspace layout, authenticated access marker and capability key.
- App behavior: canonical `/workspace/:role/:section` deep links, role mismatch/unknown path fallback, active nav state, browser history, and legacy `?section=` compatibility.
- Shared transport: `frontend/src/services/api-client.ts`; all workspace application API calls are migrated. The H5P player package manifest/resource request remains separate from API transport.
- Session handling: protected API 401 clears the authenticated UI; initial `/api/auth/me` 401 remains a normal signed-out bootstrap result and does not trigger an expired-session event.
- Test coverage: `frontend/tests/role-routing.spec.ts`, existing `role-workspaces.spec.ts`, and Owner Finance navigation tests cover route compatibility, deep links, history, cross-role paths, session expiry and API errors.
- Endpoint mapping: see `docs/FRONTEND_API_ROUTE_MATRIX.md`; backend `docs/API_ROUTE_SECURITY_MATRIX.md` remains the full endpoint/authorization inventory.
- CI evidence: run [#52008536502](https://github.com/koenbroto25/les-cadas-lms/actions/runs/52008536502), SUCCESS at `9c7b8735bb2c9eaed0250c52fee7c90d463cf6c9`.

This is a frontend routing/API foundation, not backend authorization certification. The browser route guard does not grant access; the server remains authoritative. Live Neon RLS UAT, real-account acceptance, human visual UAT, and H5P isolated-origin acceptance remain open.


## 10. R2 Owner & Admin workspace implementation (2026-12-27)

### Delivered on GitHub main
- [x] Owner audit endpoint `GET /api/owner/audit`: Owner-only middleware, strict query validation, page-size cap 100, action/entity/date filters and stable newest-first ordering.
- [x] Additive migration proposal `database/migrations/015_owner_audit_read_model.sql`: SECURITY DEFINER function checks `app_current_user_role() = 'owner'`, returns actor display name/role and event identifiers, and deliberately excludes free-form `audit_events.metadata`. PUBLIC execute is revoked; runtime receives function execute only.
- [x] Owner Audit workspace: filter controls, date range, server-side pagination, actor/role and entity details, loading/error/empty states.
- [x] Owner audit API tests cover allowed Owner request, missing session, Admin/Tutor denial, malformed pagination/filter values and no transaction on denied/invalid requests.
- [x] Route-boundary matrix includes the new Owner audit endpoint; route-security inventory now records 65 API routes (Owner 2).
- [x] Browser test exercises filter application, pagination, actor rendering and automated axe accessibility scan.
- [x] Admin scope cross-checked against existing browser journeys for user/class/subject management, tutor assignment, enrollment changes, Tutor/Student workspace isolation and Finance maker workflows. Owner Finance approval/rejection and reconciliation remain covered by Finance route/browser tests.

### Verification boundaries
- Migration 015 is committed as source only. It has **not** been applied to Neon Production. Until a separately approved application, the audit endpoint returns `503 owner_audit_schema_not_ready` on a database that does not yet contain the function.
- DB-free CI and mocked API tests do not prove live RLS, SECURITY DEFINER ownership, actual populated audit data or production account behavior.
- Admin scheduling, attendance and dedicated operational reports are not in the explicit R2 acceptance definition; keep them as later scope rather than fabricate empty screens or tables.
- No Neon Production mutation, bootstrap/account creation, synthetic Production data, or deployment was performed.

**Disposition:** R2 source implementation and exact-SHA DB-free CI are COMPLETE. Live audit functionality remains approval-gated on application of migration 015 and authorized Production verification. Whole LMS remains not production-ready; H5P isolation/Lumi, real-account UAT and remaining role waves are separate gates.


### R2 exact-SHA verification
- GitHub Actions [CI #993](https://github.com/koenbroto25/les-cadas-lms/actions/runs/52012373149) — **SUCCESS** on code SHA `abbab6c1537686e4232584081e85cb5f1aa1883a`.
- Linux: typecheck, backend pure contract/integration tests, frontend unit tests, Playwright browser suite (**68 passed**), production build — PASS.
- Windows clean-clone: typecheck, backend pure contract/integration tests, frontend unit tests and production build — PASS.
- CI remains DB-free; migration 015 has not been applied to Neon Production.

## 11. Full application audit update — 2026-12-27

- Neon Production now records migrations 001–015. Migration 015 Owner audit function is present and smoke-tested; runtime grant is only to `les_cadas_runtime` (non-BYPASSRLS), PUBLIC and privileged login `les_cadas_app` have no EXECUTE.
- Live catalog postflight: 32/32 public tables RLS-enabled, 15 FORCE RLS, 78 policies, 26 SECURITY DEFINER functions.
- R1 route registry/shared API transport and R2 Owner/Admin workspaces are present in source. R2 CI #993 passed on its exact code SHA; follow-up CI #998 for migration source alignment was running at audit capture.
- Backend service/repository layering, exhaustive action-to-RLS traceability, OpenAPI completeness, populated-data authorization tests and real role UAT remain incomplete.
- Frontend manual responsive/accessibility review remains open despite automated selected browser/axe checks.
- H5P isolated-origin remains fail-closed; genuine Lumi interoperability, backup/restore drill and R3–R8 acceptance remain open.
- Detailed findings and evidence boundaries: `docs/FULL_APPLICATION_AUDIT_2026-12-27.md`.


### CI follow-up
Migration 015 source privilege assertions were added in commit `abf73dea360f3cd02c9195cf4136973887e0c858`. CI #1005 / run `52014856919` was pending at audit update; CI #998 was cancelled and is not a passing result.


## 12. Source reconciliation — 2026-12-29 (supersedes conflicting R0 statements)

This addendum is the current source-level correction to the historical R0 inventory above. Historical sections are retained for audit trail; where they conflict with this addendum, this addendum is authoritative.

| Area | Current implementation evidence | Correct status / boundary |
|---|---|---|
| Frontend routing | `frontend/src/routing/role-routes.ts`, `frontend/src/App.tsx`; canonical `/workspace/{role}/{section}`, route metadata, role fallback, legacy query migration, history handling | Route registry exists. It is a client navigation/guard aid only; backend middleware and data scope remain authoritative. |
| Shared API transport | `frontend/src/services/api-client.ts` | Shared API client exists with same-origin credentials, JSON/binary body handling, 204/205 support, structured errors and protected-session 401 event. It is generic transport, not a fully generated typed endpoint SDK. |
| Owner audit | `backend/src/owner.ts`, Owner workspace, owner audit integration/browser tests | Owner-only audit API/UI and filter/pagination test coverage exist. Migration 015 is applied and read-only smoke evidence is recorded in the Neon audit. Populated-data and broad live role UAT remain separate. |
| Tutor / Student | `backend/src/learning.ts`, `backend/src/teacher.ts`, `backend/src/xapi.ts`, LearningWorkspace and TeacherClassInsights | Assigned classes, roster, materials, publication status, enrollment-scoped student materials, open/progress, results, xAPI and H5P state have source/test coverage. Do not infer real-account or live database acceptance from fake-Pool/mocked tests. |
| H5P isolation | `backend/src/h5p-isolation.ts`; `frontend/src/H5PActivityPlayer.tsx` | `isH5PContentIsolationReady()` deliberately returns false. Uploaded package delivery is fail-closed until a separately hosted different-registrable-domain origin, cookie isolation, CSP, authorization and browser evidence exist. Fixture playback is not Lumi interoperability. |
| xAPI replay/concurrency | `backend/test/xapi-route.integration.test.cjs` | Mock/fake-Pool coverage exists for replay idempotency, monotonic progress, serialized attempt numbering and rollback contract. PostgreSQL/RLS/lock behavior is not proven by these tests. |
| Finance | `backend/src/finance-service.ts`, `backend/src/finance-repository.ts`, Finance route tests | Service/repository boundaries exist for privileged Finance transitions. Remaining work is deeper negative, stale-state, idempotency and failure-injection coverage; fake Pool is not PostgreSQL transaction/concurrency proof. |
| OpenAPI | `docs/openapi.json`, `backend/test/api-openapi-inventory.test.cjs` | Route inventory is 65 operations / 59 paths. Endpoint-specific request/response schemas remain incomplete; generic placeholders must not be described as a complete API contract. |
| Backup | `docs/PRODUCTION_BACKUP_RECOVERY_RUNBOOK.md`, `scripts/backup-neon.ps1` | Procedure/script exist. No logical dump/restore drill has been evidenced. Do not restore destructively to the sole Production main. |

### Corrected priority list
- [x] Route registry and shared API transport exist in source; do not list their absence as an open P0.
- [x] Owner audit API/UI exists; live populated-data UAT remains separate.
- [!] H5P isolated-origin delivery and genuine Lumi acceptance remain release blockers; never request operator export before Tutor dashboard access.
- [!] OpenAPI endpoint-specific schemas, Tutor/Student real-account UAT, Finance/Guardian expanded transition tests, human accessibility and executed backup evidence remain open.

**Evidence discipline:** source presence, unit/contract tests, fake-Pool tests, mocked Playwright, live Neon catalog checks, real-account UAT and human accessibility are distinct evidence classes. A pass in one class does not close another.


## 11. Owner Admin account lifecycle — source audit and implementation (2027-01-01)

### Gap found and closed in source
The Owner UI component existed and called `/api/owner/admins*`, but the mounted Owner backend router exposed only overview and audit. The UI therefore had controls without matching backend routes. This was a functional P0 gap, not merely missing test coverage.

Implemented on GitHub `main`:
- [x] Owner-only Admin listing, create, identity edit, password reset, session revocation, deactivate, reactivate and guarded permanent delete endpoints.
- [x] Creation fixes role to `admin`; request payload cannot create Owner, Tutor, Student or Guardian accounts through this endpoint.
- [x] Passwords are scrypt-hashed server-side; no endpoint returns password hashes or plaintext passwords.
- [x] Password reset and deactivation revoke existing sessions.
- [x] Every successful lifecycle mutation writes an Owner-attributed audit event in the same transaction.
- [x] Permanent deletion is limited to Admin accounts. Existing FK references intentionally block deletion with HTTP 409; Owner can deactivate the account to preserve historical records.
- [x] Owner UI now offers reactivation and guarded permanent deletion in addition to create/edit/reset/revoke/deactivate.
- [x] Added backend route tests for positive lifecycle operations, non-Owner denial, input validation, audit attribution and FK-blocked deletion.

### Database gate
- Added `database/migrations/016_owner_admin_account_lifecycle.sql`, an RLS policy allowing only the Owner role to manage rows whose role is exactly `admin`.
- Migration 016 is committed to source only. It has **not** been applied to Neon Production. Owner CRUD may return permission/schema errors on a deployed runtime until the migration is explicitly approved and applied through the controlled Production process.
- No Production database query, migration, data mutation, account provisioning or deployment was performed in this work.

### Exact acceptance boundary
- Windows CI previously passed typecheck, backend/frontend tests and production build on the earlier Owner portal commit. The new Owner lifecycle test and migration require a fresh exact-SHA CI run.
- Mock/fake-Pool tests do not replace PostgreSQL RLS/function/FK integration. Live Owner login and populated Admin account UAT remain unverified.


## 12. Current execution reconciliation — 2027-01-02

This section supersedes conflicting status statements in earlier sections while preserving them as historical audit records.

- Migration 016 `016_owner_admin_account_lifecycle` is applied to Neon Production main. Postflight checks passed for migration ledger, policy presence, `app_owner_delete_admin(uuid)`, runtime INSERT privilege on `app_users`, and runtime INSERT privilege on `audit_events`.
- Migration 017 is not applied.
- Owner/Admin lifecycle endpoints and UI exist in source. Migration 016 being applied removes the previously documented schema gate, but does not prove the deployed Owner UI, real login, CRUD, audit persistence, or RLS behavior against populated records.
- Five persistent test identities and minimum relational fixtures are an approved testing objective; do not report them as provisioned until actual database records and successful logins are verified. Reuse the existing Owner account.
- Current role acceptance remains OPEN for all five roles until login, session lifecycle, role-specific dashboard, positive permissions, negative cross-role permissions, and data-scope tests pass with real accounts and live runtime.
- Canonical route registry and shared API transport exist in source. Client route guards are not authorization; backend middleware and database RLS/data scopes remain authoritative.
- Mantine v8.3 is present and partially integrated. Full theme/token consolidation and role-workspace migration remain OPEN.
- H5P preview/playback/publication remains fail-closed pending isolated content-origin acceptance. Genuine Lumi interoperability remains unverified in CADAS.
- Production deployment READY evidence, where recorded in the roadmap, is not equivalent to complete role UAT or database-backed feature acceptance.

**Disposition:** source foundation PARTIAL; live role acceptance NOT CLOSED; Mantine UX migration IN PROGRESS.
