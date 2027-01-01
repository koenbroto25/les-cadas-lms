# H5P Content Host — Storage and Operations Contract

Status: implementation contract / pre-deployment runbook. This document does not authorize infrastructure provisioning or production activation. Source code includes an isolated runtime with read-only revocation access and single-object private Blob GET capabilities; provider-side least-privilege configuration and live acceptance remain separate evidence gates.

## Security boundary

- The content host is a separate, cookie-isolated origin. It must never receive LMS session cookies, the LMS database URL, or a database-owner credential.
- Asset requests carry a short-lived HMAC grant (maximum 300 seconds). The host validates signature, expiry, material/storage binding and asset path before reading bytes.
- CORS must allow only the exact LMS parent origin. Credentialed CORS is prohibited. OPTIONS preflight is limited to the scoped asset route, the exact parent origin, GET and the allowlisted request headers.
- The LMS remains the authority for user, enrollment, class, publication and package authorization.
- The content host remains fail-closed if grant verification, revocation lookup or asset retrieval fails.

## Durable revocation adapter

The code includes `UpstashH5PGrantRevocations` for LMS-side writes and `UpstashH5PGrantRevocationReader` for content-host read-only checks, using a shared Redis REST adapter. All content-host instances must use the same HTTPS Redis REST database and token. Revocation keys expire no later than the grant expiry.

Required environment (content-host process only):
- `H5P_REVOCATION_REST_URL`: HTTPS Upstash Redis REST endpoint.
- `H5P_REVOCATION_REST_TOKEN`: restricted token for the revocation database.

The host factory exposes async `isGrantRevoked`; wire it to `store.isRevoked(jti)`. On lookup error, request returns 503 and no asset bytes are served. Revocation write must be awaited and confirmed before a caller reports success. Never silently fall back to process-local memory in production.

Important: adapter implementation and mocked multi-instance contract tests are source-level evidence only. A real shared Redis database, restricted token, restart test and multi-instance test have not been provisioned or executed. The application does not yet expose an end-user/admin revoke operation; the adapter is a server-side primitive.

## Storage adapter contract

The isolated content-host runtime uses a narrower design: it has no Blob SDK, Blob token, database URL, or Blob write/list/delete capability. It calls the LMS signer with the verified grant; the signer validates shared revocation and the immutable manifest, then returns a one-object private Blob GET URL capped at 30 seconds. The host validates the signed URL origin/path and verifies downloaded byte count and SHA-256 before serving. The content-host factory still accepts an injected `readAsset(storageKey, assetPath)` reader and an explicit `isReady()` dependency probe. A production reader must:
1. Read immutable, content-addressed package assets from shared storage.
2. Be read-only and restricted to the exact storage key/path authorized by the verified grant.
3. Use a dedicated service identity with minimum read permissions; never use the LMS session cookie or a database-owner credential.
4. Verify stored asset hashes before serving bytes.
5. Enforce bounded timeouts, response sizes and safe MIME types.
6. Return null for missing assets and throw on unavailable/integrity failures; the host returns safe 404/503 responses.

The existing Neon adapter is not directly suitable for the content-host because it uses LMS request-scoped RLS context. Do not pass the database URL to the content-host. A dedicated least-privilege read gateway or object-storage adapter, with a concrete approved provider/identity and tested contract, is still required. No production storage adapter is claimed.

## Monitoring and alerts

Monitor these endpoints and signals once a host is deployed:
- `GET /health`: process liveness only; expected HTTP 200.
- `GET /ready`: returns HTTP 200 only when the host is configured with an explicit `isReady()` callback that verifies required storage and shared revocation dependencies. Missing, false or throwing probes return HTTP 503. The current local runner does not wire a production dependency probe, so it remains not-ready; do not infer production readiness from liveness.
- HTTP 403 rate: expired/invalid grants or abuse; investigate spikes without logging full grant tokens.
- HTTP 404 rate: stale/missing assets or package mismatch.
- HTTP 503 rate: revocation/storage dependency outage; alert immediately.
- Latency and error rate for revocation lookup and asset reads.
- Never log grant tokens, cookies, Authorization headers, asset bytes, or student PII.

