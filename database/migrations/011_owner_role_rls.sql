-- LES CADAS LMS migration 011: distinct Owner principal and explicit operational RLS.
-- Repository implementation only. Do NOT apply to Neon Production without separate approval.
-- Owner is not an alias for Admin LES. No public Owner self-registration is introduced.

ALTER TABLE public.app_users
  DROP CONSTRAINT IF EXISTS app_users_role_check;
ALTER TABLE public.app_users
  ADD CONSTRAINT app_users_role_check
  CHECK (role IN ('owner', 'admin', 'teacher', 'student', 'guardian'));

-- Owner can read all account rows, but column-level grants from migration 010
-- continue to prevent direct access to password_hash.
DROP POLICY IF EXISTS app_users_owner_read ON public.app_users;
CREATE POLICY app_users_owner_read
ON public.app_users FOR SELECT
USING (public.app_current_user_role() = 'owner');

-- Owner may provision/manage non-Owner accounts. The only Owner row remains
-- protected from mutation by other principals; no second Owner can be created
-- through ordinary runtime INSERT/UPDATE paths.
DROP POLICY IF EXISTS app_users_owner_insert ON public.app_users;
CREATE POLICY app_users_owner_insert
ON public.app_users FOR INSERT
WITH CHECK (
  public.app_current_user_role() = 'owner'
  AND role <> 'owner'
);

DROP POLICY IF EXISTS app_users_owner_update ON public.app_users;
CREATE POLICY app_users_owner_update
ON public.app_users FOR UPDATE
USING (
  public.app_current_user_role() = 'owner'
  AND role <> 'owner'
)
WITH CHECK (
  public.app_current_user_role() = 'owner'
  AND role <> 'owner'
);

-- Restrictive guards prevent the legacy permissive Admin policies from
-- exposing or mutating the Owner principal. Owner visibility is explicit.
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

-- Full operational Owner access is explicit and additive. Do not add policies
-- to app_sessions, schema_migrations, auth_password_resets, or
-- parent_student_links: those remain behind their narrow function/column grants.
DROP POLICY IF EXISTS subjects_owner_manage ON public.subjects;
CREATE POLICY subjects_owner_manage ON public.subjects
FOR ALL USING (public.app_current_user_role() = 'owner')
WITH CHECK (public.app_current_user_role() = 'owner');

DROP POLICY IF EXISTS classes_owner_manage ON public.classes;
CREATE POLICY classes_owner_manage ON public.classes
FOR ALL USING (public.app_current_user_role() = 'owner')
WITH CHECK (public.app_current_user_role() = 'owner');

DROP POLICY IF EXISTS class_teachers_owner_manage ON public.class_teachers;
CREATE POLICY class_teachers_owner_manage ON public.class_teachers
FOR ALL USING (public.app_current_user_role() = 'owner')
WITH CHECK (public.app_current_user_role() = 'owner');

DROP POLICY IF EXISTS class_enrollments_owner_manage ON public.class_enrollments;
CREATE POLICY class_enrollments_owner_manage ON public.class_enrollments
FOR ALL USING (public.app_current_user_role() = 'owner')
WITH CHECK (public.app_current_user_role() = 'owner');

DROP POLICY IF EXISTS class_subjects_owner_manage ON public.class_subjects;
CREATE POLICY class_subjects_owner_manage ON public.class_subjects
FOR ALL USING (public.app_current_user_role() = 'owner')
WITH CHECK (public.app_current_user_role() = 'owner');

DROP POLICY IF EXISTS learning_materials_owner_manage ON public.learning_materials;
CREATE POLICY learning_materials_owner_manage ON public.learning_materials
FOR ALL USING (public.app_current_user_role() = 'owner')
WITH CHECK (public.app_current_user_role() = 'owner');

DROP POLICY IF EXISTS h5p_packages_owner_manage ON public.h5p_packages;
CREATE POLICY h5p_packages_owner_manage ON public.h5p_packages
FOR ALL USING (public.app_current_user_role() = 'owner')
WITH CHECK (public.app_current_user_role() = 'owner');

DROP POLICY IF EXISTS h5p_package_versions_owner_manage ON public.h5p_package_versions;
CREATE POLICY h5p_package_versions_owner_manage ON public.h5p_package_versions
FOR ALL USING (public.app_current_user_role() = 'owner')
WITH CHECK (public.app_current_user_role() = 'owner');

DROP POLICY IF EXISTS activity_attempts_owner_manage ON public.activity_attempts;
CREATE POLICY activity_attempts_owner_manage ON public.activity_attempts
FOR ALL USING (public.app_current_user_role() = 'owner')
WITH CHECK (public.app_current_user_role() = 'owner');

DROP POLICY IF EXISTS student_progress_owner_manage ON public.student_progress;
CREATE POLICY student_progress_owner_manage ON public.student_progress
FOR ALL USING (public.app_current_user_role() = 'owner')
WITH CHECK (public.app_current_user_role() = 'owner');

DROP POLICY IF EXISTS audit_events_owner_read ON public.audit_events;
CREATE POLICY audit_events_owner_read ON public.audit_events
FOR SELECT USING (public.app_current_user_role() = 'owner');

-- One-time Owner bootstrap. The application route additionally requires a
-- high-entropy OWNER_BOOTSTRAP_TOKEN; this function itself is atomic and one-shot.
CREATE OR REPLACE FUNCTION public.app_auth_bootstrap_first_owner(
  p_email text, p_full_name text, p_password_hash text
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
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
VALUES ('011_owner_role_rls', 'Distinct Owner role and explicit operational RLS policies')
ON CONFLICT (version) DO NOTHING;
