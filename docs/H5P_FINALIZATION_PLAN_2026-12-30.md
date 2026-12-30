# H5P Finalization Plan — Les Cadas LMS

**Tanggal:** 2026-12-30  
**Status:** Execution plan; no deployment or external infrastructure action is implied.  
**Source of truth:** `docs/ROADMAP.md`, Section 13.80 (latest storage decision and evidence).

## 1. Operating decision: keep Vercel disconnected during repository work

Vercel is intentionally not connected to GitHub at this stage. This is an operator-controlled release safeguard so that commits and routine edits on `main` cannot trigger automatic Vercel deployments before the product and security gates are complete.

Therefore:
- Do not treat the missing Vercel GitHub Login Connection as a defect or an implementation blocker.
- Do not ask the operator to connect GitHub to Vercel during code-first finalization.
- Do not create a Git-linked Vercel project, install a Vercel GitHub integration, enable automatic deployments, or use a manual deployment workaround.
- Keep all implementation, tests, documentation and CI on the single GitHub branch `main`.
- Prepare a deployable service and deployment runbook in the repository without activating deployment.
- Revisit Vercel only at the explicit release checkpoint, after the operator elects to enable the integration and confirms the desired deployment controls. If deployment is later approved, use a controlled/manual release path or an explicitly configured deployment policy that cannot deploy every repository edit.

This policy preserves the operator's intended separation between source-code completion and production activation.

## 2. Target architecture

- Permanent active-content origin: `https://h5p.lescadas.site`.
- LMS parent origin must be verified as belonging to a different registrable domain (currently documented domain family: `lescadas.net`). Never infer isolation from a subdomain alone.
- H5P content host serves only validated, immutable package assets. It must not hold LMS cookies, receive LMS bearer/session tokens, connect to Neon, or make authorization decisions from client-supplied identity.
- LMS backend remains the authority for actor, enrollment, publication state and package access.
- **Package and extracted asset object storage target is Vercel Blob.** Neon stores metadata, immutable version references and integrity fields only; it is not the production H5P byte store. LMS backend performs authorized writes; isolated content host performs read-only, grant-scoped reads using server-side private credentials. No public write token or Blob credential reaches browser/client.
- Asset delivery uses short-lived, opaque, narrowly scoped grants, validated by the content service. Grants must be revocable/expiring and must not expose reusable LMS credentials.
- Parent/player communication uses a typed, size-limited, allowlisted `postMessage` contract. Validate exact `event.origin`, exact `event.source`, message schema and permitted event type. Never use wildcard target origin.
- Content responses require restrictive CSP, `X-Content-Type-Options: nosniff`, no credentialed CORS, no shared service worker, and cache rules that cannot leak learner-specific authorization.
- Iframe sandbox permissions must be the minimum proven necessary for supported H5P content. Do not combine `allow-scripts` and `allow-same-origin` without a documented threat review.

## 3. Parallel implementation lanes

### Lane A — Archive and package safety
**Goal:** validate hostile and malformed packages before storage or extraction.

Tasks:
1. Maintain deterministic valid synthetic fixtures and malformed fixtures.
2. Cover traversal, absolute paths, duplicate paths, symlinks, encrypted entries, truncated archives, CRC errors, malformed central/local headers, data descriptors, compression bombs/ratios, excessive file counts, oversized expanded data and malformed manifests.
3. Confirm validator and extractor enforce the same limits and path rules.
4. Add regression tests for MIME/path normalization and active content response headers.
5. Keep real Lumi compatibility explicitly pending until Tutor Dashboard is accessible and operator authorizes sample exports.

Exit evidence: all archive safety tests pass on exact `main` SHA in CI; no untrusted package is executed during validation.

### Lane B — Immutable storage and lifecycle
**Goal:** establish source-level correctness without touching Production.

