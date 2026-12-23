# Security baseline — LES CADAS LMS

Status: foundation implemented; production hardening and end-to-end authorization tests remain open.

## Authentication

- User passwords are stored as scrypt hashes with a unique random salt (64-byte derived key). Plaintext passwords are never persisted.
- Session IDs are 32 random bytes. Only SHA-256 token digests are persisted in `app_sessions`; the bearer token is returned only in an HttpOnly cookie.
- Cookie attributes: HttpOnly, SameSite=Lax, Path=/, and Secure in production. Production frontend and API must be served from the same HTTPS origin.
- Session lifetime is seven days. Expired sessions are pruned during successful login; logout revokes the current token.
- Login endpoint is rate limited to 10 requests per IP per 15 minutes.
- No default admin account, shared password, or seeded real student identity exists.

## Login before an RLS identity exists

The login request has no authenticated user context, so it cannot query `app_users` directly after RLS is enabled. Migration 002 creates `app_auth_lookup_user(text)` as a narrowly scoped SECURITY DEFINER SQL function with a fixed search_path. Execution is revoked from PUBLIC and granted only to `les_cadas_runtime`. It returns at most one active account matching the supplied email; password verification remains in the backend.

## Row-level security

Migration 002 enables RLS on:
- `app_users`, `subjects`, `classes`, `class_teachers`, `class_enrollments`, `class_subjects`
- `learning_materials`, `h5p_packages`, `activity_attempts`, `student_progress`, `audit_events`

The backend sets transaction-local `app.user_id` and `app.user_role` settings. All future user-scoped SQL must execute inside `withUserContext`; the settings are transaction-local and do not leak between pooled connections.

Policy intent:
- Admin can manage account/class/catalog/material records.
- Teacher can read assigned classes, enrolled students, their materials, and results for assigned classes.
- Student can read only their own identity, enrolled classes, and published materials; they can read only their own attempts/progress.
- Activity attempts can be inserted only from trusted server-side `system` context, with the student identity and active enrollment checked in RLS.
- Progress writes are limited to admin or trusted `system` context, never directly to a student browser context.
- Audit events are readable by admin and can be written only with the authenticated actor identity.

`app_sessions` intentionally has RLS disabled because session lookup happens before an authenticated transaction context exists. Access is granted to the backend runtime role only; the browser never connects to NeonDB. `schema_migrations` is migration metadata, not an application-facing table.

The Neon runtime role `les_cadas_runtime` is separate from the database owner. RLS is not forced on the owner; never use the owner connection for normal application traffic.

## Trusted system context

`withSystemUserContext` is a backend-only helper reserved for server-validated H5P event ingestion and progress projection. Never accept a role, user ID, or system-context flag from request JSON, query parameters, or browser storage. The authenticated user identity must be derived from the verified server session.

## Verified RLS smoke test

A focused test using temporary synthetic fixtures on Neon production `main` passed student, teacher, admin, activity-attempt, and progress visibility checks. All fixtures were removed and cleanup counts returned zero. See [RLS test report](RLS_TEST_REPORT.md). This is not complete security certification.

## Outstanding security work — do not treat as production-ready

- Implement full admin/teacher/student API routes and ensure every data query uses the correct context.
- Add CSRF/origin protection for all cookie-authenticated state-changing endpoints before CRUD APIs are released.
- Implement secure first-admin provisioning and password reset/change flows.
- Add integration tests with isolated synthetic fixtures to prove cross-user and cross-class denial, including teacher boundaries.
- Review H5P archive validation, upload limits, storage access, audit writes, backups, and student privacy.
- Validate production secrets and HTTPS cookie settings in the eventual Node.js host.

Do not load real student data until these items and F6 UAT/security exit gates are complete.

## Production migration rule

Only the existing Neon project `orange-sea-38609437`, database `les_cadas_lms`, default production branch `main` may be used. Never use Neon migration preparation, query tuning, or any tool that creates a temporary branch. Review migration SQL and CI first, apply a transaction to existing `main`, then inspect catalog/policies and verify with the runtime role.
