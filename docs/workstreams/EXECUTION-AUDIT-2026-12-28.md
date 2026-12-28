# B1–B7 execution audit — 2026-12-28

Baseline: `main` at `7067d3fb204e575544b7ef3940fb88358c15622e`; CI #1037 passed on this exact SHA before these changes.

This audit separates source/test evidence from external acceptance. It is not a claim that all seven workstreams are complete.

## B1 — Owner/Admin
- **Verified:** Owner router installs authentication and Owner-only authorization before routes. Owner overview delegates to a governance aggregate function; audit endpoint validates bounded pagination and filters. Existing route tests reject Admin and Tutor; the shared authorization unit contract covers cross-role denial.
- **Coverage gap addressed in this batch:** Owner audit route integration denial now explicitly includes Student and Guardian in addition to Admin and Tutor.
- **Still open:** complete visible-action-to-route traceability, all mutation loading/conflict/retry states, and real role-account UAT. No real accounts provisioned.

## B2 — Tutor/Student
- **Verified:** Learning routes install authentication and explicit role checks. Source SQL constrains Tutor class/material reads to assignments and Student resources/progress to the authenticated student, active enrollment and published materials. Existing integration/contract tests cover unassigned Tutor class reads, inactive enrollment and xAPI duplicate/conflict classification. The Tutor-to-Student browser journey uses mocked API and fixture H5P assets.
- **Still open:** full endpoint-by-endpoint action traceability, PostgreSQL/RLS proof with populated data, genuine Lumi interoperability, isolated H5P origin/TLS/CSP/signed asset delivery. Fixture tests are not real Lumi proof.

## B3 — Guardian
- **Verified:** Guardian router applies authentication and Guardian-only guard globally. Child detail explicitly checks the active Guardian-to-child link before returning classes/progress. Integration tests cover hashed one-time invitation tokens, replay rejection, expiry, revoke, reissue, role denial, and unlinked-child 404 using a memory-pool test double.
- **Coverage added:** explicitly assert an unrelated child remains inaccessible while a different child link is active; this closes a test gap in the active-link scenario.
- **Still open:** PostgreSQL/RLS composition, real token expiry/transaction behavior and real linked-account/consent UAT.

## B4 — API contracts and traceability
- **Verified:** source inventory and OpenAPI each contain 65 operations; operation IDs are unique. Current OpenAPI metadata has 62 operations marked inventory-only and 3 marked request-defined/response-pending. Thirty request bodies still reference the generic object schema rather than endpoint-specific request models.
- **Coverage added:** CI contract asserts operation ID uniqueness and pins the current schema-debt counts so the gap cannot silently grow or be mistaken for complete schemas.
- **Still open:** endpoint-specific request/response/error schemas and complete action → middleware → service/SQL → grant/RLS → audit → test mapping. Source annotations are not live policy proof.

## B5 — Backend and Finance
- **Verified:** Finance domain/service/repository modules exist; repository centralizes nine Finance transition function calls. Pure tests cover invoice state, maker-checker, recipient resolution and service replay mapping. Other route families, including Learning, still contain route-local SQL.
- **Still open:** incremental service extraction outside Finance and PostgreSQL-only concurrency, locking, idempotency and rollback evidence. Fake clients/memory pools are not PostgreSQL proof.

## B6 — Backup and recovery
- **Verified:** PowerShell backup script parses the connection URI into process-scoped libpq environment variables, creates a custom-format dump, TOC listing and SHA-256 manifest; it performs archive-list verification only and contains no restore operation. Runbook records the provider snapshot quota constraint and blocks a restore against sole Production main.
- **Still open:** operator-executed logical backup, encrypted off-repository retention verification and a separately approved restore target/rehearsal. No credentials accessed and no Production backup/restore run here.

## B7 — UX and accessibility
- **Verified:** automated browser coverage includes axe scans for all five role workspaces, Admin/Tutor/Student subviews, Tutor keyboard navigation/contrast, mobile navigation overflow, and account/logout reachability. Homepage has axe coverage.
- **Still open:** human screen-reader review, 200% zoom/reflow and visual contrast/touch-target review across every role and state; automated axe coverage does not replace manual acceptance.

## Product readiness gates
| Gate | Status | Evidence / blocker |
|---|---|---|
| Source CI | PASS on baseline #1037 SHA; rerun required for this batch | Exact-SHA CI after batch integration |
| Role UAT | OPEN | Real authorized accounts and linked-role flows not executed |
| Database/RLS | OPEN | Populated-data RLS and PostgreSQL concurrency/rollback not proven |
| API contracts | PARTIAL | 65-route inventory; endpoint-specific schema debt remains |
| H5P/security | BLOCKED | Separate registrable content origin and delivery controls not accepted |
| Backup/recovery | OPEN | No executed logical backup or approved restore drill |
| Accessibility | PARTIAL | Automated scans exist; human review remains open |

## Execution guardrails
- Keep one Git branch: `main`; integrate serially to avoid lost updates and CI cancellation churn.
- Keep the sole Neon Production branch/database `main`; no alternate database/branch.
- No Vercel deploy, preview deploy, migration, seed, Production write, account bootstrap, DNS/hosting change, snapshot deletion or restore without explicit approval.
- Do not request Lumi exports until Tutor dashboard access and isolated content delivery are ready.

**Disposition:** B1–B7 source audits are now evidence-based; this batch adds targeted regression coverage and makes remaining gaps measurable. Product remains **IN PROGRESS / NOT PRODUCTION-READY**.
