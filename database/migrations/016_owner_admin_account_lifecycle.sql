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
GRANT DELETE ON public.app_users TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('016_owner_admin_account_lifecycle', 'Owner-only Admin account create/update/deactivate/reactivate/delete policy')
ON CONFLICT (version) DO NOTHING;
