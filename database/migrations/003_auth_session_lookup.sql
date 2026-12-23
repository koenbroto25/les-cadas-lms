-- LES CADAS LMS migration 003: RLS-safe session identity lookup.
-- This function is intentionally narrow: callers provide only a session-token digest.
-- It returns active, unexpired session identity and never exposes session rows or password hashes.

CREATE OR REPLACE FUNCTION app_auth_lookup_session(p_token_hash text)
RETURNS TABLE (id uuid, email text, full_name text, role text)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS 'SELECT u.id, u.email, u.full_name, u.role
    FROM public.app_sessions s
    JOIN public.app_users u ON u.id = s.user_id
    WHERE s.session_token_hash = p_token_hash
      AND s.expires_at > now()
      AND u.is_active = true
    LIMIT 1';

REVOKE ALL ON FUNCTION app_auth_lookup_session(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app_auth_lookup_session(text) TO les_cadas_runtime;

INSERT INTO schema_migrations (version, description)
VALUES ('003_auth_session_lookup', 'Narrow SECURITY DEFINER function for RLS-safe active session identity lookup')
ON CONFLICT (version) DO NOTHING;
