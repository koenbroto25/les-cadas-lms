# Authentication API contract

Base path: `/api/auth`. The browser and API are same-origin in production; local Vite forwards `/api` to backend port 3001.

## POST /login

Request JSON:

```json
{ "email": "tutor@example.com", "password": "..." }
```

Success: HTTP 200, sets the HttpOnly `les_cadas_session` cookie and returns:

```json
{ "user": { "id": "uuid", "email": "tutor@example.com", "fullName": "Tutor Name", "role": "teacher" } }
```

Failure codes: 400 `invalid_credentials_format`, 401 `invalid_email_or_password`, 503 `database_unavailable`.

## GET /me

Requires the session cookie. Success: HTTP 200 with `{ "user": ... }`. Unauthenticated/expired session: HTTP 401.

## POST /logout

Revokes the current session when present, clears the cookie, and returns HTTP 204.

## Security contract

- Never return password hashes or session token hashes.
- Never accept a role or user ID from login payload.
- Login lookup uses the restricted `app_auth_lookup_user(text)` database function because RLS blocks unauthenticated direct reads from `app_users`.
- Login rate limit: 10 requests per IP per 15 minutes.
- Browser requests use `credentials: 'same-origin'`; production must remain same-origin HTTPS.
- Account creation, password reset, class, enrollment, material, and result endpoints are not implemented yet. Do not assume they exist.
