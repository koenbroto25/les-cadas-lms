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
 */
export function isH5PContentIsolationReady(): boolean {
  return false;
}
