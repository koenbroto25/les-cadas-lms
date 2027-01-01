# Authentication and Admin API contract

> **Current operating boundary — 2026-12-26.** See [Master Roadmap Section 13.60](ROADMAP.md) for authoritative status. Work remains on GitHub `main` only. Neon Production is read-only; H5P isolation is design-only; deployment, hosting/DNS provisioning, and paid trials are not approved. No schema/data/grant/RLS mutation, migration, credential read, or account provisioning is authorized. Current H5P content delivery/publication remains fail-closed pending isolated content-origin implementation. Historical technical evidence in this document does not grant current operational permission or certify live Production behavior.


All endpoints are same-origin. State-changing requests pass the global Origin guard. The browser must send credentials with same-origin requests. Admin endpoints require a valid session and the Admin role; the actor ID is always derived from the server session.

## Authentication

- POST /api/auth/login — email/password; returns user summary and sets HttpOnly session cookie.
- GET /api/auth/me — returns the current session identity using app_auth_lookup_session(text), added by migration 003.
- POST /api/auth/logout — revokes the session and clears the cookie.

## Owner bootstrap and governance

- POST /api/auth/owner/bootstrap — one-time Owner provisioning. Requires OWNER_BOOTSTRAP_TOKEN configured server-side (minimum 32 characters) plus email, fullName and password (12–256 characters). The database function serializes concurrent requests and refuses creation after an Owner exists. The endpoint is rate-limited and returns no session; the new Owner signs in through POST /api/auth/login.
- GET /api/owner/overview — Owner-only aggregate account/class/material counts and a short audit activity list. It does not return password hashes, invitation tokens or learner-level records.
- GET /api/owner/admins; POST /api/owner/admins; PATCH /api/owner/admins/:adminId — Owner-only Admin list/create/edit. The create endpoint always assigns role `admin`; callers cannot supply another role.
- POST /api/owner/admins/:adminId/password; POST /api/owner/admins/:adminId/revoke-sessions — Owner-only password reset and session revocation; password reset revokes all existing Admin sessions.
- POST /api/owner/admins/:adminId/deactivate; POST /api/owner/admins/:adminId/reactivate — Owner-only activation controls; deactivation revokes sessions.
- DELETE /api/owner/admins/:adminId — permanently deletes only an Admin account. PostgreSQL foreign-key restrictions prevent deletion when operational records still reference the account; in that case the Owner should deactivate it instead. Each successful lifecycle mutation appends an audit event.
- Owner is not an alias for Admin LES. Owner routes require the owner role; Admin routes continue to require admin. Owner accounts cannot be created or elevated through Admin user management.
- Keep OWNER_BOOTSTRAP_TOKEN only in the backend environment. After the first Owner is created, remove the bootstrap token from the runtime environment.


### Dedicated Owner portal — source implementation
- The dedicated Owner portal is served at `/owner`; the one-time bootstrap form is served at `/owner/bootstrap`.
- Owner login uses the shared `POST /api/auth/login` session endpoint and accepts only a response whose server-derived role is `owner`. Non-Owner sessions are logged out and rejected by the portal.
- Bootstrap submits to `POST /api/auth/owner/bootstrap`; it requires the backend-only `OWNER_BOOTSTRAP_TOKEN` and creates no session. The Owner then signs in normally.
- The portal does not expose the bootstrap token or provide an Owner demo account. Bootstrap remains one-time at the database function; after creation, remove `OWNER_BOOTSTRAP_TOKEN` from the backend runtime environment.
- Source/UI and mocked browser coverage do not prove that the token is configured, the migration/function is present in the target database, or a real Owner account has been provisioned. The operator performs the real bootstrap.

## Admin users

- GET /api/admin/users — paginated user summaries (`page`, `pageSize` 1–100, optional `search` by name/email); returns `pagination` and aggregate `summary`; password hashes are never selected.
- POST /api/admin/users — creates a teacher or student. Required: email, fullName, password (12–256 chars), role (teacher|student). Admin creation is deliberately excluded from this endpoint and remains a one-time bootstrap/recovery operation.
- PATCH /api/admin/users/:userId — updates fullName and/or isActive. Cannot deactivate the currently authenticated Admin. Role changes and password reset are not yet supported.

## Admin classes

- GET /api/admin/classes — paginated class summaries (`page`, `pageSize` 1–100, optional `search` by class name/academic year), with active student count, assigned teacher/enrollment summaries, `pagination`, and aggregate `summary`.
- POST /api/admin/classes — creates a class with name, schoolLevel (SD|SMP), grade, academicYear (YYYY/YYYY), and optional description.
- PATCH /api/admin/classes/:classId — updates class name and/or description and/or active state; mutation is audited.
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

## Shared Admin/Tutor material authoring APIs

The shared authoring route family currently retains the historical `/api/teacher/*` prefix. These material routes accept authenticated **Admin LES or Tutor** sessions. Admin can author across active classes; Tutor access is checked against the current Tutor's class assignments in the SQL query and RLS context.

