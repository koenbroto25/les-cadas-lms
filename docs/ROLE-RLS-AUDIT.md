# LES CADAS LMS — Route Authorization & RLS Audit

> **Current operating boundary — 2026-12-26.** See [Master Roadmap Section 13.60](ROADMAP.md) for authoritative status. Work remains on GitHub `main` only. Neon Production is read-only; H5P isolation is design-only; deployment, hosting/DNS provisioning, and paid trials are not approved. No schema/data/grant/RLS mutation, migration, credential read, or account provisioning is authorized. Current H5P content delivery/publication remains fail-closed pending isolated content-origin implementation. Historical technical evidence in this document does not grant current operational permission or certify live Production behavior.


Date: 2026-12-24  
Targets: GitHub `main`; Neon Production `les_cadas_lms` / branch `main`  
Mode: source inspection + read-only Production catalog queries; no database writes.

## 1. API route authorization matrix

| Route family | Authentication | Allowed role | Workspace constraint | Result |
|---|---|---|---|---|
| `/api/health`, `/api/ready` | Public | Public | Health/readiness only | Intended public surface |
| `/api/auth/login` | Public credentials | All active roles | Account lookup | Rate-limited |
| `/api/auth/me`, `/api/auth/password/change` | Session | Any authenticated role | Self account only | Password function identity-bound |
| `/api/auth/logout` | Session cookie if present | Any | Own token hash | Session deletion via function after migration 007 |
| `/api/admin/*` user/class management | Required | Admin only | Admin workspace scope | Router-level `requireAuth + requireAdmin` |
| `/api/admin/*` catalog/subject management | Required | Admin only | Admin workspace scope | Router-level `requireAuth + adminOnly` |
| `/api/teacher/*` | Required | Teacher only | Assigned class via `class_teachers` | Router-level `requireAuth + teacherOnly` |
| `/api/teacher/classes`, materials, results | Required | Teacher only | SQL binds teacher ID and class assignment | Scoped |
| `/api/teacher/materials/:id/h5p-package` | Required | Teacher only | Must own assigned class material | Scoped; Production currently fails closed until Neon storage adapter is implemented |
| `/api/student/*` learning/progress/assets | Required | Student only | Active enrollment, active class, published material | Scoped in SQL |
| `/api/student/materials/:id/xapi` | Required | Student only | Exact published H5P material and active enrollment | Server ignores browser actor; event ID unique; transaction lock serializes attempts |

Admin H5P upload is intentionally not exposed by the current route: upload route is teacher-only. Migration 005 permits Admin and assigned Teacher at the RLS layer; route policy remains stricter. If Admin upload is required, change route policy explicitly rather than assuming RLS grants it.

## 2. Production RLS inventory (read-only)

- 13 public application tables were inspected.
- RLS is enabled on 11 tables: `activity_attempts`, `app_users`, `audit_events`, `class_enrollments`, `class_subjects`, `class_teachers`, `classes`, `h5p_packages`, `learning_materials`, `student_progress`, `subjects`.
- RLS is disabled on `app_sessions` and `schema_migrations`.
- 24 existing policies were returned by `pg_policies`.
- `les_cadas_runtime` currently has CRUD grants on all 13 tables. On RLS-protected tables, policies still constrain rows/operations; on `app_sessions` and `schema_migrations`, the combination of disabled RLS and broad grants is a security gap.

## 3. Confirmed Production policy gaps

### H5P package visibility

Production `h5p_packages_select` currently permits SELECT whenever a matching `learning_materials` row exists. It does not verify teacher assignment or student active enrollment/publication. Migration 005 now replaces this with:
- Admin: all packages.
- Teacher: packages for assigned classes.
- Student: packages only for published material in an active enrolled class.

The same scope is applied to `h5p_package_versions_select`. This is **Implemented in GitHub, not Production Applied**.

### Session and migration-control tables

Production `app_sessions` and `schema_migrations` have RLS disabled while `les_cadas_runtime` has direct SELECT/INSERT/UPDATE/DELETE privileges. Migration 007:
- enables RLS on `app_sessions` with no direct runtime policies;
- revokes direct runtime privileges from `app_sessions` and `schema_migrations`;
- exposes narrowly scoped SECURITY DEFINER functions for session create/delete and Admin/self session revocation;
- updates application code to call those functions instead of direct table writes.

Migration 007 is **Implemented in GitHub, not Production Applied**. Functions are owned by the migration owner and must be applied by the authorized schema owner; do not enable FORCE RLS without separately reviewing function ownership.

## 4. Role-by-role result

- **Admin:** Admin routers are authenticated and role-gated. Admin controls user/class/catalog lifecycle. Admin does not currently upload H5P via the teacher upload route.
- **Tutor/Teacher:** Teacher routers are authenticated and role-gated. Material/class/result SQL is scoped to assigned classes. Teacher package upload checks assignment before storing.
- **Siswa/Student:** Student routes are authenticated and role-gated. Learning materials, progress, H5P assets and xAPI ingestion check active enrollment and published material. Browser-supplied actor identity is discarded by xAPI normalization.
- **Cross-role negative behavior:** static contract tests assert the route mounting and guards. Full HTTP role-matrix tests against Production have not been run because the project prohibits synthetic writes/fixtures in Production. No mock database is used as Production proof.

## 5. Evidence classification

- Route/source review and static tests: **Implemented**; awaiting exact-SHA CI.
- Production table/policy/grant inventory: **Verified read-only**.
- Migrations 004–007: **Not Production Applied**.
- Runtime Admin/Teacher/Student live authorization: **Not fully Verified** until an owner-approved non-mutating account/session test protocol exists.
