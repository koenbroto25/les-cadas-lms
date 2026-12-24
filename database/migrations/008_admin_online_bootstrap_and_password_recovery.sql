-- Admin-only online bootstrap and email password recovery.
-- Additive; apply to the single Neon Production main branch only after approval.
CREATE TABLE IF NOT EXISTS auth_password_resets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE CHECK (token_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS auth_password_resets_user_created_idx
  ON auth_password_resets (user_id, created_at DESC);
ALTER TABLE auth_password_resets ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION app_auth_admin_bootstrap_available()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  SELECT NOT EXISTS (SELECT 1 FROM public.app_users WHERE role = 'admin');
$function$;
REVOKE ALL ON FUNCTION app_auth_admin_bootstrap_available() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app_auth_admin_bootstrap_available() TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION app_auth_bootstrap_first_admin(
  p_email text, p_full_name text, p_password_hash text
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
BEGIN
  IF p_email IS NULL OR length(p_email) > 254
     OR p_full_name IS NULL OR length(p_full_name) NOT BETWEEN 2 AND 160
     OR p_password_hash !~ '^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$' THEN
    RAISE EXCEPTION 'invalid bootstrap payload';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('les-cadas-first-admin'));
  IF EXISTS (SELECT 1 FROM public.app_users WHERE role = 'admin') THEN
    RETURN false;
  END IF;
  INSERT INTO public.app_users (email, full_name, password_hash, role, is_active)
  VALUES (lower(trim(p_email)), trim(p_full_name), p_password_hash, 'admin', true);
  RETURN true;
END;
$function$;
REVOKE ALL ON FUNCTION app_auth_bootstrap_first_admin(text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app_auth_bootstrap_first_admin(text,text,text) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION app_auth_create_admin_password_reset(
  p_email text, p_token_hash text, p_expires_at timestamptz
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE v_user_id uuid;
BEGIN
  IF p_token_hash !~ '^[a-f0-9]{64}$' OR p_expires_at <= now()
     OR p_expires_at > now() + interval '30 minutes' THEN
    RAISE EXCEPTION 'invalid reset request';
  END IF;
  SELECT id INTO v_user_id FROM public.app_users
   WHERE lower(email) = lower(trim(p_email)) AND role = 'admin' AND is_active = true
   LIMIT 1;
  IF v_user_id IS NULL THEN RETURN false; END IF;
  UPDATE public.auth_password_resets SET used_at = now()
   WHERE user_id = v_user_id AND used_at IS NULL;
  INSERT INTO public.auth_password_resets (user_id, token_hash, expires_at)
  VALUES (v_user_id, p_token_hash, p_expires_at);
  RETURN true;
END;
$function$;
REVOKE ALL ON FUNCTION app_auth_create_admin_password_reset(text,text,timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app_auth_create_admin_password_reset(text,text,timestamptz) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION app_auth_consume_admin_password_reset(
  p_token_hash text, p_password_hash text
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE v_user_id uuid;
BEGIN
  IF p_token_hash !~ '^[a-f0-9]{64}$'
     OR p_password_hash !~ '^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$' THEN
    RAISE EXCEPTION 'invalid reset payload';
  END IF;
  SELECT r.user_id INTO v_user_id
    FROM public.auth_password_resets r
    JOIN public.app_users u ON u.id = r.user_id
   WHERE r.token_hash = p_token_hash AND r.used_at IS NULL
     AND r.expires_at > now() AND u.role = 'admin' AND u.is_active = true
   FOR UPDATE OF r;
  IF v_user_id IS NULL THEN RETURN false; END IF;
  UPDATE public.app_users SET password_hash = p_password_hash, updated_at = now()
   WHERE id = v_user_id;
  UPDATE public.auth_password_resets SET used_at = now()
   WHERE user_id = v_user_id AND used_at IS NULL;
  DELETE FROM public.app_sessions WHERE user_id = v_user_id;
  INSERT INTO public.audit_events (actor_user_id, action, entity_type, entity_id, metadata)
  VALUES (v_user_id, 'admin.password_reset', 'app_user', v_user_id,
          jsonb_build_object('sessionsRevoked', true, 'source', 'email_recovery'));
  RETURN true;
END;
$function$;
REVOKE ALL ON FUNCTION app_auth_consume_admin_password_reset(text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app_auth_consume_admin_password_reset(text,text) TO les_cadas_runtime;

INSERT INTO schema_migrations (version, description)
VALUES ('008_admin_online_bootstrap_and_password_recovery', 'One-time Admin bootstrap and email password recovery')
ON CONFLICT (version) DO NOTHING;