Tasks:
1. Audit storage adapter contract, content-addressed keys and SHA-256 checks.
2. Verify package/version immutability and atomic persistence behavior using pure/mocked tests.
3. Verify orphan detection, reconciliation snapshots, read-only scan behavior and recovery planner semantics.
4. Add deterministic tests for duplicate upload, conflicting version, corrupted stored asset, interrupted preparation and idempotent reconciliation.
5. Map required SQL tables, indexes, constraints and RLS policies to existing migrations; do not query or mutate Neon Production.
6. Keep any live DB/RLS/concurrency/recovery acceptance explicitly blocked until separately authorized.

Exit evidence: source contract and mocked lifecycle tests pass; migration/policy crosswalk is documented; live database claims remain clearly marked unverified.

### Lane C — Isolated content-host implementation
**Goal:** implement a deployable, portable content service in the repository without deploying it.

Tasks:
1. Inspect current repository runtime/tooling and choose a service implementation compatible with the existing Node/TypeScript workspace.
2. Add a dedicated service directory and explicit build/start/test scripts.
3. Implement read-only asset serving backed by a private Vercel Blob adapter; do not introduce direct Neon access in the content host.
4. Implement opaque grant verification with expiry, package/version/path scope and signature/key rotation contract. Keep secret material server-side only.
5. Add strict path normalization, MIME allowlist, response headers, cache policy and safe error responses.
6. Add health/readiness endpoints that reveal no secrets or package data.
7. Add unit and HTTP integration tests with fake clock, fake storage and test signing keys.
8. Add deployment configuration and environment-variable documentation, but do not link the project to Vercel or provision any service.

Exit evidence: local/test harness proves the service contract; build and tests pass in CI; no external deployment exists.

### Lane D — LMS authorization and parent-player bridge
**Goal:** let the LMS authorize delivery while keeping the content origin untrusted.

Tasks:
1. Define a typed LMS endpoint to issue a short-lived grant only after checking authenticated actor, active enrollment, published material, package/version state and requested asset scope.
2. Ensure grant responses never include LMS session tokens, cookies or broad database identifiers.
3. Define revocation/expiry behavior and replay limits.
4. Implement strict parent-player message validation: exact origin/source, schema, event allowlist, payload limits and rate limits.
5. Keep xAPI forwarding on the LMS backend; content origin must not post directly to Neon.
6. Add positive and negative tests for unauthorized actor, inactive enrollment, unpublished material, expired/replayed grant, path substitution, version substitution and malformed messages.
7. Do not enable existing preview/publication/student routes until the complete cross-origin acceptance suite passes.

Exit evidence: tests prove each allow/deny case and the existing fail-closed switch remains false until all required gates are signed off.

### Lane E — Browser security and H5P compatibility
**Goal:** verify the real browser boundary and supported content behavior.

Tasks:
1. Add browser tests with two distinct origins in a controlled local test environment.
2. Verify LMS cookies are absent from content-host requests and content host cannot access LMS storage.
3. Verify strict CORS, CSP, MIME, nosniff, cache, sandbox and postMessage rules.
4. Verify learner/account/enrollment switches cannot reuse cached grants or assets.
5. Verify revocation/expiry prevents subsequent asset access.
6. Test representative synthetic H5P content types and xAPI events.
7. Run genuine Lumi interoperability only after Tutor Dashboard is accessible and explicit operator approval is received.

Exit evidence: automated browser security suite passes; compatibility claims list exact tested content types and package versions.

### Lane F — Release and operations readiness
**Goal:** make activation deliberate and reversible.

Tasks:
1. Document exact environment variables, secret generation/rotation, build/start commands, health checks, logs and rollback.
2. Verify actual LMS hostname and registrable-domain separation.
3. Document Hostinger DNS change as a one-record operation: CNAME `h5p` to the exact provider-issued target, TTL 300; preserve all existing records. Do not guess target.
4. Document TLS verification, domain attachment and post-deployment smoke tests.
5. Add a deployment checklist that requires explicit operator confirmation for GitHub/Vercel connection, deployment, DNS mutation and H5P activation as separate decisions.
6. Prepare an operator-controlled deployment method that does not auto-deploy on every commit.
7. Complete live RLS, UAT, accessibility and recovery evidence only in approved environments.
8. Activate H5P only after all mandatory gates and final operator GO.

