# H5P private Blob cutover and operations runbook

Status: source implementation and schema contract; migration 016 is applied and postflight-verified on the explicitly approved non-production Neon rehearsal branch only. This is not evidence of private Blob provisioning, completed rollback rehearsal, or production acceptance.

## Safety invariants

- Keep H5P isolation readiness false until private storage, shared revocation, separate-origin browser security, and operations checks are all proven.
- Never delete or rewrite `h5p_package_blobs` or `h5p_package_assets` during cutover. Legacy BYTEA remains the rollback source until an explicit retention decision after verified acceptance.
- Object keys are content-addressed and immutable: `h5p/<material-uuid>/<package-sha256>/package.h5p` and `h5p/<material-uuid>/<package-sha256>/assets/<normalized-path>`.
- Private Blob access only. No public token, signed URL, Blob credential, LMS cookie, or database credential reaches the browser.
- Every archive and asset is SHA-256 verified after write and after read. A mismatch is a hard failure, not a warning.
- Object deletion is prohibited in request rollback paths unless the current transaction proves it created that exact object and no committed metadata references it.

## Staged upload lifecycle

1. Validate and extract the H5P archive in bounded temporary storage; reject symlinks, traversal, unsupported archive structures, and size-limit violations.
2. Calculate the package SHA-256 and each extracted asset SHA-256.
3. Write private Blob objects under deterministic immutable keys with overwrite disabled. Record exactly which keys this attempt created.
4. Read back each object and verify byte length and SHA-256 before publishing metadata.
5. In one Neon transaction, write package/version metadata with `storage_backend='vercel_blob'`, `storage_state='ready'`, immutable prefix, and a complete JSON manifest (object key, length, hash, content type).
6. If metadata commit fails, do not blindly delete objects: mark/retain them for reconciliation. A reconciler may delete only objects older than the safety window that have no committed metadata reference and are confirmed not shared by another package/version.
7. If an identical content-addressed object already exists, verify it and treat it as reused; never overwrite it.

## Metadata migration 016

- Additive only. Existing rows default to `neon_bytea`.
- Drop only the old foreign keys that required a BYTEA blob row for every package/version storage key.
- Keep all BYTEA tables and data. No automatic backfill to Blob and no automatic deletion.
- New Blob metadata must satisfy backend/state/manifest constraints.
- `h5p_blob_reconciliation_metadata` is a read-only inventory; compare it to private Blob listings with a separately authorized operator job.

## Cutover sequence

1. Take and verify a Neon backup/restore point; record migration head and row counts for package, version, blob, and asset tables.
2. Provision a private Blob store and least-privilege server credentials in an approved environment. Do not use public access.
3. Deploy the Blob adapter in shadow/read-verify mode; do not switch reads yet.
4. Copy legacy packages to deterministic Blob keys, verify every hash and byte length, and write manifests as staged metadata.
5. Verify complete package + asset manifests, no missing objects, and no unexpected extras. Record reconciliation output.
6. Flip one package/version at a time to Blob reads only after the object set is verified; retain BYTEA copies.
7. Observe error rate, integrity failures, read latency, grant denials, and revocation outcomes.
8. Only after an approved retention window and restore drill may an independent decision consider BYTEA retirement. Migration 016 does not perform it.

## Upstash revocation

- LMS issuer and isolated content-host must use the same Upstash REST endpoint and credential scope.
- Revocation key: `h5p:revoked:<jti>`; TTL must not exceed the grant expiry.
- On content-host asset request: verify the Ed25519 signature, audience, material/storage scope, asset path and expiry using the public key; then query shared revocation. Timeout, HTTP error, malformed response, or missing configuration means deny (503/403), never treat as not revoked.
- Revoke writes must be confirmed before returning success. Use bounded request timeout and alert on any dependency failure.
- Local in-memory revocation is for tests/local development only, never production.

## Content-host deployment boundary

- Dedicated host must be a different registrable domain from the LMS, not merely a subdomain.
- Host serves only content-host routes and must not mount LMS auth/session/API middleware or connect to Neon.
- It must receive only private Blob read capability and Upstash revocation capability. The current shared SDK factory exposes put/list/delete as well as get and therefore does NOT establish a read-only boundary; the current runtime must not be deployed until a constrained read-only delivery credential/proxy is implemented and verified.
- Enforce exact configured parent origin, non-credentialed CORS, restrictive CSP, nosniff, private/no-store cache, path normalization, bounded request sizes, and strict grant scope.
- Verify TLS, Host header, CORS preflight, iframe sandbox, cookie absence, postMessage source/origin/schema, expiry and cross-instance revocation in a real browser on two distinct registrable domains.

