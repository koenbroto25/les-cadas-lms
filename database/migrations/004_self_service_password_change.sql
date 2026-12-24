-- Additive self-service password change guarded by the transaction-local authenticated identity.
CREATE OR REPLACE FUNCTION app_auth_change_password(p_user_id uuid, p_password_hash text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
BEGIN
  IF public.app_current_user_id() IS DISTINCT FROM p_user_id THEN
    RETURN false;
  END IF;
  IF p_password_hash !~ '^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$' THEN
    RAISE EXCEPTION 'invalid password hash format';
  END IF;
  UPDATE public.app_users
     SET password_hash = p_password_hash, updated_at = now()
   WHERE id = p_user_id AND is_active = true;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  -- Revoke every existing session after a credential change. The caller must
  -- authenticate again; the audit metadata below now reflects a real DB action.
  DELETE FROM public.app_sessions WHERE user_id = p_user_id;
  INSERT INTO public.audit_events (actor_user_id, action, entity_type, entity_id, metadata)
  VALUES (p_user_id, 'user.password_changed', 'app_user', p_user_id,
          jsonb_build_object('sessionsRevoked', true, 'source', 'self_service'));
  RETURN true;
END;
$function$;
REVOKE ALL ON FUNCTION app_auth_change_password(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app_auth_change_password(uuid, text) TO les_cadas_runtime;
INSERT INTO public.schema_migrations (version, description)
VALUES ('004_self_service_password_change', 'Authenticated self-service password change with audit event')
ON CONFLICT (version) DO NOTHING;