Exit evidence: signed release checklist with exact SHA, CI run, service URL, DNS/TLS evidence, browser security evidence and rollback proof.

## 4. Critical path to final

1. **Repository baseline:** CI green, source inventory and current fail-closed behavior confirmed.
2. **A + B:** close archive and storage source-level gaps in parallel.
3. **C:** implement the isolated content service and local contract tests.
4. **D:** implement LMS grant issuance and parent-player bridge against the agreed contract.
5. **E:** cross-origin browser security and H5P compatibility tests.
6. **F:** deployment runbook, domain/DNS/TLS preparation and controlled activation plan.
7. **Operator release checkpoint:** only then discuss connecting Vercel/GitHub, deployment, DNS change and activation. Each is a separate explicit decision.

## 5. Current evidence and status

- GitHub branch inventory: `main` only.
- Latest baseline SHA before this plan: `0a0d3c6075c60cefd110d1fecc1607460c898a30`.
- CI #1156 / run `52764569300`: SUCCESS on that exact SHA. Linux archive validation, typecheck, backend/frontend tests, mocked H5P browser playback/xAPI and production build passed; Windows clean-clone, typecheck, backend/frontend tests and production build passed.
- H5P active-content isolation remains fail-closed; preview, publication and student delivery are not enabled.
- Dedicated H5P content origin is documented as `https://h5p.lescadas.site`; no CNAME target, DNS record, TLS certificate or deployed service is verified.
- Vercel GitHub integration is intentionally disconnected by operator choice. No Vercel project or deployment was created.
- No DNS mutation, Neon Production access/mutation, migration, seed, production-backed test, backup/restore, paid activation or cloud provisioning is included in this plan.

## 6. Definition of final

H5P is FINAL only when all of the following are evidenced:
- archive safety and immutable storage lifecycle tests pass;
- content host is implemented and deployed on the separate registrable domain;
- LMS-scoped grants and strict parent-player bridge are implemented;
- CSP/CORS/cookie/cache/sandbox/MIME/postMessage isolation tests pass in a real browser;
- H5P package compatibility and xAPI behavior are verified for the explicitly supported package set;
- Tutor/Admin/Student journeys pass UAT;
- accessibility, operational monitoring, rollback and security review are complete;
- exact-SHA CI is green;
- operator separately approves Vercel/GitHub connection, deployment, DNS update and activation.

Until then: **NO-GO; H5P remains FAIL-CLOSED.**

## 7. Implementation update — 2026-12-30

This section supersedes the source-status snapshot in Section 5 where later commits provide newer evidence. Earlier baseline statements remain historical.

### Implemented in repository
- Dedicated local content-host service factory and loopback runner with injected asset reader, scoped signed-grant verification, safe error handling and security response headers.
- Student grant issuer and Tutor/Admin preview grant issuer, each with role/resource checks and short-lived package-scoped grants.
- H5P player integration that requests grants and fetches content-host assets without sending LMS credentials cross-origin.
- Exact-parent-origin non-credentialed CORS policy and local two-origin Playwright smoke coverage.
- HMAC-SHA256 grants bound to material, storage key, subject and asset prefix, with expiry and signature checks.
- Local revocation registry plus an Upstash Redis REST adapter and mocked cross-instance adapter tests.
- Operations runbook describing storage contract, revocation configuration, monitoring and rollback.
- OpenAPI inventory expanded to 67 operations, including the two H5P grant endpoints.