## Observability and alerts

Emit structured events without tokens or secrets:
- `h5p_blob_put_total`, `h5p_blob_get_total`, `h5p_blob_integrity_failure_total`
- `h5p_blob_orphan_candidate_total`, `h5p_blob_reconciliation_age_seconds`
- `h5p_grant_issue_total`, `h5p_grant_denied_total`, `h5p_grant_revocation_lookup_failure_total`
- `h5p_content_host_ready`, `h5p_content_host_dependency_failure_total`
Alert on any integrity failure, sustained readiness failure, revocation dependency failure, or orphan backlog beyond the agreed threshold. Never log grant tokens, authorization headers, or full private object URLs.

## Backup, restore and rollback

- Back up Neon metadata and legacy BYTEA data together. Record row counts, migration version, and sampled/full SHA-256 verification evidence.
- Blob is a separate backup domain: retain object inventory and manifest export; verify object retention/versioning capabilities and perform an actual restore to a separate test store.
- Restore order: restore Neon metadata snapshot and corresponding Blob inventory from the same recovery point; run manifest/hash reconciliation; keep H5P disabled until complete.
- Rollback: set H5P readiness false, route reads to verified legacy BYTEA rows, preserve Blob objects for investigation, and restore metadata snapshot if needed. Never delete Blob objects as an immediate rollback action.
- A rollback drill must prove one package can be restored and played through the legacy path before H5P activation.

## Implementation status (2026-12-31)

- `VercelBlobH5PPackageStorage` is integrated behind the explicit `H5P_STORAGE_BACKEND=vercel_blob` opt-in. It validates/extracts the archive, stages immutable private objects, reads assets through the manifest, and reports only newly-created paths for compensating cleanup.
- `learning.ts` persists Blob backend/prefix/manifest/state metadata for package and version rows in the same SQL transaction. The default `neon_bytea` path retains the pre-migration SQL shape, so existing BYTEA upload does not require migration 016.
- LMS endpoint `POST /h5p-grants/revoke` verifies the signed grant and expiry, requires the authenticated actor to match `subjectId`, and writes the JTI to the shared Upstash revocation store. A failed revocation dependency returns 503.
- Adapter and upload-route source changes are committed. A synthetic Neon transaction rollback rehearsal has now passed on the approved rehearsal branch: failed Blob metadata cutover rolled back and retained BYTEA archive/asset data. Exact-SHA CI is still pending/failing on stale contract assertions; this is not evidence of real Blob integration or production acceptance.
- Migration 016 is applied and postflight-verified on the approved Neon branch h5p-rollback-rehearsal only; it is not applied to Production main. No private Blob store or Upstash resource is provisioned by this work.
- The isolated content-host currently uses the shared Blob SDK factory, which exposes write/delete operations. A genuine read-only boundary is unresolved; do not deploy that runtime.
- Real distinct-registrable-domain/TLS/browser security checks, Neon transaction rollback against an approved disposable DB, Blob restore drill, and full cutover rehearsal remain pending.

## Current release gate

**NO-GO.** Do not deploy, provision or mutate Production, change DNS/TLS, apply migration 016 to Production, or enable H5P without separate Owner approval. Migration 016 is already applied only to the explicitly approved h5p-rollback-rehearsal branch. Continue the transaction/rollback contract suite there using synthetic data; private Blob integration remains blocked until a test store and credentials are separately approved/provisioned.


## Rehearsal execution checkpoint (2026-12-31)

### Approved non-production environment
- Neon project: LES-CADAS-LMS (orange-sea-38609437).
- Branch: h5p-rollback-rehearsal (br-patient-cell-bipenoyq), parent Production main (br-dawn-bird-bi6yp89z).
- Read-write compute: h5p-rollback-rehearsal-rw (ep-soft-dawn-birzxy0y), active, min/max 0.25 CU. Neon rejected a 60-second suspend override under the account policy; Owner approved use of the project-default setting. Returned suspend_timeout_seconds is 0; this value is recorded without inferring a specific idle-suspend behavior.
- GitHub remains main only. Production Neon main is unchanged.

