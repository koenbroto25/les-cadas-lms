# H5P private Blob cutover and operations runbook

Status: implementation plan and schema contract. This is not evidence of provisioning, migration execution, or production acceptance.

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
- On content-host asset request: verify HMAC, audience, material/storage scope, asset path and expiry; then query shared revocation. Timeout, HTTP error, malformed response, or missing configuration means deny (503/403), never treat as not revoked.
- Revoke writes must be confirmed before returning success. Use bounded request timeout and alert on any dependency failure.
- Local in-memory revocation is for tests/local development only, never production.

## Content-host deployment boundary

- Dedicated host must be a different registrable domain from the LMS, not merely a subdomain.
- Host serves only content-host routes and must not mount LMS auth/session/API middleware or connect to Neon.
- It receives private Blob read capability and Upstash revocation capability only. No Blob write permission.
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

## Current release gate

No Blob adapter, private store, production Upstash runtime, separate-domain deployment, live TLS/browser acceptance, backup/restore drill, or rollback drill is claimed by this document. Do not deploy, provision, mutate Production, change DNS/TLS, or enable H5P without separate Owner approval.
