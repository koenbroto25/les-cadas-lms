# Remaining Work Mapping and Parallel Marathon Plan — 2026-12-30

**Repository:** koenbroto25/les-cadas-lms
**Branch policy:** existing main only
**Baseline:** CI #1120 SUCCESS on 6642b1a7e2fd681b56b487d653e77fe81144503f
**Purpose:** map the remaining W1–W6 work into the established Wave 0–5 lifecycle and define a parallel execution sequence with explicit dependencies and stop gates.

## 1. Current verified baseline

- OpenAPI inventory: 65 operations / 59 paths; 3 operations have endpoint-specific request/response schemas; 62 remain inventory-only.
- Route traceability: 65 route entries exist, but exact handler → authorization/ownership → SQL/table/function → migration RLS policy/predicate → positive/negative test evidence is incomplete.
- H5P: archive integrity and selected malformed dependency/resource checks exist; preview/content handlers remain on the LMS Express origin. Separate registrable content origin is not implemented.
- Cross-role tests: selected protected route families, missing-session and mismatched-role cases are covered; all-operation positive/negative journeys are not.
- CI #1120 is green on the documentation checkpoint SHA above. It is not evidence of live database, human UAT, isolated-origin or release acceptance.

## 2. Wave-to-workstream mapping

| Existing Wave | Main objective | Workstreams | Remaining work | Exit gate |
|---|---|---|---|---|
| Wave 0 — Baseline | Establish reproducible source/test inventory | W1–W6 | Reconcile route inventory, current HEAD, CI evidence, migration inventory, test coverage and blockers; baseline is already documented, refresh at each checkpoint | Source inventory matches repository; exact SHA and CI recorded; no unexplained drift |
| Wave 1 — Baseline roles/API/security | Close role and API foundation for R1/R2/R3/R4/R6 | W1, W2, W4, W5 | 62 API contracts; per-route authorization and data-scope map; role-specific positive/negative tests; SQL/RLS evidence; regression for Owner/Admin/Tutor/Student/Guardian/Finance | Every operation has source-grounded contract, authorization and test trace; no unresolved inventory-only operation |
| Wave 2 — Rendering backbone | Safe H5P package and content lifecycle | W3, W5, W2 | H5P package validation edge cases; immutable version/storage contract; isolated-origin architecture, scoped grants, bridge, CSP/CORS/cache model; fail-closed route behavior | Archive suite passes; content cannot execute on LMS origin; isolation design and security tests pass; infrastructure gate remains blocked until separately approved |
| Wave 3 — Integration | Integrate API, role, data and H5P flows | W1, W2, W3, W4, W5 | Cross-module flows: Admin assigns class/teacher, Tutor authors/publishes, Student accesses enrolled/published content, xAPI/progress, Guardian relationship, Finance state changes; test denials and rollback | End-to-end mocked/repository integration passes; no cross-role or cross-tenant leakage; no active H5P delivery without approved isolated origin |
| Wave 4 — Acceptance | Verify functional, security and human acceptance | W4, W5, W6 | Full six-role UAT in approved non-production environment; live RLS/transaction/concurrency only with explicit authorization; keyboard/screen reader/zoom/device review; approved backup/restore drill | Signed role UAT, live security evidence, human accessibility signoff, backup/recovery evidence, defect closure |
| Wave 5 — Release | Final evidence and operator decision | W6 plus all W1–W5 | Exact-SHA evidence bundle, blocker reconciliation, operational runbook, release checklist and operator signoff | All mandatory gates PASS and explicit operator GO; otherwise NO-GO |

## 3. Workstream-level gap inventory

### W1 — OpenAPI: 62 remaining operations

**Coverage groups to complete from actual handler source:**
- Auth and session: login, password change, bootstrap status, recovery/reset, current session, logout; distinguish public, optional-session and authenticated behavior.
- Owner/Admin/Catalog: overview/audit, users, classes, teacher/student membership, guardian invitations, subjects and class-subject assignments.
- Tutor/Learning: assigned classes, rosters, materials, H5P package upload/version/preview, results and material updates.
- Student/xAPI: classes, material list/open, progress, xAPI statements and H5P state GET/PUT.
- Guardian: children list/detail/unlink and invitation acceptance.
- Finance: billing/admin invoices, payments, students, packages, package proposals, expenses, owner reconciliation/notifications/overview/approvals, payment verify/reject, expense/settings decisions and notifications.

