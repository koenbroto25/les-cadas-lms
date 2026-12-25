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
