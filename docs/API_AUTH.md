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
- Migration 003 (`app_auth_lookup_session(text)`) is applied on Neon production `main`; execution is granted to `les_cadas_runtime` and revoked from PUBLIC.
- No CRUD API should be used with real student records before API integration tests, migration approval, and UAT are complete.

## First Admin provisioning

The one-time first Admin CLI is documented in docs/API_AUTH.md and docs/SECURITY.md. Do not store privileged DATABASE_URL or password in GitHub.


## Admin subject catalogue

- GET /api/admin/subjects — lists the configurable subject catalogue.
- POST /api/admin/subjects — creates an SD/SMP/TKA subject with a unique code.
- POST /api/admin/classes/:classId/subjects — attaches an active subject to a class; optional leadTeacherId must be an active Tutor already assigned to that class.

## Tutor APIs

- GET /api/teacher/classes — assigned active classes with active student and material counts.
- GET /api/teacher/classes/:classId/materials — materials for a class assigned to the authenticated Tutor.
- POST /api/teacher/materials — creates a text/link/video/file material as draft by default; H5P package upload is excluded until compatibility and secure storage are proven.
- PATCH /api/teacher/materials/:materialId — updates assigned material metadata/content and publication state.
- GET /api/teacher/results?classId=... — aggregated activity attempts for students in the authenticated Tutor's class.

## Student APIs

- GET /api/student/classes — active enrolled classes.
- GET /api/student/materials — published materials from active enrollments only, with progress summary.
- GET /api/student/progress — the authenticated Student's own progress records.

## Role and content restrictions

- Tutor endpoints require the `teacher` role and verify class assignment in the query as well as RLS context.
- Student endpoints require the `student` role and derive student identity exclusively from the server session.
- H5P upload and xAPI ingestion are not enabled yet. Self-authored H5P fixtures and archive validation are automated in CI; Lumi Desktop export testing is supplementary, not a blocker for unrelated LMS development. Browser playback and server-side result persistence remain separate acceptance gates.
- Teacher-created materials are limited to `text`, `link`, `video`, and `file` content kinds. Publishing is explicit; new materials default to draft.


## Tutor class insights

- GET /api/teacher/classes/:classId/students — lists active enrolled students only when the authenticated Tutor is assigned to the requested class. The student identity is resolved by the server session; the class ID is validated and the SQL query joins class_teachers, class_enrollments, and active app_users.
- GET /api/teacher/results?classId=:classId — returns aggregated attempts and completion summaries for students/materials in the authenticated Tutor's assigned class.
