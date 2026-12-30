# API Route-to-Policy Traceability — 2026-12-30

**Repository:** `koenbroto25/les-cadas-lms`  
**Branch:** `main`  
**Purpose:** route inventory and evidence index. This is not a claim that every SQL/RLS mapping is closed.

## Coverage rules

Each route must ultimately identify: HTTP route → authentication → role/ownership authorization → handler/service → exact SQL table/function → RLS policy/grant → positive test → negative test. A module-level test reference is an evidence pointer, not proof that every individual route has both positive and negative coverage.

## Current source inventory

- OpenAPI 3.1: 65 operations across 59 paths.
- Role annotations are present on all 65 operations.
- Ten operations have endpoint-specific request and response schemas (three previously defined plus seven Auth operations added in the latest implementation pass).
- 55 operations remain inventory-only; do not count generic response schemas as endpoint contracts.
- Existing route inventory, route boundary and security matrix tests provide source-level guard evidence, but not complete live PostgreSQL/RLS proof.

## Route matrix

| Method | Path | Operation ID | Declared roles | Handler source | Existing test evidence | API schema | SQL/RLS mapping |
|---|---|---|---|---|---|---|---|
| `POST` | `/api/auth/login` | `auth_post_login` | public-or-token | `backend/src/auth.ts` | authorization.test.cjs; openapi-auth-contract.test.cjs | Defined | `app_auth_lookup_user` (migration 002); session creation function migration mapping pending |
| `POST` | `/api/auth/password/change` | `auth_post_password_change` | authenticated | `backend/src/auth.ts` | authorization.test.cjs; openapi-auth-contract.test.cjs | Defined | `app_auth_lookup_user` (002), `app_auth_change_password` (004); live RLS proof pending |
| `GET` | `/api/auth/admin/bootstrap/status` | `auth_get_admin_bootstrap_status` | public-or-token | `backend/src/auth.ts` | openapi-auth-contract.test.cjs | Defined | `app_auth_admin_bootstrap_available()`; migration mapping pending |
| `POST` | `/api/auth/admin/bootstrap` | `auth_post_admin_bootstrap` | public-or-token | `backend/src/auth.ts` | authorization.test.cjs; route-boundary-matrix.integration.test.cjs | Defined | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/auth/owner/bootstrap` | `auth_post_owner_bootstrap` | public-or-token | `backend/src/auth.ts` | authorization.test.cjs; route-boundary-matrix.integration.test.cjs | Defined | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/auth/admin/password/forgot` | `auth_post_admin_password_forgot` | public-or-token | `backend/src/auth.ts` | openapi-auth-contract.test.cjs | Defined | `app_auth_create_admin_password_reset()`; migration mapping pending |
| `POST` | `/api/auth/admin/password/reset` | `auth_post_admin_password_reset` | public-or-token | `backend/src/auth.ts` | openapi-auth-contract.test.cjs | Defined | `app_auth_consume_admin_password_reset()`; migration mapping pending |
| `GET` | `/api/auth/me` | `auth_get_me` | authenticated | `backend/src/auth.ts` | openapi-auth-contract.test.cjs | Defined | `app_auth_lookup_session()` (migration 003); active/unexpired session predicate |
| `POST` | `/api/auth/logout` | `auth_post_logout` | optional-session | `backend/src/auth.ts` | openapi-auth-contract.test.cjs | Defined | `app_auth_delete_session()`; migration mapping pending; 204 has no body |
| `GET` | `/api/owner/overview` | `owner_get_overview` | owner | `backend/src/owner.ts` | owner-audit-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/owner/audit` | `owner_get_audit` | owner | `backend/src/owner.ts` | owner-audit-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/admin/users` | `admin_get_users` | admin | `backend/src/admin.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/admin/users` | `admin_post_users` | admin | `backend/src/admin.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `PATCH` | `/api/admin/users/{userId}` | `admin_patch_users_userid` | admin | `backend/src/admin.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/admin/classes` | `admin_get_classes` | admin | `backend/src/admin.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/admin/classes` | `admin_post_classes` | admin | `backend/src/admin.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `PATCH` | `/api/admin/classes/{classId}` | `admin_patch_classes_classid` | admin | `backend/src/admin.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/admin/classes/{classId}/teachers` | `admin_post_classes_classid_teachers` | admin | `backend/src/admin.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/admin/classes/{classId}/students` | `admin_post_classes_classid_students` | admin | `backend/src/admin.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `DELETE` | `/api/admin/classes/{classId}/teachers/{teacherId}` | `admin_delete_classes_classid_teachers_teacherid` | admin | `backend/src/admin.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `PATCH` | `/api/admin/classes/{classId}/students/{studentId}` | `admin_patch_classes_classid_students_studentid` | admin | `backend/src/admin.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/admin/guardians/{guardianId}/invitations` | `admin_post_guardians_guardianid_invitations` | admin | `backend/src/admin.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/admin/subjects` | `catalog_get_subjects` | admin | `backend/src/catalog.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/admin/subjects` | `catalog_post_subjects` | admin | `backend/src/catalog.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `PATCH` | `/api/admin/subjects/{subjectId}` | `catalog_patch_subjects_subjectid` | admin | `backend/src/catalog.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/admin/classes/{classId}/subjects` | `catalog_post_classes_classid_subjects` | admin | `backend/src/catalog.ts` | admin-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/teacher/classes/{classId}/students` | `tutor_get_classes_classid_students` | teacher | `backend/src/teacher.ts` | teacher-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/teacher/classes` | `learning_get_teacher_classes` | admin, teacher | `backend/src/learning.ts` | workstream-acceptance-contract.test.cjs; route-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/teacher/classes/{classId}/materials` | `learning_get_teacher_classes_classid_materials` | admin, teacher | `backend/src/learning.ts` | workstream-acceptance-contract.test.cjs; route-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/teacher/materials` | `learning_post_teacher_materials` | admin, teacher | `backend/src/learning.ts` | workstream-acceptance-contract.test.cjs; route-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `PUT` | `/api/teacher/materials/{materialId}/h5p-package` | `learning_put_teacher_materials_materialid_h5p_package` | admin, teacher | `backend/src/learning.ts` | workstream-acceptance-contract.test.cjs; route-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/teacher/materials/{materialId}/h5p-versions` | `learning_get_teacher_materials_materialid_h5p_versions` | admin, teacher | `backend/src/learning.ts` | workstream-acceptance-contract.test.cjs; route-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/teacher/materials/{materialId}/h5p-preview/{assetPath}` | `learning_get_teacher_materials_materialid_h5p_preview` | admin, teacher | `backend/src/learning.ts` | workstream-acceptance-contract.test.cjs; route-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/student/materials/{materialId}/h5p-content/{assetPath}` | `learning_get_student_materials_materialid_h5p_content` | student | `backend/src/learning.ts` | workstream-acceptance-contract.test.cjs; route-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `PATCH` | `/api/teacher/materials/{materialId}` | `learning_patch_teacher_materials_materialid` | admin, teacher | `backend/src/learning.ts` | workstream-acceptance-contract.test.cjs; route-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/teacher/results` | `learning_get_teacher_results` | teacher | `backend/src/learning.ts` | workstream-acceptance-contract.test.cjs; route-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/student/classes` | `learning_get_student_classes` | student | `backend/src/learning.ts` | workstream-acceptance-contract.test.cjs; route-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/student/materials/{materialId}/open` | `learning_post_student_materials_materialid_open` | student | `backend/src/learning.ts` | workstream-acceptance-contract.test.cjs; route-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/student/materials` | `learning_get_student_materials` | student | `backend/src/learning.ts` | workstream-acceptance-contract.test.cjs; route-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/student/progress` | `learning_get_student_progress` | student | `backend/src/xapi.ts` | xapi-route.integration.test.cjs; xapi-contract.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/student/materials/{materialId}/xapi` | `xapi_post_materials_materialid_xapi` | student | `backend/src/xapi.ts` | xapi-route.integration.test.cjs; xapi-contract.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/student/materials/{materialId}/h5p-state` | `xapi_get_materials_materialid_h5p_state` | student | `backend/src/xapi.ts` | xapi-route.integration.test.cjs; xapi-contract.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `PUT` | `/api/student/materials/{materialId}/h5p-state` | `xapi_put_materials_materialid_h5p_state` | student | `backend/src/xapi.ts` | xapi-route.integration.test.cjs; xapi-contract.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/guardian/children` | `guardian_get_children` | guardian | `backend/src/guardian.ts` | guardian-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/guardian/children/{studentId}` | `guardian_get_children_studentid` | guardian | `backend/src/guardian.ts` | guardian-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `DELETE` | `/api/guardian/children/{studentId}` | `guardian_delete_children_studentid` | guardian | `backend/src/guardian.ts` | guardian-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/guardian/invitations/accept` | `guardian_post_invitations_accept` | guardian | `backend/src/guardian.ts` | guardian-route.integration.test.cjs; route-boundary-matrix.integration.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/finance/billing/invoices` | `finance_get_billing_invoices` | student, guardian | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/finance/admin/invoices` | `finance_get_admin_invoices` | admin | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/finance/admin/invoices` | `finance_post_admin_invoices` | admin | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/finance/admin/payments` | `finance_post_admin_payments` | admin | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/finance/admin/students` | `finance_get_admin_students` | admin | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/finance/admin/packages` | `finance_get_admin_packages` | admin | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/finance/admin/package-proposals` | `finance_post_admin_package_proposals` | admin | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/finance/admin/expenses` | `finance_post_admin_expenses` | admin | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/finance/owner/reconciliation` | `finance_get_owner_reconciliation` | owner | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/finance/owner/notifications/dispatch` | `finance_post_owner_notifications_dispatch` | owner | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/finance/owner/overview` | `finance_get_owner_overview` | owner | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/finance/owner/approvals` | `finance_get_owner_approvals` | owner | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/finance/owner/payments/{id}/verify` | `finance_post_owner_payments_id_verify` | owner | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/finance/owner/payments/{id}/reject` | `finance_post_owner_payments_id_reject` | owner | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/finance/owner/expenses/{id}/decision` | `finance_post_owner_expenses_id_decision` | owner | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | Defined | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/finance/owner/settings/{id}/decision` | `finance_post_owner_settings_id_decision` | owner | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `GET` | `/api/finance/notifications` | `finance_get_notifications` | owner, admin, teacher, student, guardian | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |
| `POST` | `/api/finance/notifications/{id}/read` | `finance_post_notifications_id_read` | owner, admin, teacher, student, guardian | `backend/src/finance.ts` | finance-route.integration.test.cjs; finance-security-matrix.test.cjs | OPEN | SQL/RLS function mapping still requires endpoint-level evidence |

