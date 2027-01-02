/**
 * H5P packages contain executable, untrusted HTML/JavaScript.
 *
 * The current asset routes serve from the authenticated LMS origin, so they do
 * not provide a security boundary between uploaded content and LMS credentials.
 * Keep delivery disabled until a separately hosted, cookie-isolated content
 * origin and its authorization/CSP/browser tests have been implemented.
 *
 * Do not change this to true merely by setting an environment variable or
 * adding an iframe sandbox flag: readiness requires a verified architecture.
 *
 * This function intentionally returns false. H5P content isolation requires:
 *   - A separately hosted content origin with cookie isolation
 *   - Independently verified CSP and origin boundary acceptance
 *   - DNS-validated registrable domain (e.g. h5p.lescadas.site)
 *   - TLS certificate and provider-issued target configuration
 *   - Absent: no shared subdomain, no same-origin execution boundary
 */
export function isH5PContentIsolationReady(): boolean {
  return false;
}