### Migration 016 execution and postflight
- Migration source: database/migrations/016_h5p_metadata_blob_cutover.sql (blob SHA 6c38963a57617b5997667912b6781b8dba47b555).
- Applied to rehearsal database les_cadas_lms in one SQL transaction. The initial combined multi-command prepared statement was rejected and made no changes; the migration was then executed as separate statements within one transaction.
- Verified migration ledger row 016_h5p_metadata_blob_cutover.
- Verified storage_backend, storage_object_prefix, storage_manifest and storage_state columns on both package metadata tables.
- Verified backend/state/manifest constraints, both backend/state indexes and read-only reconciliation view.
- Verified the two legacy BYTEA foreign keys were removed as specified, while h5p_package_blobs and h5p_package_assets tables remain.
- Postflight row counts at execution time: h5p_packages=0, h5p_package_versions=0, h5p_package_blobs=0, h5p_package_assets=0. No package data was migrated or deleted.

### Rehearsal status and next steps
- Migration application: PASS on rehearsal branch only.
- Private Blob store and credentials: NOT PROVISIONED.
- Synthetic package/version/asset fixture: CREATED, BYTEA baseline read verified, then all synthetic rows cleaned; final counts zero.
- SQL metadata failure injection and transaction rollback: PASS; failed constraint aborted the transaction and package/version metadata remained on BYTEA.
- Legacy BYTEA archive/asset read after rollback: PASS; browser playback remains NOT PROVEN.
- Shared Upstash revocation runtime: NOT PROVISIONED / NOT TESTED.
- Real separate-registrable-domain/TLS/browser acceptance: NOT PROVEN.
- Production migration, Vercel deployment, DNS/TLS changes and H5P activation: NOT AUTHORIZED / NOT PERFORMED.

Completed on this branch: synthetic BYTEA baseline, metadata transaction failure injection, rollback verification, legacy archive/asset readback, and fixture cleanup. Next, rerun exact-SHA Linux/Windows CI for the current main commit. Mocked Blob contract tests cover immutable retry and cleanup boundaries; real private Blob staging/read/cleanup remains blocked until a test store and credentials are separately approved/provisioned. Do not delete Blob objects during rollback. Do not treat migration success or SQL-only rehearsal as cutover or release acceptance.


## Content-host Blob credential separation checkpoint (2026-12-31)

- CI #1266 passed on exact SHA `61b41c1a4ebd44244666fbed349584341f6f5549` across Linux and Windows, including mocked H5P browser playback and xAPI forwarding.
- Audit found the isolated content-host imported the full Blob SDK store adapter and loaded project Blob credentials despite needing only asset reads.
- Added LMS endpoint `POST /api/h5p/blob-read-url` before the session-authenticated learning routes. It accepts a short-lived H5P bearer grant, verifies signature/expiry/path and shared revocation, checks the immutable manifest, then signs one exact pathname for GET only with a maximum 30-second expiry.
- The content-host runtime now has no Blob SDK import, Blob token, OIDC token or store ID. It fetches the signed URL over HTTPS, rejects redirects and unexpected host/path, and verifies SHA-256 and byte length.
- Deterministic tests and OpenAPI/route security contracts were updated. Fresh exact-SHA CI is required for this new source batch.
- The content-host now reads revocation through `UPSTASH_REDIS_REST_READ_ONLY_TOKEN` and a reader adapter that has no SET/revoke method. Configure the separate Upstash Read Only Token in the approved content-host environment; live token/ACL verification remains pending.
- No real private Blob store, Upstash resource, Vercel project, DNS/TLS or Production Neon change was made. Real signed URL round-trip, separate-origin browser security, backup/restore and production configuration remain open.
- Production release remains NO-GO.


## H5P grant-signing and revocation least-privilege checkpoint (2026-12-31)

