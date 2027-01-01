-- LES CADAS LMS migration 016: Owner-managed Admin account lifecycle.
-- Source-only until separately approved for canonical Neon Production main.
-- Owners may manage only role='admin' accounts; no other role can be elevated or deleted.

DROP POLICY IF EXISTS app_users_owner_admin_manage ON public.app_users;
CREATE POLICY app_users_owner_admin_manage
ON public.app_users
FOR ALL
TO les_cadas_runtime
USING (
  public.app_current_user_role() = 'owner'
  AND role = 'admin'
)
WITH CHECK (
  public.app_current_user_role() = 'owner'
  AND role = 'admin'
);

-- Column/table privileges are still constrained by RLS; the new policy above limits Owner
-- access to Admin rows only. These grants make the CRUD statements executable by runtime.
GRANT INSERT (email, full_name, password_hash, role, is_active) ON public.app_users TO les_cadas_runtime;
GRANT UPDATE (email, full_name, password_hash, is_active, updated_at) ON public.app_users TO les_cadas_runtime;
-- Audit inserts remain constrained by audit_events_actor_insert (actor must equal app_current_user_id()).
GRANT INSERT ON public.audit_events TO les_cadas_runtime;
INSERT INTO public.schema_migrations (version, description)
VALUES ('016_owner_admin_account_lifecycle', 'Owner-only Admin account create/update/deactivate/reactivate/delete policy')
ON CONFLICT (version) DO NOTHING;


-- Permanent deletion is performed only by this narrowly scoped function.
-- It preserves historical audit attribution by refusing deletion when the Admin
-- has acted in the audit log; other operational foreign keys also remain RESTRICT.
CREATE OR REPLACE FUNCTION public.app_owner_delete_admin(p_admin_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_deleted_id uuid;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'owner' THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.app_users
    WHERE id = p_admin_id AND role = 'admin'
  ) THEN
    RETURN false;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.audit_events
    WHERE actor_user_id = p_admin_id
  ) THEN
    RAISE EXCEPTION 'Admin audit history prevents permanent deletion; deactivate the account instead'
      USING ERRCODE = '23503';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.finance_audit_events
    WHERE actor_user_id = p_admin_id
  ) THEN
    RAISE EXCEPTION 'Admin finance audit history prevents permanent deletion; deactivate the account instead'
      USING ERRCODE = '23503';
  END IF;

  DELETE FROM public.app_users
  WHERE id = p_admin_id AND role = 'admin'
  RETURNING id INTO v_deleted_id;

  IF v_deleted_id IS NULL THEN
    RETURN false;
  END IF;

  INSERT INTO public.audit_events (actor_user_id, action, entity_type, entity_id, metadata)
  VALUES (
    public.app_current_user_id(),
    'owner.admin_deleted',
    'app_user',
    v_deleted_id,
    jsonb_build_object('role', 'admin')
  );

  RETURN true;
END;
$function$;
REVOKE ALL ON FUNCTION public.app_owner_delete_admin(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.app_owner_delete_admin(uuid) TO les_cadas_runtime;
