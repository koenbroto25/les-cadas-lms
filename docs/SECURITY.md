# Security baseline — LES CADAS LMS

> **Current operating boundary — 2026-12-26.** See [Master Roadmap Section 13.60](ROADMAP.md) for authoritative status. Work remains on GitHub `main` only. Neon Production is read-only; H5P isolation is design-only; deployment, hosting/DNS provisioning, and paid trials are not approved. No schema/data/grant/RLS mutation, migration, credential read, or account provisioning is authorized. Current H5P content delivery/publication remains fail-closed pending isolated content-origin implementation. Historical technical evidence in this document does not grant current operational permission or certify live Production behavior.


Status: authentication foundation, Origin guard, first-Admin bootstrap, and production-main RLS smoke test are implemented. A separate Owner role, token-protected one-time bootstrap endpoint, and Owner-only aggregate governance API are implemented in GitHub source. Migration 011 limits Owner to aggregate governance via a role-checked SECURITY DEFINER function and restrictive Owner-identity guards; it grants no direct access to learner enrollments, attempts, progress, Guardian links or audit rows. Migrations 010 and 011 are applied to Neon Production main; real Owner/Guardian account UAT remains outstanding. Session lookup migration 003 has been applied and verified on Neon production `main`. Admin user/class APIs and screens are implemented; Tutor/Student APIs and an initial Tutor/Student workspace UI are implemented. Admin subject catalogue APIs are implemented. Full feature coverage, integration tests, H5P proof, and UAT remain open.

## Authentication
- Passwords use scrypt with unique random salts; plaintext is never persisted.
- Session IDs are 32 random bytes; only SHA-256 digests are persisted.
- Cookie: HttpOnly, SameSite=Lax, Path=/, Secure in production; seven-day lifetime.
- Login limit: 10 requests per IP per 15 minutes.
- No default/shared password or seeded real student identity exists.
- Session identity resolution calls `app_auth_lookup_session(text)`. Migration 003 is applied on production `main`; EXECUTE is granted to `les_cadas_runtime` and revoked from PUBLIC. Runtime-role invocation with a dummy token returned zero rows as expected.

## Owner role and bootstrap
- Owner is a separate governance principal; it is not an alias for Admin LES and does not pass Admin-only route gates.
- Migration 011 adds the Owner role check and restrictive guards that prevent Admin from seeing or mutating Owner identity. Owner may read only its own identity row through the existing self-row policy; aggregate governance data is returned by the role-checked app_owner_governance_overview() function. Owner has no direct learner enrollment, attempt, progress, Guardian-link or audit-row access.
- POST /api/auth/owner/bootstrap requires a server-only OWNER_BOOTSTRAP_TOKEN of at least 32 characters, constant-time comparison, a rate limit, and valid account data. The database function serializes concurrent requests and refuses to create a second Owner.
- The bootstrap route creates no session. The Owner signs in through the standard login endpoint. Remove OWNER_BOOTSTRAP_TOKEN from the server environment after the first Owner is provisioned.
- Migration 011 and its bootstrap function are applied to Neon Production main. Owner account bootstrap itself has not been performed; provisioning remains a separately authorized operation.

## First Admin bootstrap
- Run only as a one-time out-of-band operation against existing Neon production database `les_cadas_lms` on branch `main`.
- Requires explicit `--confirm-production`, privileged non-runtime database role, environment-provided email/name/password, and database-name verification.
- An advisory transaction lock serializes attempts; script refuses if any Admin exists.
- Password is hashed with the existing scrypt helper; plaintext is not written to DB or logs.
- Remove bootstrap environment variables after success. Never commit privileged DATABASE_URL or password.
- This script does not create or alter Neon branches and does not create a default account automatically.

## Mutation Origin / CSRF baseline
- Every state-changing `/api` request passes through `sameOriginMutationGuard`.
- Production requires HTTPS Origin and exact Host match.
- Local Vite proxy permits loopback hostnames with differing ports only.
- Cookie-authenticated mutations without Origin are rejected.
- Cross-origin credentialed CORS is not enabled.
- Revisit this control if deployment topology changes; configure a stable same-origin HTTPS frontend/API host.

## RLS and trusted context
- Migration 002 enables RLS on the 11 user-owned application tables.
- Backend user-scoped SQL must use transaction-local `app.user_id` and `app.user_role` via `withUserContext`.
- `withSystemUserContext` is backend-only for validated H5P ingestion/progress projection.
- Never accept role, user ID, or system-context flags from browser payloads.
- `app_sessions` is intentionally backend-only without RLS; browser never connects to Neon.
- Migration 003 defines the narrow SECURITY DEFINER session lookup, revokes PUBLIC execution, and grants execution only to `les_cadas_runtime`; its application is recorded in `schema_migrations` on production `main`.

