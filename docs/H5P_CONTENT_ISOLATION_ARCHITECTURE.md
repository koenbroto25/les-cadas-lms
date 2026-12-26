# H5P Active Content Isolation — Security Architecture and Acceptance

Updated: 2026-12-27
Status: P0 BLOCKER — delivery remains fail-closed.

## Threat model
A .h5p package is untrusted active HTML/JavaScript. It must never execute in the same origin/site context as the authenticated LMS application. An iframe alone, a path prefix, a CSP header on the LMS, or an environment flag does not create an adequate cookie boundary.

## Required architecture
1. Host learner-facing package HTML and assets on a separate registrable domain (different site / eTLD+1) from lescadas.net. A subdomain such as content.lescadas.net is not sufficient for the site-isolation requirement.
2. The content host must not set, receive, proxy or share LMS session cookies. LMS cookies remain host-only, Secure, HttpOnly and SameSite=Lax/Strict as appropriate.
3. LMS API authorization remains server-side. Content-origin requests do not receive LMS cookies or bearer/session tokens. Do not enable credentialed CORS for the content origin.
4. Parent player integration uses a narrowly typed postMessage contract. The LMS validates exact event.origin, exact event.source === iframe.contentWindow, schema, size and allowed event types. No wildcard target origin.
5. Content delivery is read-only and short-lived/opaque. Every request is checked for published material, active enrollment and current actor on the LMS side before a short-lived asset grant is issued; content origin cannot query Neon.
6. Apply restrictive content-host CSP and response headers: Content-Security-Policy, X-Content-Type-Options: nosniff, no permissive CORS, no shared service worker scope, and no cache of learner-specific authorization responses.
7. Sandbox the frame with only capabilities demonstrated to be required by supported H5P libraries. Do not add top-navigation, popups, downloads, forms or same-origin permissions by default; each exception requires a documented compatibility test and threat review.
8. The content host must be a separate deployable service/origin with independent DNS, TLS, storage policy and logs. Do not use the LMS Node process to serve untrusted HTML from its authenticated origin.

## Current implementation
- backend/src/h5p-isolation.ts returns false unconditionally.
- Tutor preview and Student asset routes return a fail-closed response while isolation is not ready.
- H5P publication is rejected while isolation is not ready.
- This is intentional. Do not switch readiness to true by setting an environment variable or by adding an iframe sandbox attribute.
- No content domain, DNS, hosting or deployment has been provisioned or approved.

## Acceptance checklist
- [ ] Operator approves a separate registrable domain and hosting target.
- [ ] Content host is provisioned with TLS and no LMS cookies.
- [ ] LMS signed, short-lived, single-purpose asset grants are implemented; no session token is sent to content origin.
- [ ] Content host validates grants and serves only package-scoped assets.
- [ ] Exact-origin/source postMessage bridge and strict schemas pass negative tests.
- [ ] CSP, frame sandbox, CORS, MIME sniffing, cache and service-worker boundaries are reviewed.
- [ ] Browser tests prove content JavaScript cannot read LMS origin storage/cookies or call authenticated APIs with ambient credentials.
- [ ] Cross-role and revoked-enrollment tests deny content fetch.
- [ ] Supported H5P library compatibility and teardown tests pass.
- [ ] Security review and operator UAT pass before enabling publication/delivery.

Release rule: until every item is evidenced, H5P delivery and publication stay disabled. Genuine Lumi interoperability remains a later operator acceptance gate after Tutor UX is accessible.