## Closure requirements

1. Replace every `OPEN` schema status with source-verified request and response schemas, including status-specific error payloads and path/query parameter constraints.
2. For each route, identify the exact authorization middleware and any resource ownership/enrollment predicate. Do not infer resource scope from role names alone.
3. Record concrete service method and SQL statements/functions, including tables read/written.
4. Link the exact positive and negative tests per route; add missing cases rather than reusing a family-level assertion as proof.
5. Add live RLS/transaction evidence only after explicit approval for the authorized environment. Fake-pool tests remain contract evidence only.
6. Add a CI drift check that compares route declarations to OpenAPI and fails on missing/duplicate operations, unresolved schema refs, missing operation IDs, missing security/role annotations, or a new inventory-only operation without an explicit debt record.

## Current disposition

**Traceability is PARTIAL / NOT CLOSED.** The route inventory is complete and role annotations are present. Exact SQL/RLS mapping and per-route positive/negative evidence remain incomplete. Do not mark Package C DONE until those fields are evidenced.


## Auth traceability evidence added in this pass

Seven Auth operations now have endpoint-specific OpenAPI request/response contracts and a dedicated static contract test (backend/test/openapi-auth-contract.test.cjs). Schemas were derived from validation branches and response bodies in backend/src/auth.ts. This is contract evidence, not live database proof.

