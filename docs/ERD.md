# LES CADAS LMS — Data Model v0.1

Database: PostgreSQL 17 on Neon project `LES-CADAS-LMS`; only the production default branch `main` is permitted.

## Entities and relationships

- `app_users`: single identity table with role `admin`, `teacher`, or `student`; email uniqueness is case-insensitive.
- `subjects`: configurable subject catalogue (`SD`, `SMP`, `TKA`).
- `classes`: school level, grade and academic year.
- `class_teachers`: many-to-many teacher assignment to classes.
- `class_enrollments`: student membership and status in classes.
- `class_subjects`: subjects offered by a class and optional lead teacher.
- `learning_materials`: class subject materials, content kind and publication state.
- `h5p_packages`: H5P package metadata, checksum and storage key; binary packages are not stored in PostgreSQL.
- `activity_attempts`: immutable-ish H5P attempt/event record with idempotency key.
- `student_progress`: material-level progress projection for student dashboards.
- `audit_events`: actor/action/entity audit history.
- `schema_migrations`: applied migration registry.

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
  LEARNING_MATERIALS ||--o{ ACTIVITY_ATTEMPTS : records
  APP_USERS ||--o{ ACTIVITY_ATTEMPTS : attempts
  APP_USERS ||--o{ STUDENT_PROGRESS : owns
  LEARNING_MATERIALS ||--o{ STUDENT_PROGRESS : summarizes
```

## Security and migration notes

- Neon credentials remain backend-only; never put `DATABASE_URL` in frontend variables or source control.
- The initial migration is additive and creates schema only; it creates no real users and no student personal data.
- This schema is a foundation, not a claim that authentication/authorization is complete. API-level authorization, secure password hashing, role checks and class ownership checks are F3/F4 exit requirements.
- RLS policies and a transaction-scoped identity context are a separate security milestone; do not claim RLS is enabled until tested with the actual runtime role.
- Apply migration only to the single production `main` branch after CI and migration review. No temporary/test branches may be created.