### Current source acceptance gaps
- The Upstash adapter is source code only; no shared Redis instance/token is provisioned and no production content-host runtime is wired to it.
- Content-host runtime still has a filesystem-backed local runner and injected read contract; the selected Vercel Blob production adapter is not implemented or provisioned.
- Local browser origins are not proof of different registrable domains, production TLS, cookie-domain separation, actual iframe sandbox/CSP enforcement or complete postMessage origin/source validation.
- Health/readiness and monitoring/rollback need operational dependency checks and an approved live drill.
- Tutor Dashboard availability and genuine Lumi package UAT remain pending. Do not request exports before Tutor Dashboard access and explicit operator approval.

### Latest CI correction checkpoint
- CI #1191 / run `52775077870` failed on SHA `0d7b867282404588b5f36c0a5ab8a98892b46b6b`: typecheck and H5P archive validation passed; backend contract tests had 6 failures (218/224 passed), so later frontend/browser/build steps were skipped.
- Root causes were an Express 5 wildcard parameter mismatch, a Redis test using an expired historical timestamp, stale OpenAPI route counts (65 vs 67), and stale protected-operation count (56 vs 58).
- Source/test remediations were committed directly to `main`. The named wildcard route, clock-relative Redis TTL test and inventory assertions are included in the remediation sequence.
- Exact-SHA CI after these corrections is still required. Do not infer success from an earlier or cancelled run.

### Release decision
The repository implementation has progressed substantially, but H5P is **not production-ready**. Keep `isH5PContentIsolationReady()` false and all preview/publication/student delivery gates fail-closed until production storage, durable revocation runtime, real two-origin security acceptance, UAT and operations evidence are complete.

No Vercel connection/deployment, DNS/TLS provisioning, Neon Production access/mutation or infrastructure activation is authorized by this implementation update.


## 8. Correction — selected Vercel Blob storage and CI #1199 (2026-12-30)

This section supersedes any earlier provider-neutral or “provider not selected” storage wording above.

### Storage decision
- Vercel Blob is the selected production object store for H5P package archives and extracted assets.
- Neon is metadata/control-plane only: material/package/version references, immutable object identifiers, SHA-256, sizes and lifecycle state. H5P package and asset bytes must not be persisted to Neon bytea for the target architecture.
- LMS backend performs authorized Blob writes. The isolated content host performs read-only Blob reads scoped by the signed H5P grant. Credentials remain server-side; no public write token, Vercel token, LMS cookie or database credential is exposed to browser/content host.
- Confirm and pin the supported Vercel Blob SDK/API and private-access semantics before coding. The current repository does not yet show an installed `@vercel/blob` dependency or a completed adapter. Do not claim Blob integration or provisioning.
- This decision does not authorize connecting GitHub to Vercel, creating/deploying a Vercel project, provisioning a Blob store, paid activation, DNS/TLS changes or enabling H5P.

### CI failure and source correction
- CI #1199 / run `52780739749` on `03adca0559ce6faeb8b1294be5e53dc937f4a5d0` failed on Linux and Windows during TypeScript parsing. Both jobs stopped at workspace typecheck; test and build steps were skipped.
- Root cause: both Express asset route regexes contained doubled backslashes in the regex literal, causing TS1127 invalid-character/parser errors.
- Both route declarations were corrected to Express 4-compatible regex literals and committed directly to `main` as `3e63983e6e8f82b53ea431b5bc1c68b250360c42`.
- The corrected SHA still requires exact-SHA CI verification.

### Current gate status
| Gate | Status |
|---|---|
| Vercel Blob selected architecture | **DECIDED** |
| Blob upload/read adapter and immutable lifecycle | **NOT IMPLEMENTED** |
| Neon metadata-only migration/reconciliation plan | **OPEN** |
| Shared revocation adapter | **SOURCE EXISTS; production runtime wiring and shared-store configuration open** |
| Real registrable-domain/TLS cookie/CSP/iframe/postMessage browser acceptance | **NOT PROVEN** |
| Monitoring/alerting and rollback drill | **RUNBOOK ONLY; no live drill** |
| Tutor Dashboard/UAT/genuine Lumi | **PENDING; do not request exports before Dashboard access and approval** |
| Production H5P activation | **NO-GO; readiness remains false** |

