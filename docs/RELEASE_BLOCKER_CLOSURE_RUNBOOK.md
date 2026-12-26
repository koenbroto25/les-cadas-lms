# Release Blocker Closure Runbook

**Status:** migration 009–014 applied to Neon Production main on 2026-12-27 after explicit operator approval; Vercel deployment remains excluded.  
**Canonical code line:** GitHub `main`.  
**Data boundary:** one canonical Neon Production `main`; no disposable database, alternate branch, or staging database.

## 1. Current CI baseline

- CI #936: **PASS** on exact SHA `bf75113753acf5f9cf801bf753e5d217d86c69f0`.
- Linux static/browser and Windows clean-clone jobs passed, including typecheck, backend/frontend tests, H5P fixture validation, mocked H5P/xAPI browser playback and production build.
- Evidence: https://github.com/koenbroto25/les-cadas-lms/actions/runs/52003002031
- This verifies repository tests, fixtures, mocked browser flows, typecheck and builds. It does not prove live PostgreSQL, production hosting, H5P isolation, backup restoration or human acceptance.

## 2. P0 — H5P active-content isolation

### Why this is still blocked

H5P packages contain executable HTML/JavaScript. The current player integration loads its frame bundle from the LMS path and validates xAPI messages against `window.location.origin`; the backend's content routes are authenticated LMS routes. Merely serving asset files from another URL, adding an iframe sandbox flag, or setting an environment variable does not prove that the executable player document itself runs in an isolated origin.

Google's security guidance recommends sandbox domains for untrusted active user content; OWASP likewise recommends distinct hostnames/origins for applications with different trust levels and strict cross-origin messaging. References:
- https://security.googleblog.com/2023/04/securely-hosting-user-data-in-modern.html
- https://cheatsheetseries.owasp.org/cheatsheets/Micro_Frontend_Security_Cheat_Sheet.html
- https://github.com/OWASP/ASVS/blob/master/5.0/en/0x12-V3-Web-Frontend-Security.md

### Required implementation before enabling delivery

1. Select and approve a dedicated content site on a **different registrable domain** from the LMS. A subdomain of the LMS domain alone is not accepted as the isolation boundary.
2. Host the H5P player document and all executable H5P package resources on that content site. Do not execute package JavaScript in an LMS-origin document.
3. Use a short-lived, read-only, package/version-scoped capability issued only after LMS-side role, class assignment/enrollment and publication checks. The content site must not receive or set the LMS session cookie. Do not put long-lived credentials in URLs.
4. Set restrictive response headers and policy: HTTPS, a content-specific CSP, no-referrer, no-store for capability responses, nosniff, no permissive wildcard CORS, and only the minimum iframe capabilities required by the pinned H5P runtime.
5. Rework the parent/player bridge for the exact configured content origin. Validate both exact `event.origin` and exact `event.source`; validate message schema and event/material identity. Never trust opaque `null` origins or wildcard targets.
6. Add browser tests proving the player document is cross-origin, cannot read LMS DOM/cookies/storage, cannot navigate the top-level LMS page or open unapproved popups, and can send only schema-valid xAPI/state messages to the LMS.
7. Keep preview, publication and Student asset delivery fail-closed until the full test set passes on the exact SHA and the approved host is accessible.

**Current gate:** `backend/src/h5p-isolation.ts` deliberately returns `false`. Do not change it to `true` until all seven conditions are evidenced.

**External dependency:** approved separate-domain ownership/DNS/hosting and deployment availability. This cannot be completed or proven by a GitHub source-only change.

## 3. P0 — Neon migration, RLS and transaction acceptance

### Current evidence boundary

Migrations 009–014 were applied to the canonical Neon `main` in one transaction of 155 SQL statements after explicit operator approval. The ledger now contains 001–014. The live database has 32 public base tables, all 32 with RLS enabled, 15 with FORCE RLS, 78 policies, 13 Finance-related tables, and a role constraint permitting Owner, Admin, Teacher, Student and Guardian. See [Neon migration/RLS audit](NEON_MAIN_READ_ONLY_AUDIT_2026-12-27.md) and [Role/RLS audit](ROLE-RLS-AUDIT.md).

### Required controlled sequence

1. Obtain explicit approval naming the exact Neon project/database/branch and exact migration set. Approval for one migration does not authorize the next.
2. Before any write, perform an approved read-only preflight: migration ledger, table/function existence, role membership, grants, RLS enabled/forced state, policy definitions, constraints and dependencies.
3. Review the exact SQL and checksum for every migration in order. Confirm a recoverable backup and a rollback/forward-fix plan before execution.
4. Apply only the approved migration set to the canonical Production `main`, in dependency order, with one migration transaction at a time. Stop on any unexpected schema or ledger state.
5. Perform approved read-only postflight checks for migration ledger, grants, policies, function owners/search_path, and table constraints.
6. Live transaction/locking/concurrency tests require a separately approved safe execution plan and test data. Do not create a disposable PostgreSQL instance or another Neon branch to simulate Production.

