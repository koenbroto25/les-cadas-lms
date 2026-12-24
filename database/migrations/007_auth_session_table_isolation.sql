-- Close direct runtime access to session and migration-control tables.
-- Requires migrations 002 and 003; can be applied after 006 in the ordered release.
CREATE OR REPLACE FUNCTION public.app_auth_create_session(
  p_user_id uuid, p_token_hash text, p_expires_at timestamptz
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
BEGIN
  IF p_token_hash !~ '^[a-f0-9]{64}$' OR p_expires_at <= now()
     OR p_expires_at > now() + interval '8 days' THEN
    RAISE EXCEPTION 'invalid session parameters';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.app_users WHERE id = p_user_id AND is_active = true) THEN
    RETURN false;
  END IF;
  DELETE FROM public.app_sessions WHERE expires_at <= now();
  INSERT INTO public.app_sessions (session_token_hash, user_id, expires_at)
  VALUES (p_token_hash, p_user_id, p_expires_at);
  RETURN true;
END;
$function$;

CREATE OR REPLACE FUNCTION public.app_auth_delete_session(p_token_hash text)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
BEGIN
  IF p_token_hash !~ '^[a-f0-9]{64}$' THEN RETURN false; END IF;
  DELETE FROM public.app_sessions WHERE session_token_hash = p_token_hash;
  RETURN FOUND;
END;
$function$;

CREATE OR REPLACE FUNCTION public.app_auth_revoke_user_sessions(p_user_id uuid)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE affected integer;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'admin'
     AND public.app_current_user_id() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'not authorized to revoke sessions';
  END IF;
  DELETE FROM public.app_sessions WHERE user_id = p_user_id;
  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected;
END;
$function$;

REVOKE ALL ON FUNCTION public.app_auth_create_session(uuid, text, timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.app_auth_delete_session(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.app_auth_revoke_user_sessions(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.app_auth_create_session(uuid, text, timestamptz) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.app_auth_delete_session(text) TO les_cadas_runtime;
GRANT EXECUTE ON FUNCTION public.app_auth_revoke_user_sessions(uuid) TO les_cadas_runtime;

ALTER TABLE public.app_sessions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.app_sessions FROM les_cadas_runtime;
REVOKE ALL ON TABLE public.schema_migrations FROM les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('007_auth_session_table_isolation', 'Enable session RLS and remove runtime direct access to session and migration registry tables')
ON CONFLICT (version) DO NOTHING;