### Immediate implementation sequence
1. Verify CI for SHA `3e63983e6e8f82b53ea431b5bc1c68b250360c42`.
2. Implement Vercel Blob write/read adapters with pinned SDK/API, private access and deterministic mocked contract tests; replace Neon bytea target with metadata references without mutating Production.
3. Wire Upstash revocation runtime with fail-closed configuration and restart/multi-instance tests.
4. Complete browser security tests and operational health/metrics/runbook updates.
5. Keep real DNS/TLS, live monitoring/alert delivery, rollback execution, Tutor UAT and H5P activation as separately authorized release gates.


## 9. CI #1202 and latest source correction — 2026-12-30

- CI #1202 / run `52782099208` on `6798d13843761ffe9d6571308c55d398d730a92c`: Windows clean-clone/typecheck/backend/frontend/build passed; Linux static/browser failed at H5P Playwright startup. Archive validation, typecheck, backend contract tests and frontend unit tests passed on Linux; production build was skipped after browser failure.
- The browser failure was a Node module-link error originating from eager loading of the local `h5p-storage` adapter through `h5p-content-host`. The filesystem adapter import is now lazy and only loaded by the standalone local runner. Fix commit: `b04af3f77e0aab522dc5d9c39b3a125799a12265`. Exact-SHA CI must confirm the correction.
- CI #1200 and #1201 were cancelled and do not count as passes.
- Vercel Blob is the selected provider, but the repository still has no `@vercel/blob` dependency/adapter and `NeonH5PPackageStorage` still persists archive and extracted asset bytes in Neon tables. This is a real implementation gap, not merely provisioning. A safe cutover needs private Blob `put/get`, immutable object naming, integrity checks, metadata-only DB references and a migration/reconciliation plan. Do not switch production reads or delete existing data before a verified cutover.
- Upstash revocation code exists but is not injected into a production content-host runtime. Readiness, multi-instance/restart proof and failure-mode tests remain open.
- Real separate registrable-domain/TLS browser acceptance, monitoring/alert delivery, rollback drill, Tutor UAT and genuine Lumi compatibility remain open. H5P remains fail-closed and NO-GO.
- No Vercel deployment/connection, Blob store provisioning, DNS/TLS mutation, Neon Production mutation or paid activation was performed.


## 10. CI #1205 result — 2026-12-30