## Rollback procedure (manual, gated)

1. Stop new H5P publication and keep LMS isolation readiness false.
2. Remove/disable content-host traffic at the hosting/router layer using the approved operator process.
3. Confirm LMS preview/student routes return the fail-closed 503 response.
4. Revert the content-host application to the last verified artifact; do not roll back package data or mutate Neon Production as part of an application rollback.
5. Re-run health, authorization-denial, CORS and asset-integrity smoke tests.
6. Record incident time, affected build SHA, evidence and operator approval.

No live monitoring, alert destination, deployment artifact, traffic switch, or rollback drill exists yet. This is a runbook only.

## Release gates still required

- Select/provision shared Redis and configure restricted credentials.
- Integrate and test a real shared storage reader.
- Upgrade readiness to test required dependencies and fail closed.
- Test real two-registrable-origin deployment, TLS, cookies, CSP, iframe sandbox and xAPI/postMessage.
- Execute multi-instance revocation and restart tests.
- Complete Tutor/Student UAT after the Tutor Dashboard is available.
- Obtain explicit approval for DNS, hosting and deployment.

## 2026-12-31 — Revocation and readiness hardening

- The content-host refuses asset delivery with HTTP 503 if neither a synchronous local revocation callback nor an asynchronous shared revocation callback is configured.
- A configured asynchronous revocation lookup that reports revoked denies the grant; lookup failures fail closed with HTTP 503.
- `GET /ready` returns HTTP 200 only when a revocation callback is configured and the explicit `isReady()` dependency probe resolves true. Missing, false or throwing probes return HTTP 503.
- The local-only runner does not wire a production dependency probe; it must not be treated as production-ready.
- OPTIONS preflight is limited to the asset route, exact configured parent origin, GET and allowlisted request headers.
- CI #1224 (SHA `407b289d1dc4ae70aff669f39760b1de1b7ce9ec`) passed Linux and Windows, including 74 Playwright browser tests. This is repository evidence only, not production-origin acceptance.


## Runtime status reconciliation — 2027-01-01

This dated section supersedes earlier provisioning/status statements above where they conflict with the deployed runtime and later roadmap evidence. The historical runbook notes are retained for traceability.

- The production content host is deployed at `https://h5p.lescadas.site`; latest verified deployment `dpl_4sZXkv9Qx9AWMFvGayNqnNCXppjw`, source SHA `dd719c6808c48c151dd52216ff936249f65de3ae`, state READY.
- Live GET health and readiness checks returned HTTP 200. Negative-path tests returned 403 for fake grants on nested HTML/CSS asset paths and 400 for literal/encoded traversal.
- **Grant cryptography correction:** current `backend/src/h5p-grants.ts` uses Ed25519 public/private key signatures, not HMAC. Any older HMAC wording in this runbook is obsolete and must not be used for key generation or operational configuration.
- Content-host source verifies signed grant scope and checks shared revocation; the host fetches a short-lived private Blob URL from the LMS signer and verifies downloaded byte count and SHA-256. These source-level checks have not yet been proven through a valid live grant and real private Blob request.
- The configured `/ready` response is HTTP 200, but this alone does not establish positive-path asset delivery, revocation acceptance, CORS preflight or browser isolation.
- CORS OPTIONS preflight, valid grant/private Blob delivery, byte/hash integrity in production, real revocation denial, and deployed two-origin browser cookie isolation remain **NOT VERIFIED**.
- `backend/src/h5p-isolation.ts` remains fail-closed. Do not enable Tutor/Student grant issuance, preview or publication until the required security acceptance is complete.
- The H5P Content Host deployment is not the LMS deployment. The observed LMS Production SHA remains `b955b9beda8c6a75b21485eb7c1c9cbbf5a86f17`, behind current `main`. A manual LMS Production deployment requires explicit operator approval.
