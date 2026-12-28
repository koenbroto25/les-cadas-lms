# B1 — Owner and Admin journeys

**Accountable owner:** B1 application-workflow lane (integration accountable: repository maintainer).  
**Baseline:** `main` at `ce665eaac869c5204a98dea1406ccb5ab4996494`; CI #1026 PASS.  
**Status:** source audit complete; implementation follow-up open.

## Scope and ownership boundary
Owner governance (overview/audit/finance approval) and Admin operations (users, classes, subjects, materials, Finance maker) remain distinct. B1 owns the Owner/Admin frontend journey and its browser tests. Primary files: `frontend/src/OwnerWorkspace.tsx`, `frontend/src/AdminManagement.tsx`, `frontend/src/AdminSubjects.tsx`, `frontend/src/FinanceWorkspace.tsx`, `frontend/src/routing/role-routes.ts`, and `frontend/tests/owner-finance-rejection.spec.ts`, `frontend/tests/admin-portal.spec.ts`, `frontend/tests/role-routing.spec.ts`.

## Audit findings
- Owner workspace and Admin workspace are separate components and route-role metadata exists.
- Owner audit is bounded and uses the Owner-only backend route; the DB projection omits free-form metadata.
- Admin user/class and subject flows exist; Finance maker/checker responsibilities are represented separately.
- Role-routing, Owner Finance rejection and Admin portal browser suites exist.
- CI #1026 passed on the exact baseline SHA, including browser verification.
- Real role-account UAT and populated Production authorization checks remain unproven.

## Work packages
1. Map every visible Owner/Admin action to route, capability, server role guard, data scope, audit effect and test.
2. Verify each mutation's loading, duplicate-submit, success, conflict and retry states.
3. Add missing positive/negative route tests without broadening either role's authority.
4. Check deep links, browser history, keyboard operation and narrow viewports.

## Acceptance criteria
- Owner cannot use Admin maker-only operations; Admin cannot access Owner governance/approval routes.
- Every visible action has a defined loading/empty/error/success state and an explicit denial test.
- No fake or hidden controls imply unfinished capabilities.
- Targeted suites and full exact-SHA CI pass.

## Evidence and blockers
Evidence: `frontend/src/App.tsx`, `frontend/src/OwnerWorkspace.tsx`, `frontend/src/AdminManagement.tsx`, `backend/src/owner.ts`, `docs/API_ROUTE_SECURITY_MATRIX.md`.  
Blockers: live populated-data RLS/UAT and any account provisioning require separate approval. No Production mutation or deployment is included.
