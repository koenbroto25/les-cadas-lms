# LES CADAS LMS — Data Model and Storage Notes

> **Current operating boundary — 2026-12-26.** See [Master Roadmap Section 13.60](ROADMAP.md) for authoritative status. Work remains on GitHub `main` only. Neon Production is read-only; H5P isolation is design-only; deployment, hosting/DNS provisioning, and paid trials are not approved. No schema/data/grant/RLS mutation, migration, credential read, or account provisioning is authorized. Current H5P content delivery/publication remains fail-closed pending isolated content-origin implementation. Historical technical evidence in this document does not grant current operational permission or certify live Production behavior.


Database: PostgreSQL on Neon project `LES-CADAS-LMS`; only the existing Production default branch `main` is permitted. This document describes the source model and does not certify the current live Production catalog.

## Entities and relationships

- `app_users`: single identity table; source roles are `owner`, `admin`, `teacher`, `student`, and `guardian`. Migration 011 adds Owner as a distinct governance principal with explicit RLS policies; it is source-only and not Production-enabled until separately approved and applied. Guardian role/relationship support from migration 010 is also approval-gated and not assumed to be Production-enabled.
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
- `parent_student_links`: verified guardian-to-student relationship with pending/active/revoked lifecycle, one-time invitation hash/expiry, consent-verification actor/time, acceptance and revocation timestamps; proposed by migration 010 and not yet applied to Production.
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
  APP_USERS ||--o{ PARENT_STUDENT_LINKS : guardian
  APP_USERS ||--o{ PARENT_STUDENT_LINKS : linked_student
  LEARNING_MATERIALS ||--o{ STUDENT_PROGRESS : summarizes
```

## Security and migration notes

- Neon credentials remain backend-only; never put `DATABASE_URL` in frontend variables or source control.
- Migrations 006, 009, and 010 are approval-gated; no Production schema/data/grant/RLS mutation or migration execution without explicit approval.
- Guardian reads are limited to active verified links and published learning materials for the linked student. Guardian progress is read-only; guardians can revoke their own relationship. Admin verifies identity/authority, records the verification actor/time, and issues a one-time token that the authenticated guardian must accept. Token hashes and expiry are constrained; runtime SELECT cannot read token/consent metadata, runtime has no direct UPDATE grant, and accept/revoke/reissue transitions use narrowly scoped SECURITY DEFINER functions.
- Package assets are served only through authenticated same-origin routes with Tutor assignment or Student publication/enrollment checks.
- RLS and transaction-scoped identity context are separate enforcement layers; CI mocks/static tests do not certify live Production policies.
- This document is a source-level model, not a claim that every listed migration is applied in Production.
