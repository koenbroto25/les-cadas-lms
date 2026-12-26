-- LES CADAS LMS migration 015: bounded, filtered Owner audit read model.
-- Additive only. Production-applied on Neon canonical main on 2026-12-27.
-- Runtime grant targets the non-BYPASSRLS request role: les_cadas_runtime.

CREATE OR REPLACE FUNCTION public.app_owner_audit_page(
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 25,
  p_action text DEFAULT NULL,
  p_entity_type text DEFAULT NULL,
  p_from date DEFAULT NULL,
  p_to date DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_result jsonb;
BEGIN
  IF public.app_current_user_role() IS DISTINCT FROM 'owner' THEN
    RAISE EXCEPTION 'not authorized' USING ERRCODE = '42501';
  END IF;

  IF p_page IS NULL OR p_page < 1
     OR p_page_size IS NULL OR p_page_size NOT BETWEEN 1 AND 100
     OR (p_action IS NOT NULL AND length(p_action) NOT BETWEEN 1 AND 120)
     OR (p_entity_type IS NOT NULL AND length(p_entity_type) NOT BETWEEN 1 AND 80)
     OR (p_from IS NOT NULL AND p_to IS NOT NULL AND p_from > p_to) THEN
    RAISE EXCEPTION 'invalid audit page parameters' USING ERRCODE = '22023';
  END IF;

  WITH filtered AS (
    SELECT ae.id, ae.actor_user_id, actor.full_name AS actor_name,
           actor.role AS actor_role, ae.action, ae.entity_type,
           ae.entity_id, ae.created_at
      FROM public.audit_events ae
      LEFT JOIN public.app_users actor ON actor.id = ae.actor_user_id
     WHERE (p_action IS NULL OR ae.action ILIKE '%' || p_action || '%')
       AND (p_entity_type IS NULL OR ae.entity_type = p_entity_type)
       AND (p_from IS NULL OR ae.created_at >= p_from::timestamptz)
       AND (p_to IS NULL OR ae.created_at < (p_to + 1)::timestamptz)
  ), page_rows AS (
    SELECT * FROM filtered
    ORDER BY created_at DESC, id DESC
    LIMIT p_page_size OFFSET ((p_page - 1) * p_page_size)
  )
  SELECT jsonb_build_object(
    'events', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', id,
        'actor_user_id', actor_user_id,
        'actor_name', actor_name,
        'actor_role', actor_role,
        'action', action,
        'entity_type', entity_type,
        'entity_id', entity_id,
        'created_at', created_at
      ) ORDER BY created_at DESC, id DESC)
      FROM page_rows
    ), '[]'::jsonb),
    'pagination', jsonb_build_object(
      'page', p_page,
      'pageSize', p_page_size,
      'total', (SELECT count(*)::int FROM filtered),
      'totalPages', GREATEST(1, CEIL((SELECT count(*)::numeric FROM filtered) / p_page_size)::int)
    )
  ) INTO v_result;

  RETURN v_result;
END;
$function$;

REVOKE ALL ON FUNCTION public.app_owner_audit_page(integer, integer, text, text, date, date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.app_owner_audit_page(integer, integer, text, text, date, date) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('015_owner_audit_read_model', 'Bounded filtered Owner audit read model')
ON CONFLICT (version) DO NOTHING;
