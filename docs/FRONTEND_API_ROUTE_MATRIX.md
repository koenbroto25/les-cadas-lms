# Frontend API and Role Route Matrix

**Updated:** 2026-12-27  
**Source:** GitHub `main`; aligned with `docs/API_ROUTE_SECURITY_MATRIX.md` and current frontend request call sites.  
**Scope:** frontend-to-backend traceability, not proof of live endpoint or RLS acceptance.

## Shared frontend transport

All application API requests use `frontend/src/services/api-client.ts`. It provides same-origin credentials by default, JSON request encoding, raw Blob/File upload support, JSON/text response parsing, 204/205 handling, structured `ApiError` values, and an application-level expired-session event for 401 responses. H5P asset fetches (such as the package manifest) remain resource fetches, not application API calls.

No workspace component should add a local `fetch`/JSON/error wrapper. Binary H5P uploads use the shared client with `application/octet-stream`; the H5P asset manifest fetch remains separate because it is a content resource and may later use a dedicated origin.

## Role routes and UI access metadata

The registry is `frontend/src/routing/role-routes.ts`. Each route has a role, section, canonical path, label, authenticated access requirement, workspace layout, and capability key. Navigation and active state derive from the same role navigation source.

| Role | Canonical route examples | Capability families |
|---|---|---|
| Owner | `/workspace/owner`, `/workspace/owner/governance`, `/workspace/owner/finance`, `/workspace/owner/audit`, `/workspace/owner/account-security` | dashboard, governance, finance, audit, account security |
| Admin LES | `/workspace/admin`, `/workspace/admin/users`, `/workspace/admin/classes`, `/workspace/admin/subjects`, `/workspace/admin/materials`, `/workspace/admin/finance` | users, classes, subjects, materials, finance, account security |
| Tutor | `/workspace/teacher`, `/workspace/teacher/my-classes`, `/workspace/teacher/students`, `/workspace/teacher/materials`, `/workspace/teacher/learning-results` | assigned classes, roster, materials, results |
| Student | `/workspace/student`, `/workspace/student/my-classes`, `/workspace/student/learning-materials`, `/workspace/student/progress`, `/workspace/student/billing` | own enrollment, published materials, own progress, scoped billing |
| Guardian | `/workspace/guardian`, `/workspace/guardian/my-children`, `/workspace/guardian/billing` | linked children, scoped billing |

The registry is a UI navigation/guard aid only. Backend authentication, explicit role middleware, SQL relationship scope and RLS remain authoritative. Direct path tampering cannot grant API permissions. Mismatched and unknown workspace routes resolve to the authenticated role's default route. Legacy `?section=` URLs are accepted and replaced with canonical paths. Browser back/forward restores selected section. A 401 from an authenticated API call clears the client workspace and returns to sign-in.

## Frontend API call-site map

| Frontend module | API methods and endpoint families | Expected backend authorization |
|---|---|---|
| `App.tsx` | GET `/api/auth/me`; POST `/api/auth/login`, `/api/auth/logout`; role dashboard reads | Public login; authenticated current-session identity; dashboard endpoints remain role-guarded |
| `AdminPortal.tsx` | GET `/api/auth/admin/bootstrap/status`; POST `/api/auth/login`, `/api/auth/admin/bootstrap`, `/api/auth/admin/password/forgot`, `/api/auth/admin/password/reset`, `/api/auth/logout` | Public, rate-limited auth flows; bootstrap token and one-time reset checks server-side; only Admin accepted for Admin portal |
| `AccountSecurity.tsx` | POST `/api/auth/password/change` | Authenticated current actor only |
| `AdminManagement.tsx` | GET/POST `/api/admin/users`; PATCH `/api/admin/users/:userId`; GET/POST `/api/admin/classes`; PATCH `/api/admin/classes/:classId`; POST class Tutor/Student assignment; DELETE Tutor assignment; PATCH enrollment; POST `/api/admin/guardians/:guardianId/invitations` | Admin only; Owner identity protected; guardian invitation requires server-side consent verification |
| `AdminSubjects.tsx` | GET/POST `/api/admin/subjects`; PATCH subject; POST class-subject assignment | Admin only |
| `LearningWorkspace.tsx` | Tutor/Admin: GET `/api/teacher/classes`, class materials; POST material; PUT H5P package; GET versions/preview; PATCH material. Student: GET `/api/student/classes`, materials, progress; POST material open | Tutor class-assignment scope; Admin operational scope; Student own enrollment and published-material scope; H5P publication/delivery remains fail-closed |
| `TeacherClassInsights.tsx` | GET `/api/teacher/classes/:classId/students`; GET `/api/teacher/results` | Tutor only, assigned-class scope |
| `OwnerWorkspace.tsx` | GET `/api/owner/overview`; GET `/api/owner/audit` with action/entity/date filters and bounded pagination | Owner only; aggregate governance plus minimized audit projection (no free-form metadata) |
| `GuardianWorkspace.tsx` | GET `/api/guardian/children`, child detail; POST invitation acceptance; DELETE own child link | Guardian only; active verified link and own-link revocation |
| `FinanceWorkspace.tsx` | Finance invoice, package, student, payment, proposal, expense, approval, decision, reconciliation, notification endpoints under `/api/finance` | Admin maker; Owner approver/reconciliation; Student/Guardian scoped invoice read |
| `H5PActivityPlayer.tsx` | POST `/api/student/materials/:materialId/xapi`; GET/PUT `/api/student/materials/:materialId/h5p-state` | Student only, own state, published material and active enrollment; server derives actor |

## Endpoint inventory reconciliation

The backend route matrix records 65 declarations across Auth (9), Owner (2), Admin (11), Catalog (4), Tutor (1), Learning (13), xAPI (3), Guardian (4), and Finance (18). The frontend map lists UI-used routes; it is not the full backend inventory. Keep `docs/API_ROUTE_SECURITY_MATRIX.md` authoritative for all routes and server gates.

## Verification

- Typecheck and production build for both workspaces.
- Browser tests for deep-link refresh, back/forward, legacy URL migration, cross-role path tampering, API 401 expiry, and structured API failures.
- Existing role workspace, Finance maker-checker, Guardian, Tutor/Student, and H5P player tests remain green.
- Backend role-contract tests verify route/navigation source alignment.
- Owner audit endpoint and browser workspace are implemented in source; migration `015_owner_audit_read_model.sql` is pending separately approved application to the single Neon Production `main` database.
- Live Neon UAT, real-account provisioning, H5P isolated-origin deployment, and Vercel deployment remain separate gates requiring explicit authorization where applicable.


## Neon Production migration 015 status — 2026-12-27

Migration 015 has been applied to the canonical Neon Production `main`. The Owner audit function is verified with a bounded Owner smoke call; Admin is denied; PUBLIC and privileged login role `les_cadas_app` do not have EXECUTE; only non-BYPASSRLS `les_cadas_runtime` has EXECUTE. Historical statements above that describe migration 015 as pending are superseded by this update. Full audit findings: `docs/FULL_APPLICATION_AUDIT_2026-12-27.md`.