## Verified RLS smoke test
A focused test using synthetic fixtures on Neon production `main` passed student, teacher, admin, activity-attempt, and progress visibility checks. All fixtures were removed; cleanup counts returned zero. See [RLS test report](RLS_TEST_REPORT.md). This is not complete security certification.

## Outstanding — not production-ready
- Build Admin subject catalogue and class-subject assignment UI on top of the new APIs.
- Complete Tutor and Student workspace feature coverage, including student roster/results views and responsive UAT.
- Add session/API integration tests and complete cross-user/cross-class negative tests.
- Add audit trail for sensitive learning-material mutations.
- Validate H5P archives, storage access, upload limits, and event idempotency.
- Review backup/restore, secrets, HTTPS cookies, and operational monitoring.
- Do not load real student data before F6 security/UAT exit gates.

## Production database rule
Only project `orange-sea-38609437`, database `les_cadas_lms`, existing default branch `main` may be used. Never use Neon tools that create temporary branches. Review migration SQL and CI before any production schema change.


## Route authorization inventory — audited 2026-12-24

| Route family | Authentication / role gate | Data boundary | Remaining verification |
|---|---|---|---|
| `/api/auth/login`, `/me`, `/logout` | Login is public and rate-limited; `/me` requires a valid session; logout revokes the presented session | Session lookup uses the narrow database function; session rows are backend-only | Add complete unauthenticated, expiry, cookie and recovery lifecycle regression |
| `/api/admin/*` | Admin router applies `requireAuth` and Admin-only middleware | Queries use transaction-local Admin context; class/user/catalog mutations write audit events | Expand endpoint-by-endpoint negative-role and audit coverage; paginate large lists |
| `/api/teacher/*` | Teacher router applies `requireAuth` and Teacher-only middleware | Class roster/material/results queries constrain by assigned class and actor ID | Complete same-class/cross-class matrix for every route, including malformed IDs and inactive memberships |
| `/api/student/*` and student routes in learning router | Student-only gates on Student handlers | Active enrollment, active class, published material and actor-scoped progress constrain results | Verify suspended/completed enrollment behavior across all student endpoints and all content types |
| `/api/*/xapi` | Authenticated Student handler; actor identity is server-derived | Material enrollment/publication checks, RLS system context and duplicate event protection | Expand route-specific denial matrix and malformed/oversized payload tests |
| `/api/health`, `/api/ready` | Public operational endpoints | Readiness returns only connection status, not credentials | Add process-level production server HTTP smoke |

Global middleware currently applies Helmet, a 1 MB JSON body limit, same-origin mutation guard, login rate limit, and generic client-facing 500 errors. The error handler currently writes the error message to stderr; production log redaction/structured logging review remains open. This inventory is a source-code route map, not a claim that the full authorization matrix has passed.

## Security work still open

- Complete automated unauthenticated/wrong-role/same-class/cross-class tests for every registered route.
- Verify RLS policies and app runtime role privileges in the ephemeral integration database for all protected tables, not only representative workflows.
- Implement self-service password change and recovery-token delivery; Admin-assisted password reset does not close this requirement.
- Complete audit-event coverage for every state-changing endpoint and verify that failed mutations do not leave partial audit records.
- Add structured logging and explicit production redaction tests; do not emit raw database error details.
- No production migration, production write, or credential provisioning is authorized by this audit.


## H5P package access

- Tutor upload requires authentication, Tutor role, and assignment to the material's class.
- The server validates and extracts package archives before recording metadata; archive assets are stored outside the public frontend directory.
- Student package asset reads require an active enrollment in an active class and a published H5P material. Non-enrolled access returns 404.
- Version metadata is RLS-protected; current package pointer updates are restricted to Admin or the assigned Tutor.
- H5P upload requires H5P_STORAGE_DIR on a durable mount and Python 3. No production volume or object-storage provider is provisioned by this code change.


## Authorization matrix and recovery verification

- Integration tests explicitly verify 401 for unauthenticated Admin/Tutor/Student/password/H5P route families and 403 for authenticated wrong-role access.
- Same-class and cross-class checks cover Tutor roster/material visibility and Student enrollment-gated materials/assets.
- CI backup/restore smoke uses only a local PostgreSQL service, restores database and H5P storage to a temporary isolated target, verifies RLS and runtime role access, and drops that target. It never connects to Neon production.


## Final authorization evidence — CI #121

- Exact tested SHA: `0c96b610563109d1c53adc638ab2a5f2cc162d2f`.
- Unauthenticated requests across Admin, Tutor, Student, password-change and H5P upload/asset route families return 401.
- Authenticated wrong-role requests return 403; same-class and cross-class tests verify data boundaries.
- H5P package version rows use RLS; package pointer updates are restricted to Admin or the assigned Tutor; student asset reads require active enrollment and published content.
- The full integration and security suite passed in CI #121.
- This evidence does not replace production penetration testing, an independent full policy audit, or review of every future route added after this SHA.
