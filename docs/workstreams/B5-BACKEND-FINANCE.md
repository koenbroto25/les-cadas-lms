# B5 — Backend layering and Finance transaction proof

**Accountable owner:** B5 backend/domain lane (integration accountable: repository maintainer).  
**Baseline:** `main` at `ce665eaac869c5204a98dea1406ccb5ab4996494`; CI #1026 PASS.  
**Status:** Finance domain/repository/service foundation exists; broader extraction and PostgreSQL proof open.

## Scope and file ownership
Route/controller/service/repository boundaries, Finance maker-checker, idempotency, concurrency and rollback contracts. Primary files: `backend/src/finance.ts`, `backend/src/finance-domain.ts`, `backend/src/finance-contract.ts`, `backend/src/finance-service.ts`, `backend/src/finance-repository.ts`, `backend/src/admin.ts`, `backend/src/learning.ts` and backend tests.

## Audit findings
- Finance has dedicated domain, contract, service and repository modules.
- Other route families still contain SQL and domain transitions directly in route handlers.
- Pure/fake-Pool tests are useful contract evidence but do not prove PostgreSQL isolation, RLS, lock behavior, rollback or constraints.
- Finance live transaction proof remains a separately approved gate.

## Work packages
1. Preserve existing Finance module boundaries and map remaining route-local SQL by domain.
2. Extract one cohesive family at a time; avoid broad mechanical rewrites.
3. Add unit/contract tests for idempotency keys, state transitions, stale decisions and maker-checker separation.
4. Define PostgreSQL integration scenarios for concurrent approvals, duplicate requests, rollback and RLS context.
5. Do not run integration scenarios against Production.

## Acceptance criteria
- Domain transitions are testable without Express and persistence is behind repository contracts.
- Duplicate or stale financial decisions cannot be applied twice.
- Admin maker cannot self-approve; Owner approval remains separately guarded.
- PostgreSQL-only assertions are labelled pending until executed on an explicitly approved safe test target.
- Full CI passes.

## Evidence and blockers
Evidence: `backend/src/finance-domain.ts`, `backend/src/finance-service.ts`, `backend/src/finance-repository.ts`, `docs/FULL_APPLICATION_AUDIT_2026-12-27.md`.  
Blockers: no Production writes or new Neon branch/database; PostgreSQL concurrency/rollback proof awaits an approved test arrangement.
