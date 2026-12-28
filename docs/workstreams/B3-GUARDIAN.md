# B3 — Guardian lifecycle and relationship scope

**Accountable owner:** B3 Guardian workflow lane (integration accountable: repository maintainer).  
**Baseline:** `main` at `ce665eaac869c5204a98dea1406ccb5ab4996494`; CI #1026 PASS.  
**Status:** mocked lifecycle exists; real linked-account UAT open.

## Scope and file ownership
Admin invitation issuance, Guardian one-time acceptance, linked-child read-only access, revoke, expiry and cross-child isolation. Primary files: `frontend/src/GuardianWorkspace.tsx`, `backend/src/guardian.ts`, `backend/src/admin.ts`, `frontend/tests/admin-guardian-invitation.spec.ts`, `frontend/tests/guardian-workspace.spec.ts`.

## Audit findings
- Guardian API router applies authentication and Guardian-only role guard globally.
- Child listing and detail query constrain by the authenticated Guardian ID and active link.
- Browser tests cover invitation acceptance, linked progress read, and revoke using mocked API responses.
- Mocked flows do not prove real token storage, expiration under PostgreSQL, RLS policy composition or real consent/UAT.

## Work packages
1. Verify token hashing, one-time use, expiration and revocation semantics end-to-end in source.
2. Add negative tests for wrong Guardian, another child, expired token, replayed token and revoked link.
3. Confirm Guardian can read only explicitly linked child data and cannot mutate learner records.
4. Verify Admin invitation UI does not expose raw token after initial delivery.

## Acceptance criteria
- One-time invitation cannot be replayed.
- Guardian cannot enumerate or read an unlinked child.
- Revoked/expired links stop authorizing child reads.
- Guardian read surfaces remain read-only.
- Browser suite and full exact-SHA CI pass.

## Evidence and blockers
Evidence: `backend/src/guardian.ts`, `frontend/tests/guardian-workspace.spec.ts`, `frontend/tests/admin-guardian-invitation.spec.ts`, `docs/ROLE-RLS-AUDIT.md`.  
Blockers: real linked-account UAT and populated-data RLS proof need explicit approval and controlled test accounts; none are created here.