- GET /api/teacher/classes — Admin receives active classes; Tutor receives assigned active classes, with active student/material counts and subject choices.
- GET /api/teacher/classes/:classId/materials — Admin can list materials in active classes; Tutor only in an assigned class.
- POST /api/teacher/materials — creates text/link/video/file/H5P materials as draft. The actor is derived from the session.
- PUT /api/teacher/materials/:materialId/h5p-package — uploads and validates a .h5p package for a draft; Admin or assigned Tutor only.
- GET /api/teacher/materials/:materialId/h5p-versions — reads version metadata without exposing storage internals.
- GET /api/teacher/materials/:materialId/h5p-preview/* — serves draft package assets privately for Admin/Tutor preview.
- PATCH /api/teacher/materials/:materialId — edits, publishes or archives material. H5P publication is rejected until a validated package exists.
- GET /api/teacher/results?classId=... — remains Tutor-only and returns aggregated attempts for students in the Tutor's assigned class.

**Lumi workflow:** author the interactive content in Lumi Desktop, export it as a `.h5p` file, then upload it in the LMS. The LMS validates the archive, stores it durably, tracks versions, supports preview, publishes the material, and serves it to enrolled Students. The LMS does not embed the Lumi Desktop editor.

## Student APIs

- GET /api/student/classes — active enrolled classes.
- GET /api/student/materials — published materials from active enrollments only, with progress summary.
- GET /api/student/progress — the authenticated Student's own progress records.

## Role and content restrictions

- Tutor endpoints require the `teacher` role and verify class assignment in the query as well as RLS context.
- Student endpoints require the `student` role and derive student identity exclusively from the server session.
- H5P package upload/storage and the h5p-standalone 3.8.2 player are implemented in source. CI validates synthetic H5P packages and exercises Admin/Tutor authoring flows with mocked API responses. This does not certify genuine Lumi Desktop exports; a real exported package remains an acceptance gate.
- POST /api/student/materials/:materialId/xapi accepts only authenticated Student sessions. The backend derives student_id from the session, requires a published H5P material and active enrollment, validates UUID event ID, answered verb, LES CADAS H5P object ID, finite score bounds and completion boolean, and discards browser-supplied actor identity.
- Event insertion uses withSystemUserContext, a transaction-scoped advisory lock per student/material, unique event_id conflict handling, and an upsert to student_progress. Supported payload fields only (verb, object ID, raw/max score, success, completion) are retained; raw answer data and browser actor are not stored.
- xAPI normalization unit tests cover valid payloads, forged actor stripping, invalid identifiers/verbs/objects, score bounds, and completion types. This is not yet a database integration test. End-to-end playback, xAPI event forwarding, Neon persistence, and duplicate retry behavior remain acceptance gates.
- Admin and Tutor can create `text`, `link`, `video`, `file`, and `h5p` content kinds. Publishing is explicit; new materials default to draft. H5P publishing requires a validated package.


## Tutor class insights

- GET /api/teacher/classes/:classId/students — lists active enrolled students only when the authenticated Tutor is assigned to the requested class. The student identity is resolved by the server session; the class ID is validated and the SQL query joins class_teachers, class_enrollments, and active app_users.
- GET /api/teacher/results?classId=:classId — returns aggregated attempts and completion summaries for students/materials in the authenticated Tutor's assigned class.


## Wave 2 integration verification — 23 December 2026

- CI #69 SUCCESS on implementation SHA `8b9eeb214936001b74677dc606d8bee70fd9fd37`.
- The ephemeral PostgreSQL integration test exercises Admin user/class creation, Tutor assignment, Student enrollment, subject mapping, Tutor roster/material publication, Student class/material/progress APIs, and xAPI ingestion.
- xAPI integration verifies authenticated Student session identity, matching H5P material object IRI, active enrollment, published material, UUID event ID, answered verb, score bounds, completion type, and browser actor removal.
- Persistence is verified in the ephemeral CI database: one activity attempt and one student progress row are created; replaying the same event ID returns duplicate without incrementing attempt/progress counts.
- The test verifies `les_cadas_runtime` is not a superuser and does not have BYPASSRLS; runtime-role data verification runs under transaction-scoped RLS context.
- CI uses synthetic accounts and an ephemeral PostgreSQL 16 service. These results do not constitute a Neon production write/read smoke test. No production data was created or changed.
- Browser playback/xAPI forwarding for both self-authored H5P fixtures passed in earlier CI; CI #682 also passed the complete H5P browser smoke path. This does not certify arbitrary Lumi exports.
- Admin/Tutor authoring browser journeys are now included in the latest pending CI. They use mocked API responses and do not prove real Neon storage or genuine Lumi package interoperability.
- Manual UX/UAT, Neon production runtime smoke test, secure H5P storage verification, genuine Lumi export acceptance, and hosting/deployment remain open.


## Browser workspace smoke coverage — CI #75

- Playwright verifies Admin user/class/subject screens; Tutor assigned class, roster, materials and results screens; and Student enrolled classes, published materials and own progress screens.
- These three role-workspace smoke tests use mocked API responses. They prove basic browser navigation/rendering, not complete live database UAT.
- CI #75 passed all five browser tests (two H5P playback/xAPI forwarding and three role-workspace smoke tests), all 19 backend tests including ephemeral PostgreSQL integration, typecheck, and production build on code SHA `8701f8f142871c7a349897cdabeb3dd0af6ea193`.
- CI checks out the triggering commit SHA using `${{ github.sha }}` to avoid testing a moving branch head.
- Manual responsive UX/UAT, Neon production runtime smoke test, first Admin bootstrap, genuine Lumi export acceptance, secure H5P storage verification, and production hosting remain open.


## Self-service password lifecycle

- POST /api/auth/password/change — requires a valid session and current password; accepts currentPassword and newPassword (12–256 characters).
- The backend verifies the current password, hashes the new password, invokes migration 004's identity-bound SECURITY DEFINER function, writes an audit event, and revokes all other sessions while retaining the current session.
- Password recovery by email/token is not implemented because no verified delivery provider or recovery-channel policy is configured. Admin-assisted reset remains available and revokes all sessions.


## H5P package endpoints

- PUT /api/teacher/materials/:materialId/h5p-package — authenticated Admin or assigned Tutor; accepts application/octet-stream, max 20 MiB. Production uses the Neon durable-storage adapter; non-production local storage requires H5P_STORAGE_DIR. Package validation uses the Python validator, computes SHA-256, stores archive/assets and records metadata, version history and audit event. Returns structured validation, version and checksum.
- GET /api/student/materials/:materialId/h5p-content/* — authenticated Student only; serves one extracted package asset only when the material is published, its class is active, and the Student has an active enrollment.
- POST/PATCH material creation accepts contentKind=h5p; publishing is rejected until a validated package has been uploaded. The same draft-only rule applies to Admin and Tutor.
- Package assets are not placed in the public frontend static directory. Storage keys are opaque material/checksum paths and are never accepted from browser input.

## Dedicated Admin portal and recovery — implementation

- The dedicated portal is served at `/admin` (with Vercel SPA rewrites, including `/admin/reset-password`); general Tutor/Student sign-in remains on the main route.
- Admin login uses the shared session endpoint but the portal rejects non-Admin roles and clears their session.
- `GET /api/auth/admin/bootstrap/status` returns only whether first-Admin registration is still available; the registration control is hidden after the first Admin exists.
- `POST /api/auth/admin/bootstrap` accepts email, fullName, password, and bootstrapToken. It requires the server-only `ADMIN_BOOTSTRAP_TOKEN` (minimum 32 characters) and calls `app_auth_bootstrap_first_admin`. A transaction-scoped advisory lock and database-level one-Admin check make the operation one-time.
- `POST /api/auth/admin/password/forgot` accepts an email and always returns a generic accepted response for unknown/non-Admin addresses. Delivery requires `RESEND_API_KEY`, `AUTH_EMAIL_FROM`, and `APP_BASE_URL`; reset tokens are random, hashed before storage, expire after 20 minutes, and are single-use.
- `POST /api/auth/admin/password/reset` accepts token and new password. The database function consumes the token atomically, updates only an active Admin, revokes all sessions, and writes an audit event.
- Bootstrap and recovery endpoints are rate-limited and remain protected by the global same-origin mutation guard.
- New migration `008_admin_online_bootstrap_and_password_recovery` is additive. It is code-only until separately approved and applied to Neon Production main.
- Production prerequisites: set `ADMIN_BOOTSTRAP_TOKEN` as a Vercel Production encrypted/sensitive environment variable; set `RESEND_API_KEY`, `AUTH_EMAIL_FROM`, and `APP_BASE_URL` for email recovery. Never commit these values. Do not expose the bootstrap token in public documentation or source.
- The existing `DATABASE_URL` is the least-privilege runtime role. The online bootstrap database function is deliberately narrow and callable only by that role; the endpoint additionally requires the out-of-band bootstrap token.
- These source changes do not mean migration 008 has been applied, the bootstrap token configured, email delivery verified, or an Admin account created.

## Admin bootstrap and password recovery — Migration 008

- Neon Production migration `008_admin_online_bootstrap_and_password_recovery` is applied on the sole `main` branch.
- `GET /api/auth/admin/bootstrap/status` checks the one-time bootstrap state through a SECURITY DEFINER function.
- `POST /api/auth/admin/bootstrap` requires a server-only `ADMIN_BOOTSTRAP_TOKEN` (minimum 32 characters), then creates the first Admin only. The database function serializes concurrent bootstrap attempts with an advisory transaction lock and refuses a second Admin.
- `POST /api/auth/admin/password/forgot` and `POST /api/auth/admin/password/reset` use single-use, hashed, expiring reset tokens. Reset revokes all sessions and writes an audit event.
- Keep `ADMIN_BOOTSTRAP_TOKEN`, `RESEND_API_KEY`, and sender configuration exclusively in Vercel Production environment variables; never commit them or send them through chat.
- Required recovery configuration: `RESEND_API_KEY`, verified `AUTH_EMAIL_FROM`, and HTTPS `APP_BASE_URL`. These values were not configured or delivery-tested at the time of the 2026-12-24 checkpoint.
- The reset-token table has RLS enabled and no direct runtime/public table privileges; the runtime can execute only the narrowly scoped SECURITY DEFINER functions.