**Migration gate:** migration synchronization and RLS catalog baseline are complete. Live real-account journeys, rollback/locking/concurrency tests and operational transaction acceptance remain open; do not insert synthetic test records into Production.

## 4. P0 — Backup, PITR and recovery proof

1. Confirm the active Neon plan and the actual backup/PITR retention window from provider evidence; do not infer it from history-retention metadata.
2. Confirm that the same database backup/PITR scope includes the H5P BYTEA archive and asset tables as well as their metadata and version references.
3. Record the required RPO/RTO with the service owner; these are operational targets, not values to invent in code.
4. Agree on a recovery exercise target that does not violate the single-canonical-branch rule. A restore into Production is potentially destructive; a new branch/database is not permitted by the current project rule. If no safe authorized target exists, record the restore drill as blocked rather than claiming success.
5. For an authorized restore, verify schema/migration ledger, row counts, archive byte lengths, SHA-256 for every archive and asset, active/version references, and an application-level read test before declaring recovery successful.
6. Preserve the restore evidence, timestamps, operator, source restore point, measured RPO/RTO, discrepancies and sign-off.

**Current gate:** a manual pre-migration snapshot exists (`snap-raspy-mouse-bizsbaiw`). Automatic snapshot scheduling is not enabled for this project; branch protection is unavailable on the current plan. No logical `pg_dump`, restore drill, or measured RPO/RTO was produced. Recovery certification remains NOT VERIFIED.

## 5. P1 — Deployment and human acceptance

After the operator explicitly resumes deployment and an approved environment is accessible:

- Verify health/readiness and login/session behavior.
- Walk through Owner, Admin, Tutor, Student, Guardian and Finance role journeys with test accounts.
- Test cross-role denial, tenant/class boundaries and audit trails.
- Run the isolated H5P preview → publish → enrolled Student playback → xAPI → resume path with a genuine owner-supplied Lumi package.
- Complete keyboard-only, screen-reader, zoom/contrast and physical-device review.
- Record evidence against the release acceptance matrix. Do not treat automated axe/browser fixtures as human acceptance.

## 6. Actions completed in this blocker review

- CI #939 was checked and confirmed PASS on exact SHA `0469844257af2ee521c8603c270ec3c4b91422d3`.
- Migrations 009–014 were applied atomically to Neon Production `main`; postflight ledger confirms 001–014.
- Postflight catalog confirms 32/32 public tables with RLS enabled, 15 FORCE RLS tables, 78 policies, 13 Finance-related tables, sensitive column restrictions and 15 fixed-search-path security-definer functions.
- Read-only negative checks for reserved non-existent Student, Guardian and Admin identities returned zero rows in the sensitive scopes tested.
- Manual pre-migration snapshot `snap-raspy-mouse-bizsbaiw` was created and verified.
- A legacy script that provisioned a disposable PostgreSQL database and applied migrations was identified as inconsistent with the single-Production-database rule. It is removed in the accompanying repository change, with a regression test preventing its return.
- H5P delivery remains deliberately disabled.
- No Vercel deployment, Neon Production access, migration, restore, hosting/DNS provisioning or credential access was performed.

**Release disposition: NOT PRODUCTION-READY.** The repository-level disposable-database hazard can be closed in source. The remaining P0/P1 gates require approved infrastructure/data operations and real acceptance evidence.


## 7. Current laptop-transfer checkpoint — 2026-12-27

- The operator intends to move the repository to a Windows laptop and use VS Code for local preview and human review. Vercel work remains explicitly excluded.
- CI #936 is PASS on exact SHA `bf75113753acf5f9cf801bf753e5d217d86c69f0`.
- Neon read-only audit confirms only migrations 001–008 are applied; 009–014 are pending. The live role constraint still excludes Guardian and Owner; Finance and durable H5P user-state tables are absent.
- The canonical Neon `main` branch is the only branch. It is currently reported as unprotected. No snapshots were listed; project metadata reports six-hour history retention, which does not prove backup/PITR/restore capability.
- No Neon migration, write, restore, credential read, account bootstrap, Vercel deployment, DNS or hosting operation was performed.
- Local frontend preview, static checks, mocked tests and fixture-backed review can proceed. Database-backed local UAT requires an explicitly approved data target; current policy still prohibits alternate/local databases and synthetic writes to Production.
- H5P execution remains fail-closed until the player document and all executable package resources are isolated on a dedicated content origin. Local preview is not itself proof of that security boundary.

**Current disposition: CI GREEN; repository handoff can be prepared, but Neon schema synchronization and release blockers are NOT COMPLETE.**
