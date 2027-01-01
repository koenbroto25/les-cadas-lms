# H5P Active Content Isolation — Security Architecture and Acceptance

Updated: 2026-12-30
Status: ARCHITECTURE DECIDED — implementation and delivery remain fail-closed.

## Decision and origins
- Permanent H5P active-content origin: `https://h5p.lescadas.site`.
- The LMS domain family in the current roadmap is `lescadas.net` / `app.lescadas.net`. The selected `.site` registrable domain is separate from `.net` and is therefore the intended site-isolation boundary.
- Before activation, verify the actual deployed LMS origin. If it is not under `lescadas.net`, do not assume `h5p.lescadas.site` is cross-site; reassess the registrable-domain boundary.
- `lescadas.site` is managed in Hostinger. Operator screenshots show nameservers `lunar.dns-parking.com` and `solar.dns-parking.com`; existing DNS records include the current `www` CNAME, apex A, mail MX and verification/SPF/DMARC TXT records. Preserve all existing records.
- The Hostinger form was prepared for CNAME name `h5p`, TTL `300`. No target is currently known and no record has been saved. Never enter a placeholder or guessed target.
- A separate deployable H5P content service must be provisioned and provide its verified CNAME target before DNS can be saved. Vercel is a candidate only; connected-account access to the domain/project has not yet been verified.

## Threat model
A .h5p package is untrusted active HTML/JavaScript. It must never execute in the same origin/site context as the authenticated LMS application. An iframe alone, a path prefix, a CSP header on the LMS, or an environment flag does not create an adequate cookie boundary.

## Required architecture
1. Host learner-facing package HTML and assets on `https://h5p.lescadas.site`, a separate registrable domain/site from the LMS at `lescadas.net`. A subdomain under the LMS registrable domain is not sufficient.
2. The content host must not set, receive, proxy or share LMS session cookies. LMS cookies remain host-only, Secure, HttpOnly and SameSite=Lax/Strict as appropriate.
3. LMS API authorization remains server-side. Content-origin requests do not receive LMS cookies or bearer/session tokens. Do not enable credentialed CORS for the content origin.
4. Parent player integration uses a narrowly typed postMessage contract. The LMS validates exact event.origin, exact event.source === iframe.contentWindow, schema, size and allowed event types. No wildcard target origin.
5. Content delivery is read-only and short-lived/opaque. Every request is checked for published material, active enrollment and current actor on the LMS side before a short-lived asset grant is issued; content origin cannot query Neon.
6. Apply restrictive content-host CSP and response headers: Content-Security-Policy, X-Content-Type-Options: nosniff, no permissive CORS, no shared service worker scope, and no cache of learner-specific authorization responses.
7. Sandbox the frame with only capabilities demonstrated to be required by supported H5P libraries. Do not add top-navigation, popups, downloads, forms or same-origin permissions by default; each exception requires a documented compatibility test and threat review.
8. The content host must be a separate deployable service/origin with independent DNS, TLS, storage policy and logs. Do not use the LMS Node process to serve untrusted HTML from its authenticated origin.

## Current implementation
- `backend/src/h5p-isolation.ts` returns false unconditionally.
- Tutor preview and Student asset routes return a fail-closed response while isolation is not ready.
- H5P publication is rejected while isolation is not ready.
- This is intentional. Do not switch readiness to true by setting an environment variable or by adding an iframe sandbox attribute.
- Existing package validation, immutable storage adapter and synthetic archive tests do not prove isolated-origin delivery.
- No H5P content host, DNS record, TLS certificate or deployment has been provisioned.

## Hostinger DNS runbook
1. Keep the current Hostinger nameservers unchanged.
2. Keep all existing `www`, apex, MX and TXT records unchanged.
3. Once the H5P hosting provider issues a verified custom-domain target, add one CNAME record:
   - Type: `CNAME`
   - Name: `h5p`
   - Target: exact provider-issued target (not yet available)
   - TTL: `300` or Hostinger default
4. Verify `h5p.lescadas.site` resolves to the assigned H5P service and HTTPS/TLS is valid.
5. Do not point the record at the LMS project or a guessed generic Vercel CNAME.

## Acceptance checklist
- [ ] Verify actual LMS deployed hostname is under the distinct `lescadas.net` registrable domain.
- [ ] Operator-approved H5P hosting project/service is identified and provisioned.
- [ ] Hostinger CNAME target is supplied by hosting provider, added, and DNS resolution verified.
- [ ] TLS is active and content host sends no LMS cookies.
- [ ] LMS signed, short-lived, single-purpose asset grants are implemented; no session token is sent to content origin.
- [ ] Content host validates grants and serves only package-scoped assets.
- [ ] Exact-origin/source postMessage bridge and strict schemas pass negative tests.
- [ ] CSP, frame sandbox, CORS, MIME sniffing, cache and service-worker boundaries are reviewed.
- [ ] Browser tests prove content JavaScript cannot read LMS origin storage/cookies or call authenticated APIs with ambient credentials.
- [ ] Cross-role and revoked-enrollment tests deny content fetch.
- [ ] Supported H5P library compatibility and teardown tests pass.
- [ ] Security review and operator UAT pass before enabling publication/delivery.

Release rule: until every item is evidenced, H5P delivery and publication stay disabled. Genuine Lumi interoperability remains a later operator acceptance gate after Tutor UX is accessible.


## Runtime reconciliation — 2027-01-01

This section supersedes the historical "Current implementation" and provisioning statements above where they conflict with the later deployment evidence. The earlier sections remain as the threat model and design requirements.

### Verified deployment state
- The separate H5P content-host Vercel project is deployed to Production at `https://h5p.lescadas.site`.
- Latest verified deployment: `dpl_4sZXkv9Qx9AWMFvGayNqnNCXppjw`, READY, source SHA `dd719c6808c48c151dd52216ff936249f65de3ae`.
- Live GET checks return HTTP 200 for `/api/h5p/health` and `/api/h5p/ready`.
- Live responses include `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Cross-Origin-Resource-Policy: cross-origin`, no-store caching, and CSP with `frame-ancestors https://les-cadas-lms-apphubsite.vercel.app`.
- Prior live negative-path checks returned 403 for fake grants on nested HTML/CSS asset paths and 400 for literal and encoded traversal paths.

### Acceptance still open
- The 200 `/ready` response proves the content-host's configured dependency probe passed; it does **not** prove end-to-end H5P authorization, successful private Blob delivery, browser isolation, or complete product readiness.
- CORS preflight with a real OPTIONS request and the exact Origin / Access-Control-Request-* headers is not yet verified.
- A valid signed grant, successful private Blob asset delivery, byte/hash integrity and revocation denial have not been proven with a real positive-path request.
- Two-origin browser acceptance (iframe sandbox, exact-origin/source postMessage, cookie non-disclosure and authenticated API isolation) remains open.
- `backend/src/h5p-isolation.ts` still returns false unconditionally. This is intentional; real Tutor/Student grant issuance, preview and publication must remain fail-closed.
- LMS Production is currently deployed from SHA `b955b9beda8c6a75b21485eb7c1c9cbbf5a86f17`, while GitHub `main` is at `3d7c668fcaced2129a963514fed358a5b6fd3a9d` (17 commits ahead). Do not infer that current LMS source is live. Any LMS Production deployment remains a separate explicit approval gate.
- Genuine Lumi interoperability remains pending until the Tutor dashboard and upload/preview workflow are accessible; do not request exports before then.

**Disposition:** separate H5P host deployment and limited health/readiness/negative-path checks are verified. Full active-content isolation and H5P playback acceptance remain **NOT READY / FAIL-CLOSED**.
