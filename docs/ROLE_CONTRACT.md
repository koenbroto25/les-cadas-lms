# LES CADAS LMS — Target Role Contract (Proposal)

> **Current operating boundary — 2026-12-26.** See [Master Roadmap Section 13.60](ROADMAP.md) for authoritative status. Work remains on GitHub `main` only. Neon Production is read-only; H5P isolation is design-only; deployment, hosting/DNS provisioning, and paid trials are not approved. No schema/data/grant/RLS mutation, migration, credential read, or account provisioning is authorized. Current H5P content delivery/publication remains fail-closed pending isolated content-origin implementation. Historical technical evidence in this document does not grant current operational permission or certify live Production behavior.


Status: PARTIAL IMPLEMENTATION — Owner is a distinct source-level governance role with dedicated guarded API, aggregate-only governance workspace, one-time token bootstrap and migration 011. Owner does not receive direct learner-level table access; the overview is served by a role-checked SECURITY DEFINER function. Migration 011 is not Production-enabled. Guardian role/API/UI and migration 010 proposal exist in source but are not Production-enabled; transition functions are SECURITY DEFINER with scoped execution grants and the runtime has no direct UPDATE grant on relationship rows.  
Date: 2026-12-25. Canonical code branch: `main`.

## Goals and invariants

The target model separates platform ownership from day-to-day LES operations. A user must never acquire Owner authority through public registration, legacy Admin bootstrap, email matching, or a client-supplied role field.

- **Owner** — platform-level authority held by the designated operator. Controls platform ownership and explicitly delegated Admin LES assignments. Owner is not a normal self-service account role.
- **Admin LES** — operates the LES CADAS tenant: users, classes, subjects, tutor assignments, learning materials, reports, and operational settings within the tenant. Cannot grant Owner or access another tenant.
- **Tutor** — accesses only assigned classes and their students/materials/results; authors drafts, uploads packages, previews, and requests publication through validation gates.
- **Student** — accesses only active enrollments, published learning materials, own attempts and own progress.
- **Parent/Guardian** — read-only access only to explicitly linked student summaries/progress. No class management, material authoring, grading, or access to unlinked students.

## Legacy compatibility mapping

| Current runtime role | Target conceptual role | Migration rule |
|---|---|---|
| `admin` | Admin LES | Map existing Admin accounts to Admin LES; never silently elevate to Owner |
| `teacher` | Tutor | Preserve identity and assigned-class relationships |
| `student` | Student | Preserve identity and active enrollment relationships |
| `guardian` (source role; DB check requires migration 010) | Parent/Guardian | Admin verifies guardian authority, issues a one-time hashed invitation; authenticated guardian acceptance activates a read-only linked-student relationship |
| No legacy equivalent | Owner | Provision only through the separate one-time token-protected Owner bootstrap, never bootstrap-first-Admin |

The application `AuthUser` type recognizes Owner and Guardian. Owner route/bootstrap/dashboard and migration 011 are implemented in source; migration 011 must be separately approved and applied before Owner sign-in/provisioning can work against Production. Owner overview is aggregate-only; Admin LES remains responsible for operational user/class management. Guardian migration 010 also remains unapplied. No Production rollout is authorized by this document.

## Authorization contract

1. Deny by default; server session is the sole source of actor ID and role.
2. Every API operation checks authentication, role, tenant, and resource relationship server-side.
3. Admin LES access is tenant-bound. Owner authority is a distinct governance capability, not a synonym for Admin; Owner overview returns aggregate counts and limited audit metadata only, not learner identities, enrollments, attempts or progress.
4. Tutor resource access requires an active class assignment at query time.
5. Student access requires an active enrollment and published/active class/material.
6. Parent access requires a verified, active guardian-student link for each requested student; revoked links deny immediately.
7. Never trust role, student ID, guardian ID, class ID, or actor identity supplied in request bodies for authorization.
8. Sensitive role changes, guardian linking/revocation, account suspension, and ownership changes create audit events.
9. Parent responses are read-only and minimize student data. No cross-student aggregation unless each link is independently authorized.
10. Session revocation follows role changes, account deactivation, guardian-link revocation, and credential resets as appropriate.
11. The runtime role has no direct UPDATE privilege on guardian links and cannot SELECT invitation hashes or consent-verification metadata. Guardian acceptance/revocation and Admin reissue are restricted to scoped SECURITY DEFINER functions; Admin reissue is allowed only for revoked links or expired pending invitations after renewed verification.

## Proposed migration sequence (not executed)

- **M0 inventory:** inspect current role constraints, auth functions, RLS policies, bootstrap functions, seed assumptions, API guards, UI navigation and audit events.
- **M1 additive schema:** migration `010_guardian_student_links.sql` defines Guardian relationship support and migration `011_owner_role_rls.sql` adds a distinct Owner role and operational RLS (both source-only and not applied).
- **M2 compatibility layer:** translate legacy `admin/teacher/student` sessions to the target authorization contract without granting extra privilege; feature-flag only after tests.
- **M3 RLS and API rollout:** implement tenant/resource scopes, negative cross-tenant/class/student tests, and session invalidation.
- **M4 operator transition:** provision the first Owner through the separate one-time token-protected endpoint after migration 011 is approved/applied; existing Admin remains Admin LES. No automatic Owner promotion.
- **M5 Parent rollout:** Guardian invitation/verification, acceptance, revocation, safe reissue, anti-enumeration and read-only API/UI are implemented in source and passed security-hardened CI #516 (87 backend, 9 frontend unit, 43 browser tests). Production rollout still requires migration 010 approval/application and live PostgreSQL/RLS/function-privilege verification.
- **M6 cleanup:** remove legacy aliases only after data reconciliation, rollback window and exact-SHA acceptance.

## Required tests before any migration approval

- Legacy Admin cannot call Owner-only operations or create another Owner.
- Tutor A cannot list/open/modify Tutor B's unassigned class, student, material, package, or results.
- Student A cannot fetch Student B's progress, attempt, or xAPI history.
- Inactive enrollment and unpublished/archived materials deny student playback/progress writes.
- Parent with no link, pending link, expired link, or revoked link receives no student data.
- Parent linked to Student A cannot infer or access Student B.
- Revocation invalidates subsequent requests immediately; sessions/authorization caches cannot preserve stale access.
- Role changes and guardian link lifecycle create attributable audit records.
- Guardian source-level route, migration-contract and browser tests use synthetic fixtures/fake pools; they do not prove live PostgreSQL/RLS behavior. All tests use synthetic fixtures and DB-free mocks unless a separately approved test environment already exists. Do not connect tests to Production.

## Explicit non-goals

This proposal does not create Owner/Admin accounts, alter Neon Production, run migrations, grant privileges, or deploy the application.


## Guardian database mutation boundary — security follow-up

The runtime role has column-scoped SELECT only on `parent_student_links`. It has no direct INSERT, UPDATE, or DELETE privilege and there is no Guardian UPDATE RLS policy. Invitation creation, authenticated acceptance, Guardian revocation, and Admin reissue use narrowly scoped `SECURITY DEFINER` functions with a fixed search path and explicit actor-role checks. Audit columns (`invited_by`, `consent_verified_by`, `consent_verified_at`) are populated inside those functions, never from application-supplied actor IDs.

The prepared migration's contract tests verify the absence of direct runtime DML grants and the scoped function checks. This remains source-level evidence only until migration 010 receives approval and is validated against PostgreSQL privileges/RLS/function ownership. No Production application has occurred.
