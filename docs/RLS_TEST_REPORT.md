# Neon production-main RLS smoke-test report

> **Current operating boundary — 2026-12-26.** See [Master Roadmap Section 13.60](ROADMAP.md) for authoritative status. Work remains on GitHub `main` only. Neon Production is read-only; H5P isolation is design-only; deployment, hosting/DNS provisioning, and paid trials are not approved. No schema/data/grant/RLS mutation, migration, credential read, or account provisioning is authorized. Current H5P content delivery/publication remains fail-closed pending isolated content-origin implementation. Historical technical evidence in this document does not grant current operational permission or certify live Production behavior.


Date: 23 December 2026  
Project: `LES-CADAS-LMS` (`orange-sea-38609437`)  
Database: `les_cadas_lms`  
Branch: `main` only  
Database role used for policy assertions: `les_cadas_runtime`

## Test method

Temporary synthetic fixtures using reserved UUIDs and `@example.invalid` emails were inserted into the existing production `main` database, then all assertions were executed while connected as `les_cadas_runtime` with transaction-local `app.user_id` and `app.user_role` settings. Fixtures were removed after the test. No Neon branch was created.

## Observed read boundaries

| Context | Visible users | Visible classes | Visible materials | Visible enrollments |
|---|---:|---:|---:|---:|
| Student A, enrolled in Class A | 1 | 1 | 1 | 1 |
| Teacher A, assigned to Class A | 2 (self + enrolled student) | 1 | 2 (published + draft in assigned class) | 1 |
| Admin | 5 | 2 | 3 | 2 |

Student A could not see Class B or its material. Teacher A could not see Teacher B's class.

## Attempt and progress boundaries

- Trusted server `system` context successfully inserted one test activity attempt and one progress projection for Student A's published material.
- Teacher A, assigned to that class, could read the test attempt.
- Teacher B, assigned only to Class B, saw zero matching attempts.
- Student B, enrolled only in Class B, saw zero matching attempts and zero matching progress rows for Class A.

## Cleanup verification

After the test, cleanup returned:
- Remaining synthetic users: 0
- Remaining synthetic classes: 0
- Remaining synthetic subjects: 0
- Remaining synthetic attempts: 0
- Remaining synthetic progress rows: 0

Production data counts remain zero for real users, classes, subjects, and learning materials.

## Result and limitations

**PASS — initial student/teacher/admin read isolation and trusted activity/progress write path.**

This is a focused smoke test, not complete security certification. Remaining work includes broader negative tests for every CRUD operation, session expiry/revocation tests against a populated auth fixture, admin bootstrap, CSRF/Origin protection, API-level authorization, H5P upload validation, and full UAT. Do not load real student data until the F3/F6 exit gates pass.


## Current operational scope note — 2026-12-26

This report is historical evidence and is not a current authorization to query or mutate Neon Production. The latest approved Production activity was read-only catalog/count inspection only. No new RLS smoke, write test, migration, grant change, or credential inspection is authorized. Consult Master Roadmap Section 13.60 for current verified facts and approval boundaries.


## Current live migration/RLS verification — 2026-12-27

The historic smoke-test section above records an earlier test. Current post-migration verification is documented separately and supersedes its operational status:

- Migrations 001–014 are present in the live `schema_migrations` ledger.
- All 32 public base tables have RLS enabled; 15 also FORCE RLS; 78 policies are present.
- Runtime role `les_cadas_runtime` has BYPASSRLS=false and no role/database creation privileges.
- Runtime cannot read `app_users.password_hash` or `parent_student_links.invitation_token_hash`.
- No table without policies has direct runtime table/column privileges.
- All 15 relevant Guardian/Owner/Finance/bootstrap security-definer functions pin `search_path=pg_catalog, public`, grant no EXECUTE to PUBLIC, and explicitly grant runtime execution.
- Read-only negative checks with a reserved non-existent identity returned zero visible records for Student, Guardian and Admin contexts in the tested sensitive tables. No synthetic data was inserted.
- A pre-migration manual snapshot exists: `snap-raspy-mouse-bizsbaiw`. Automated snapshot scheduling and branch protection are unavailable on the current Neon plan; no logical dump or restore drill was performed.

See [Neon migration/RLS audit](NEON_MAIN_READ_ONLY_AUDIT_2026-12-27.md) and [route/RLS audit](ROLE-RLS-AUDIT.md). Live real-account journeys, transaction concurrency/rollback and recovery certification remain open.