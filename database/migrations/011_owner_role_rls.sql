-- LES CADAS LMS migration 011: distinct Owner principal and least-privilege governance.
-- Repository implementation only. Do NOT apply to Neon Production without separate approval.
-- Owner is not an alias for Admin LES. No public Owner self-registration is introduced.

ALTER TABLE public.app_users
  DROP CONSTRAINT IF EXISTS app_users_role_check;
ALTER TABLE public.app_users
  ADD CONSTRAINT app_users_role_check
  CHECK (role IN ('owner', 'admin', 'teacher', 'student', 'guardian'));

-- Restrictive policies neutralize the legacy permissive Admin policies for Owner rows.
-- Owner may read only its own identity through the pre-existing self-row policy.
-- Owner cannot be listed or modified by Admin; runtime inserts can never create Owner.
DROP POLICY IF EXISTS app_users_owner_visibility_guard ON public.app_users;
CREATE POLICY app_users_owner_visibility_guard
ON public.app_users AS RESTRICTIVE FOR SELECT TO les_cadas_runtime
USING (role <> 'owner' OR public.app_current_user_role() = 'owner');

DROP POLICY IF EXISTS app_users_owner_update_guard ON public.app_users;
CREATE POLICY app_users_owner_update_guard
ON public.app_users AS RESTRICTIVE FOR UPDATE TO les_cadas_runtime
USING (role <> 'owner' OR public.app_current_user_role() = 'owner')
WITH CHECK (role <> 'owner');

DROP POLICY IF EXISTS app_users_owner_insert_guard ON public.app_users;
CREATE POLICY app_users_owner_insert_guard
ON public.app_users AS RESTRICTIVE FOR INSERT TO les_cadas_runtime
WITH CHECK (role <> 'owner');

-- The Owner overview is aggregate-only. SECURITY DEFINER performs the underlying
-- counts without exposing learner identities, enrollments, attempts, progress,
-- password hashes, Guardian tokens or consent metadata to the runtime role.
CREATE OR REPLACE FUNCTION public.app_owner_governance_overview()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_overview jsonb;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'owner' THEN
    RAISE EXCEPTION 'not authorized';
  END IF;

  SELECT jsonb_build_object(
    'users', (
      SELECT jsonb_build_object(
        'total', count(id)::int,
        'active_admins', count(id) FILTER (WHERE role = 'admin' AND is_active)::int,
        'active_tutors', count(id) FILTER (WHERE role = 'teacher' AND is_active)::int,
        'active_students', count(id) FILTER (WHERE role = 'student' AND is_active)::int,
        'active_guardians', count(id) FILTER (WHERE role = 'guardian' AND is_active)::int
      ) FROM public.app_users
    ),
    'classes', (
      SELECT jsonb_build_object(
        'total', count(id)::int,
        'active', count(id) FILTER (WHERE is_active)::int
      ) FROM public.classes
    ),
    'materials', (
      SELECT jsonb_build_object(
        'total', count(id)::int,
        'published', count(id) FILTER (WHERE publication_status = 'published')::int
      ) FROM public.learning_materials
    ),
    'recentAudit', COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object('action', recent.action, 'entity_type', recent.entity_type, 'created_at', recent.created_at)
        ORDER BY recent.created_at DESC, recent.id DESC
      )
      FROM (
        SELECT id, action, entity_type, created_at
        FROM public.audit_events
        ORDER BY created_at DESC, id DESC
        LIMIT 8
      ) AS recent
    ), '[]'::jsonb)
  ) INTO v_overview;

  RETURN v_overview;
END;
$function$;
REVOKE ALL ON FUNCTION public.app_owner_governance_overview() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.app_owner_governance_overview() TO les_cadas_runtime;

-- One-time Owner bootstrap. The application route additionally requires a
-- high-entropy OWNER_BOOTSTRAP_TOKEN; this function is atomic and one-shot.
CREATE OR REPLACE FUNCTION public.app_auth_bootstrap_first_owner(
  p_email text, p_full_name text, p_password_hash text
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_owner_id uuid;
BEGIN
  IF p_email IS NULL OR length(trim(p_email)) < 3 OR length(p_email) > 254
     OR p_full_name IS NULL OR length(trim(p_full_name)) NOT BETWEEN 2 AND 160
     OR p_password_hash IS NULL
     OR p_password_hash !~ '^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$' THEN
    RAISE EXCEPTION 'invalid Owner bootstrap payload';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('les-cadas-first-owner'));
  IF EXISTS (SELECT 1 FROM public.app_users WHERE role = 'owner') THEN
    RETURN false;
  END IF;

  INSERT INTO public.app_users (email, full_name, password_hash, role, is_active)
  VALUES (lower(trim(p_email)), trim(p_full_name), p_password_hash, 'owner', true)
  RETURNING id INTO v_owner_id;

  INSERT INTO public.audit_events (actor_user_id, action, entity_type, entity_id, metadata)
  VALUES (v_owner_id, 'owner.bootstrap', 'app_user', v_owner_id,
          jsonb_build_object('source', 'one_time_bootstrap'));

  RETURN true;
END;
$function$;
REVOKE ALL ON FUNCTION public.app_auth_bootstrap_first_owner(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.app_auth_bootstrap_first_owner(text, text, text) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('011_owner_role_rls', 'Distinct Owner role and least-privilege governance RLS')
ON CONFLICT (version) DO NOTHING;
