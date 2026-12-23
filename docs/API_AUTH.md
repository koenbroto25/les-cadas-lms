# Authentication and Admin API contract

All endpoints are same-origin. State-changing requests pass the global Origin guard. The browser must send credentials with same-origin requests. Admin endpoints require a valid session and the Admin role; the actor ID is always derived from the server session.

## Authentication

- POST /api/auth/login — email/password; returns user summary and sets HttpOnly session cookie.
- GET /api/auth/me — returns the current session identity using app_auth_lookup_session(text), added by migration 003.
- POST /api/auth/logout — revokes the session and clears the cookie.

## Admin users

- GET /api/admin/users — returns at most 200 user summaries; password hashes are never selected.
- POST /api/admin/users — creates a teacher or student. Required: email, fullName, password (12–256 chars), role (teacher|student). Admin creation is deliberately excluded from this endpoint and remains a one-time bootstrap/recovery operation.
- PATCH /api/admin/users/:userId — updates fullName and/or isActive. Cannot deactivate the currently authenticated Admin. Role changes and password reset are not yet supported.

## Admin classes

- GET /api/admin/classes — lists at most 200 classes with active student count and assigned teacher summaries.
- POST /api/admin/classes — creates a class with name, schoolLevel (SD|SMP), grade, academicYear (YYYY/YYYY), and optional description.
- POST /api/admin/classes/:classId/teachers — assigns an active teacher using teacherId.
- POST /api/admin/classes/:classId/students — enrolls an active student using studentId.

## Security and consistency

- Every Admin query runs inside withUserContext using the authenticated session identity; RLS remains the database enforcement layer.
- Role, actor ID, and current user identity are never accepted from request payloads.
- Sensitive account/class mutations append audit_events in the same database transaction.
- Duplicate email/class/assignment/enrollment conflicts return HTTP 409.
- The session lookup function in migration 003 must be applied to Neon production main before /me and Admin APIs can be relied on against production.
- No CRUD API should be used with real student records before API integration tests, migration approval, and UAT are complete.

## First Admin provisioning

The one-time first Admin CLI is documented in docs/API_AUTH.md and docs/SECURITY.md. Do not store privileged DATABASE_URL or password in GitHub.
