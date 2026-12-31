// Explicit nested asset route: Vercel's existing /api/h5p/[...path] catch-all
// serves health/readiness, but production requests to /asset/{grant}/{path}
// were returning platform NOT_FOUND before reaching the handler.
// Reuse the exact same fail-closed content-host handler and configuration.
export { default, config } from '../[...path]';
