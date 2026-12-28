# B4 — API contracts and route-to-policy traceability

**Accountable owner:** B4 API-contract lane (integration accountable: repository maintainer).  
**Baseline:** `main` at `ce665eaac869c5204a98dea1406ccb5ab4996494`; CI #1026 PASS.  
**Status:** inventory exists; contract completeness and traceability gap closure open.

## Scope and file ownership
OpenAPI request/response/error schemas and route-to-authorization/data/audit/test mapping. Primary files: `docs/openapi.json`, `docs/API_ROUTE_SECURITY_MATRIX.md`, `docs/FRONTEND_API_ROUTE_MATRIX.md`, `docs/ROLE_FEATURE_TRACEABILITY.md`, `backend/src/app.ts` and route modules.

## Audit findings
- Existing route matrix inventories 65 API declarations across Auth, Owner, Admin, Catalog, Tutor, Learning, xAPI, Guardian and Finance.
- Frontend API route matrix and shared `api-client.ts` exist.
- Historical audit identifies incomplete OpenAPI schemas, inconsistent error envelopes and incomplete action-to-RLS traceability.
- Source inventory and CI contract tests do not prove live policy behavior.

## Work packages
1. Compare every Express route declaration with OpenAPI and frontend call sites.
2. Add missing operation IDs, parameters, request bodies, response schemas and error cases.
3. Map each protected route to middleware, role/capability, data scope, SQL/function/policy, audit event and tests.
4. Add a deterministic inventory check to fail CI when route count or schema coverage drifts.
5. Preserve explicit "unknown/not verified" cells rather than infer policy evidence.

## Acceptance criteria
- Every route is represented once in the inventory and OpenAPI.
- Every protected operation has explicit auth/role/data-scope and error contracts.
- Each mutation links to audit/idempotency expectations and a test.
- CI catches route/schema drift.
- No migration or Production data operation is needed for this lane.

## Evidence and blockers
Evidence: `docs/API_ROUTE_SECURITY_MATRIX.md`, `docs/FRONTEND_API_ROUTE_MATRIX.md`, `docs/openapi.json`, `backend/src/app.ts`.  
Blockers: SQL/policy behavior must be separately verified against approved populated data; static mappings are not live RLS proof.
