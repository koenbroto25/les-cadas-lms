# Security baseline — LES CADAS LMS

Status: authentication foundation, Origin guard, first-Admin bootstrap, and production-main RLS smoke test are implemented. Session lookup migration 003 has been applied and verified on Neon production `main`. Admin user/class APIs and screens are implemented; Tutor/Student APIs and an initial Tutor/Student workspace UI are implemented. Admin subject catalogue APIs are implemented. Full feature coverage, integration tests, H5P proof, and UAT remain open.

## Authentication
- Passwords use scrypt with unique random salts; plaintext is never persisted.
- Session IDs are 32 random bytes; only SHA-256 digests are persisted.
- Cookie: HttpOnly, SameSite=Lax, Path=/, Secure in production; seven-day lifetime.
- Login limit: 10 requests per IP per 15 minutes.
- No default/shared password or seeded real student identity exists.
- Session identity resolution calls `app_auth_lookup_session(text)`. Migration 003 is applied on production `main`; EXECUTE is granted to `les_cadas_runtime` and revoked from PUBLIC. Runtime-role invocation with a dummy token returned zero rows as expected.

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
