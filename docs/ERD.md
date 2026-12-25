# LES CADAS LMS — Data Model and Storage Notes

Database: PostgreSQL on Neon project `LES-CADAS-LMS`; only the existing Production default branch `main` is permitted. This document describes the source model and does not certify the current live Production catalog.

## Entities and relationships

- `app_users`: single identity table; current migrations/runtime use legacy roles `admin`, `teacher`, and `student`. Product role target Owner/Admin LES/Tutor/Student/Parent is a separate unimplemented role-architecture decision.
- `subjects`: configurable subject catalogue (SD, SMP, TKA).
- `classes`: school level, grade and academic year.
- `class_teachers`: many-to-many teacher assignment to classes.
- `class_enrollments`: student membership and status in classes.
- `class_subjects`: subjects offered by a class and optional lead teacher.
- `learning_materials`: class subject materials, content kind and publication state.
- `h5p_packages`: current H5P package metadata and content-addressed storage key.
- `h5p_package_versions`: immutable package version metadata and checksum.
- `h5p_package_blobs`: original validated `.h5p` archive bytes (`bytea`) keyed by material/checksum; introduced by prepared migration 006.
- `h5p_package_assets`: extracted runtime asset bytes (`bytea`), MIME type and SHA-256, keyed by storage key and normalized relative path; introduced by prepared migration 006.
- `activity_attempts`: event/attempt records with unique event ID.
- `student_progress`: material-level progress projection.
- `audit_events`: actor/action/entity audit history.
- `schema_migrations`: applied migration registry.

## H5P storage contract (source-level)

The production adapter in `backend/src/h5p-storage.ts` uses `h5p_package_blobs` and `h5p_package_assets` through the active database transaction. Archive, extracted assets, package metadata and version metadata are intended to persist atomically. The source selects this adapter when `NODE_ENV=production`; local filesystem storage is only selected outside production when `H5P_STORAGE_DIR` is configured.

Migration `006_h5p_neon_durable_storage.sql` defines the BYTEA tables, RLS policies, runtime SELECT/INSERT grants and immutable runtime behavior. **The migration file being present in GitHub does not prove it has been applied to Neon Production.** Production schema state and the runtime connection remain unverified until a separately approved read-only preflight. Do not run migrations or mutate Production from this document update.

## Main relationships

```mermaid
erDiagram
  APP_USERS ||--o{ CLASS_TEACHERS : assigned
  CLASSES ||--o{ CLASS_TEACHERS : has
  APP_USERS ||--o{ CLASS_ENROLLMENTS : enrolled
  CLASSES ||--o{ CLASS_ENROLLMENTS : contains
  CLASSES ||--o{ CLASS_SUBJECTS : offers
  SUBJECTS ||--o{ CLASS_SUBJECTS : used_by
  CLASS_SUBJECTS ||--o{ LEARNING_MATERIALS : contains
  APP_USERS ||--o{ LEARNING_MATERIALS : creates
  LEARNING_MATERIALS ||--o| H5P_PACKAGES : runtime
  H5P_PACKAGES ||--o{ H5P_PACKAGE_VERSIONS : history
  H5P_PACKAGE_BLOBS ||--o{ H5P_PACKAGE_ASSETS : extracted_assets
  LEARNING_MATERIALS ||--o{ ACTIVITY_ATTEMPTS : records
  APP_USERS ||--o{ ACTIVITY_ATTEMPTS : attempts
  APP_USERS ||--o{ STUDENT_PROGRESS : owns
  LEARNING_MATERIALS ||--o{ STUDENT_PROGRESS : summarizes
```

## Security and migration notes

- Neon credentials remain backend-only; never put `DATABASE_URL` in frontend variables or source control.
- Migration 006 is approval-gated; no Production schema/data/grant/RLS mutation or migration execution without explicit approval.
- Package assets are served only through authenticated same-origin routes with Tutor assignment or Student publication/enrollment checks.
- RLS and transaction-scoped identity context are separate enforcement layers; CI mocks/static tests do not certify live Production policies.
- This document is a source-level model, not a claim that every listed migration is applied in Production.