| Operation | Confirmed SQL/function evidence | Migration evidence | Remaining proof |
|---|---|---|---|
| Login | app_auth_lookup_user(email); session creation function | Migration 002 defines app_auth_lookup_user; session creation mapping pending | Positive login, invalid credentials, inactive account and live session lifecycle tests |
| Password change | app_auth_lookup_user(email); app_auth_change_password(user_id, password_hash, current_token_hash) | Migrations 002 and 004 | Live transaction/RLS and other-session revocation proof |
| Bootstrap status | app_auth_admin_bootstrap_available() | Migration mapping pending | Token/configuration and availability tests |
| Admin bootstrap | app_auth_bootstrap_first_admin(email, full_name, password_hash) | Migration mapping pending | Explicitly authorized bootstrap acceptance only |
| Owner bootstrap | app_auth_bootstrap_first_owner(email, full_name, password_hash) | Migration mapping pending | Explicitly authorized bootstrap acceptance only |
| Password recovery request | app_auth_create_admin_password_reset(email, token_hash, expires_at) | Migration mapping pending | Mail-provider contract and enumeration-safe response tests |
| Password reset | app_auth_consume_admin_password_reset(token_hash, password_hash) | Migration mapping pending | One-time token, expiry and session-revocation tests |
| Current user | app_auth_lookup_session(token_hash) | Migration 003 | Live RLS-safe lookup verification |
| Logout | app_auth_delete_session(token_hash) | Migration mapping pending | Session revocation and cookie-clear integration tests |

Migration 002 defines app_auth_lookup_user; migration 003 defines app_auth_lookup_session; migration 004 defines app_auth_change_password. Other function-to-migration links remain pending until their migration source is inspected. No Production database was queried or changed.