- Threat review found the initial HMAC approach shared the signing secret with the content-host. A compromised content-host could mint grants; the design was not safe despite the separate Blob signer.
- H5P grants now use Ed25519. The LMS API requires `H5P_GRANT_PRIVATE_KEY` (PKCS#8 PEM) to issue grants. LMS verification/signer and content-host use only `H5P_GRANT_PUBLIC_KEY` (SPKI PEM). Never copy the private key into the content-host environment.
- Upstash access is split: LMS API uses standard `UPSTASH_REDIS_REST_TOKEN` for SET/revocation; content-host uses `UPSTASH_REDIS_REST_READ_ONLY_TOKEN` and the `UpstashH5PGrantRevocationReader` class, which exposes only GET/check.
- The content-host process therefore has no Blob credential, no Ed25519 private signing key, and no Upstash standard write token. Its only storage capability is a short-lived single-object private Blob GET URL obtained from the LMS signer.
- Tests use ephemeral Ed25519 keypairs; no production key material is generated or stored. Live secret placement and real Upstash read-only token behavior remain unverified until an approved runtime environment is provisioned.
- New source/test commit is pending exact-SHA Linux/Windows CI. Do not treat CI PASS as proof of live Blob/Upstash or cross-origin browser acceptance.


## Two-origin Playwright Ed25519 fixture correction (2026-12-31)

- CI #1274 failed only in the Linux H5P two-origin Playwright test because its test fixture still configured the retired HMAC `secret` option after the production source switched to Ed25519.
- The fixture now creates an ephemeral Ed25519 keypair, passes only the public key to the content-host and uses the private key only to issue the synthetic grant.
- The current source comment for grant revocation now refers to Ed25519, not HMAC.
- CI #1275 must pass on its exact SHA across Linux and Windows before the new source/test state is considered repository-CI accepted.
- No production keys, Blob store, Upstash store, deployment, DNS/TLS or Production Neon state was created or changed.


## Final technical audit checkpoint (2026-12-31)

- Latest exact-SHA repository CI #1275 PASS: `093ca24f4893795a771cce44a5e341746d04b98d` (Linux and Windows; H5P two-origin browser fixture, mocked playback/xAPI, typecheck, contract tests and production builds).
- Authorization/source audit: teacher assignment/Admin draft scope and student active-enrollment/published scope are checked before grant issue; Ed25519 private key is LMS-only; content-host receives public key only; revocation writer token is LMS-only; content-host expects Upstash Read-Only Token; content-host has no Blob SDK/token and only consumes exact-path GET-only signed URLs; integrity is checked.
- Release is still **NO-GO** because private Blob and Upstash resources/credentials are not provisioned, read-only token ACL is not live-tested, production secret placement is not configured, distinct registrable domain/TLS/CSP/CORS/postMessage acceptance is not proven, Production RLS checks were not rerun, Production migration 016 is not applied, and Blob backup/restore is not executed.
- The local two-origin browser test uses local origins and does not replace real production-domain/TLS testing.
- Keep H5P fail-closed. Do not deploy, provision services, mutate Production Neon, apply migration 016 to Production or change DNS/TLS without separate Owner authorization.
- Tutor/Student manual UAT remains after deployment. Genuine Lumi exports remain deferred until Tutor Dashboard is accessible and Owner approves.


## Post-audit CI and release gate checkpoint (2026-12-31)

- Latest documentation commit on GitHub `main`: `db83cb5fba6e7a9cf1572604ac39b129cd3a197b`.
- CI #1276 passed on that exact SHA across Linux and Windows: https://github.com/koenbroto25/les-cadas-lms/actions/runs/52874479304
- Linux PASS includes Chromium, H5P archive/fixture validation, typecheck, backend/frontend tests, mocked H5P browser playback/xAPI forwarding and production build. Windows clean-clone install, typecheck, tests and production build also PASS.
- GitHub branch audit returned only `main`.
- Source-level Ed25519, exact-object GET signing, asset integrity and read-only revocation adapter boundaries are covered by the source CI run #1275. CI does not prove live external configuration.
- Still blocked: approved private Blob and Upstash resources/credentials; real read-only token ACL; production secret placement; distinct registrable content-host domain/TLS; live CORS/CSP/iframe/postMessage acceptance; Production RLS negative tests; Production migration 016; real Blob backup/restore.
- No production deployment, production DB mutation, service provisioning, DNS/TLS change or secret creation occurred.
- Keep `isH5PContentIsolationReady()` fail-closed. Do not deploy or activate H5P until every external gate has live evidence and the Owner separately authorizes deployment.
- Tutor/Student manual UAT is post-deployment acceptance. Genuine Lumi exports remain deferred until Tutor Dashboard access and Owner approval.
