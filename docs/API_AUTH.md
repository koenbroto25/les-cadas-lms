# Authentication API contract

Base path: `/api/auth`. Browser and API are same-origin in production; local Vite forwards `/api` to backend port 3001.

## POST /login

Request JSON: `{ "email": "tutor@example.com", "password": "..." }`.

Success: HTTP 200, sets the HttpOnly `les_cadas_session` cookie and returns `{ "user": { "id", "email", "fullName", "role" } }`.

Failure codes: 400 `invalid_credentials_format`, 401 `invalid_email_or_password`, 503 `database_unavailable`, 403 `origin_not_allowed`.

## GET /me

Requires the session cookie. Success: HTTP 200 with `{ "user": ... }`. Unauthenticated/expired session: HTTP 401. The backend resolves the identity through the narrow `app_auth_lookup_session(text)` SECURITY DEFINER function added in migration 003; migration 003 must be applied before this code is enabled against Neon.

## POST /logout

Revokes the current session when present, clears the cookie, and returns HTTP 204. Cookie-authenticated mutations require an allowed Origin.

## Mutation Origin protection

- All state-changing `/api` requests pass through the same-origin mutation guard.
- Production requires an exact HTTPS Origin host match with the request Host.
- Local development permits loopback hostnames to support the Vite-to-Express proxy's different ports.
- Cookie-authenticated mutations without Origin are rejected.
- Non-browser bootstrap tooling may omit Origin only when it does not send the session cookie.
- Do not enable cross-origin credentialed API access.

## First Admin provisioning

Use the one-time `npm run provision:first-admin --workspace @les-cadas/backend` command only after confirming the privileged `DATABASE_URL` points to database `les_cadas_lms` on the existing Neon production `main`. Supply `ADMIN_EMAIL`, `ADMIN_FULL_NAME`, and `ADMIN_PASSWORD` as process environment variables (never command-line arguments or committed files). The script requires the explicit confirmation flag, refuses the runtime role, serializes concurrent runs, and refuses if any Admin already exists. Remove bootstrap environment variables immediately after success. Do not store the privileged connection string in frontend or GitHub.

## Security contract

- Never return password hashes or session token hashes.
- Never accept a role or user ID from login payload.
- Login lookup uses restricted `app_auth_lookup_user(text)` because RLS blocks unauthenticated direct reads from `app_users`.
- Login rate limit: 10 requests per IP per 15 minutes.
- Browser requests use `credentials: 'same-origin'`; production must remain same-origin HTTPS.
- Account/class/enrollment/material/result CRUD endpoints remain unimplemented until their service authorization and integration tests are complete.