- Exact run: [CI #1205](https://github.com/koenbroto25/les-cadas-lms/actions/runs/52783670914), SHA `0f8012df3abe1e9b525173d679e62772e21a9bc0`.
- Windows clean-clone/typecheck/backend tests/frontend tests/production build: **PASS**.
- Linux archive validation, workspace typecheck, backend pure contract tests (224/224) and frontend unit tests (11/11): **PASS**.
- Linux Playwright H5P browser step: **FAIL before browser assertions**. Node reports `request for './index.js' is from a module not been linked`, with stack entering `backend/dist/h5p-content-host.js` while loading Express transitive dependencies (`get-intrinsic`, `side-channel`, `qs`). Linux production build was skipped.
- The lazy `h5p-storage` import correction did not fix this module-link failure. Root cause is not yet isolated; no speculative dependency pin or replacement is authorized as a verified fix.
- Next code-only action: reproduce on Node 22/Linux, isolate the import path with a minimal regression test, apply a targeted correction, and rerun CI on the exact resulting SHA.

## 11. Finalization status — hard release gates

| Workstream | Status |
|---|---|
| Grant issuance/player source and fixture contracts | Implemented; latest Linux contract tests pass |
| Content-host route/security source | Implemented; browser acceptance not passed |
| Vercel Blob adapter | Not implemented or provisioned |
| Neon metadata-only schema and byte-storage cutover | Not implemented; Production remains untouched |
| Upstash shared revocation runtime | Adapter source exists; not wired/configured |
| Real separate-domain/TLS browser acceptance | Not proven |
| Monitoring and rollback | Runbook only; no live alert or rollback drill |
| Tutor Dashboard/UAT and genuine Lumi compatibility | Pending; do not ask for package export before dashboard access |
| Release activation | NO-GO; all H5P delivery remains fail-closed |

The code-only session cannot complete external provisioning, live domain/TLS acceptance, live alerting/rollback, or Tutor UAT without the required access and explicit approval. Do not mark those gates complete or weaken the fail-closed state.


## 12. Operator decision update — deploy first, then Tutor/Student UAT (2026-12-30)

The Owner explicitly clarified that Tutor/Student UAT must **not** block the initial deployment. The intended live validation sequence is:
1. Complete the pre-deployment technical gates and final audit.
2. Obtain explicit Owner approval before deployment; this update does not itself authorize deployment or reconnect automatic Vercel deployments.
3. After deployment, the Owner creates the first Admin account.
4. Admin registers teachers, students and other users.
5. Owner/Admin conduct manual Tutor/Student UAT on the deployed application, validating functionality, role permissions, real workflows and UX.
6. Track findings as post-deployment acceptance issues and fix/retest them according to severity.

This supersedes any earlier wording in this plan that treats Tutor Dashboard access, Tutor/Student UAT or real-user onboarding as a prerequisite to deployment. **UAT is post-deployment acceptance, not a pre-deployment blocker.**

This does not waive technical security requirements for H5P active content. H5P uploaded-package playback/publication must remain fail-closed until the isolated content origin, private Blob access, scoped grants, shared revocation, browser security and operational readiness are implemented and proven. Genuine Lumi package interoperability can be validated after the deployed Tutor workflow is available and the Owner approves providing sample packages.

Latest CI evidence: run #1207 (`52784523643`) on SHA `115224664d8d7297a527ce847fa172f8ec751851`: Windows clean-clone checks/build pass; Linux fixture/typecheck/backend (224/224)/frontend (11/11) pass; Linux Playwright fails before assertions because `frontend/tests/h5p-two-origin.spec.ts` imports `backend/dist/h5p-content-host.js`, whose top-level Express import triggers the Node module-link error in the Express transitive dependency chain. Root cause is not yet proven. Preserve the two-origin test and isolate the loader failure before changing dependencies.


## 13. Progress update — exact-SHA CI #1224 (2026-12-31)

Latest source SHA `407b289d1dc4ae70aff669f39760b1de1b7ce9ec` passed GitHub Actions CI #1224 / run `52790284873` on Linux and Windows. The Linux Playwright browser suite passed 74 tests; archive fixture validation, typecheck, backend contract tests, frontend unit tests and production build also passed. Windows clean-clone typecheck, backend/frontend tests and production build passed.

The browser-contract corrections now verify that a denied Student grant and Tutor preview grant do not trigger subsequent asset requests. The two-origin test supplies an explicit revocation callback. The content host fails closed if no revocation adapter is configured; readiness remains 503 unless a revocation adapter and explicit dependency probe are both present.

**Still open:** the selected private Vercel Blob adapter and immutable lifecycle are not implemented/provisioned; Neon metadata-only cutover migration is not applied; Upstash is not wired into a production runtime; no production content-host origin/domain/TLS is configured; live RLS, monitoring, backup/restore and rollback are not verified. The Vercel check remains failed for `build-rate-limit`, and the connected Vercel account context has no linked Les Cadas LMS project.

No deployment, paid service provisioning, DNS/TLS change or Neon Production mutation was performed. Keep H5P delivery fail-closed. Tutor/Student UAT remains post-deployment, after Owner creates Admin and Admin registers users.