For each operation record path/query/body parameters, accepted types/enums/length/ranges, required and optional fields, success response envelope, status codes and error shapes, cookie security, role list, and resource ownership/enrollment constraints. Add examples only when observed in implementation/tests. Validate every $ref and ensure no request/response schema is a permissive catch-all.

**Deliverables:** updated docs/openapi.json; endpoint contract test(s); generated operation coverage report; zero unresolved operations.

### W2 — SQL/RLS: 65 operation trace rows

For each operation capture: HTTP method/path/operationId; router mount and source handler; authentication middleware; role middleware; resource ownership/enrollment predicates; service/helper; SQL statements and tables read/written; transaction wrapper and user context; exact migration filename defining table/policy/function; policy command/USING/WITH CHECK predicate or SECURITY DEFINER function contract; existing positive test; existing negative test; missing test action.

Map migrations by reading actual SQL definitions. Do not infer a policy from a table name or role annotation. Distinguish app-layer authorization from database RLS. Mark policies not present, bypassed by SECURITY DEFINER, or unverified explicitly. Live policy behavior remains a separate approval-gated verification.

**Deliverables:** route-to-SQL/RLS matrix; migration-to-policy index; per-route positive/negative test map; drift test that detects untraced routes and missing evidence fields.

### W3 — H5P isolation

Repository-only work: threat model, content-origin contract, token/grant lifecycle, exact-origin parent/player message protocol, CSP/CORS/cache requirements, cookie boundary, upload-to-version state machine, revocation and fail-closed feature flags, unit/contract tests, mocked cross-origin browser tests. Do not turn on preview/publication/student delivery.

External gate: a separately registrable domain, DNS/TLS, hosting and operational ownership need explicit approval and proof. An LMS subdomain is not a valid active-content security boundary. No provisioning is part of this plan.

### W4 — Cross-role integration

Build a 65-operation × role applicability matrix. For each applicable actor, test positive access, each relevant mismatched role, missing/expired session, malformed identifier, foreign resource ID, inactive membership/enrollment, unpublished content, invalid state transition and idempotency/replay where relevant. Do not blindly test all six roles on public operations; record N/A with a reason.

Create six role journey suites: Owner governance/finance; Admin account/class/enrollment/catalog; Tutor assigned-class/material/results; Student enrolled/published material/progress; Guardian linked-child/invitation; Finance invoice/payment/expense/approval/notification. Use deterministic synthetic fixtures and mocked repositories in CI; reserve real accounts for approved UAT.

### W5 — Security, accessibility and regression

Security fixtures: ZIP data descriptors, symlinks, traversal, duplicate names, encrypted entries, unsupported compression, high compression ratio/bomb limits, truncated/corrupt members, CRC failure, oversized count/expanded size, malformed dependency graph and missing library assets. Include deterministic safe fixtures and resource/time bounds.

Regression: route guard and ownership denial, transaction rollback, concurrency/idempotency, CSRF/same-origin mutation guard, session cookie flags, error redaction, H5P grant expiry/replay/origin mismatch, cache isolation and xAPI forwarding. Accessibility automation is supplemented by manual keyboard, screen reader, 200% zoom/reflow, focus management and device checks.

### W6 — Release evidence

Maintain a gate register with status, exact commit SHA, CI run, test artifact, reviewer, date, defect links and explicit approval reference. Required gates: W1 contracts; W2 route/security trace; W3 isolated-origin proof; W4 six-role tests/UAT; W5 security/regression/accessibility; backup and recovery; Tutor online access prerequisite; operator GO. Any mandatory BLOCKED/NOT EXECUTED item means NO-GO.

## 4. Parallel marathon lanes

| Lane | Owner role (workstream) | Parallel tasks | Inputs | Outputs |
|---|---|---|---|---|
| A | API contracts (W1) | Partition 62 operations by router family; derive schemas and contract tests | Route source and existing OpenAPI | Complete endpoint schemas and coverage report |
| B | Data security (W2) | Trace each route to handler, SQL and exact migration policies; flag unknowns | Route modules, db helpers, migration SQL | 65-row trace matrix and policy index |
| C | H5P security (W3) | Threat model, origin contract, grant/bridge design, fail-closed tests | Learning/xAPI handlers, package validator | Isolation specification and tests; no hosting changes |
| D | Role integration (W4) | Build positive/negative actor-resource matrix and six role journeys | W1/W2 inventories, current integration tests | Route matrix tests and journey suites |
| E | Quality (W5) | Expand H5P fixtures, security regression and accessibility automation/manual protocol | Existing validator/tests/UI | CI quality suites and human review record |
| F | Release evidence (W6) | Maintain gate register, evidence ledger, defect disposition and release checklist | Outputs from A–E | Exact-SHA acceptance bundle and GO/NO-GO recommendation |

All lanes may inspect source and prepare independent artifacts in parallel. Changes to shared OpenAPI, traceability, tests and roadmap must be integrated serially on main to avoid stale blob updates and CI cancellation. No parallel branch strategy is used.

## 5. Execution sequence and checkpoints

1. **Checkpoint 0 — freeze baseline:** verify main HEAD, one-branch policy, CI and source inventory. No unrelated commits while baseline is recorded.
2. **Parallel analysis:** lanes A–E inspect independent route families and publish source-grounded mappings. Lane F creates evidence ledger and dependency board.
3. **Batch implementation:** merge schema/test batches by router family; after each batch run targeted tests and route inventory drift checks. Integrate W2 mapping alongside each route batch.
4. **Security integration:** implement W3 repository contract and fail-closed tests; W5 tests grants/origin mismatch/replay. External infrastructure remains gated.
5. **Cross-role integration:** lane D consumes stable W1/W2 contracts; execute synthetic positive/negative flows and fix regressions.
6. **Full CI checkpoint:** typecheck, backend/frontend suites, H5P fixtures, browser tests and production build on exact final SHA; poll to completed result before claiming PASS.
7. **Approved acceptance window:** only after explicit authorization, perform live RLS, real six-role UAT, manual accessibility and backup/recovery in the approved safe target. Do not substitute CI mocks.
8. **Release gate:** lane F assembles exact-SHA evidence; release remains NO-GO until every mandatory gate and explicit operator approval is satisfied.

## 6. Dependency graph

```text
Wave 0 baseline
   |
   +--> Lane A W1 API contracts --------+
   +--> Lane B W2 SQL/RLS mapping ------+--> Lane D W4 integration tests
   +--> Lane C W3 H5P isolation spec ---+             |
   +--> Lane E W5 regression/security --+-------------+
                                                   Wave 3 integration
                                                         |
                                           Wave 4 approved UAT/human gates
                                                         |
                                             Lane F W6 evidence and signoff
                                                         |
                                                 Wave 5 release GO/NO-GO
```

## 7. Work not authorized in this marathon

- No Git branch other than existing main; no PR/branch workflow.
- No Vercel deployment, hosting, DNS/TLS, cloud/object-storage provisioning or paid activation.
- No Neon Production credential read, mutation, migration, seed, account bootstrap or production-backed test.
- No creation of an alternate database branch or ephemeral database for CI.
- No backup/restore without approved destination and explicit execution authorization.
- No genuine Lumi export request until Tutor Dashboard online access is proven and the operator explicitly approves.
- Keep H5P preview, publication and student delivery fail-closed until isolated-origin security is implemented and verified.

## 8. Definition of done

A Wave is complete only when its exit gate has source/test evidence on an exact commit SHA. A documentation update is not implementation. A mocked test is not live RLS proof. Automated accessibility is not human signoff. A green CI run is not production acceptance. W6 may recommend GO only after all mandatory evidence and explicit operator approval exist.

**Current overall status: mapped / execution plan ready; implementation gaps remain. Release: NO-GO.**