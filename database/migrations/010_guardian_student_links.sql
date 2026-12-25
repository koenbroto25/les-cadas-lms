-- LES CADAS LMS migration 010: guardian accounts and consent-based student links.
-- Prepared for review only. Do NOT apply to Neon Production without explicit approval.
-- Guardian access is read-only and limited to explicitly accepted guardian/student links.

ALTER TABLE public.app_users
  DROP CONSTRAINT IF EXISTS app_users_role_check;
ALTER TABLE public.app_users
  ADD CONSTRAINT app_users_role_check
  CHECK (role IN ('admin', 'teacher', 'student', 'guardian'));

CREATE TABLE IF NOT EXISTS public.parent_student_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guardian_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('pending', 'active', 'revoked')),
  invitation_token_hash text CHECK (invitation_token_hash IS NULL OR invitation_token_hash ~ '^[a-f0-9]{64}
  invitation_expires_at timestamptz,
  invited_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  consent_verified_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  consent_verified_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT parent_student_links_not_self CHECK (guardian_id <> student_id),
  CONSTRAINT parent_student_links_pair_uq UNIQUE (guardian_id, student_id),
  CONSTRAINT parent_student_links_invitation_state_ck CHECK (
    (status = 'pending' AND invitation_token_hash IS NOT NULL AND invitation_expires_at IS NOT NULL)
    OR (status IN ('active', 'revoked') AND invitation_token_hash IS NULL AND invitation_expires_at IS NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS parent_student_links_invitation_hash_uq
  ON public.parent_student_links (invitation_token_hash) WHERE invitation_token_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS parent_student_links_guardian_status_idx
  ON public.parent_student_links (guardian_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS parent_student_links_student_status_idx
  ON public.parent_student_links (student_id, status);

ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_student_links FORCE ROW LEVEL SECURITY;

CREATE POLICY parent_student_links_admin_manage
ON public.parent_student_links FOR ALL
USING (app_current_user_role() = 'admin')
WITH CHECK (app_current_user_role() = 'admin');

CREATE POLICY parent_student_links_guardian_read
ON public.parent_student_links FOR SELECT
USING (guardian_id = app_current_user_id() AND app_current_user_role() = 'guardian');

CREATE POLICY parent_student_links_guardian_accept
ON public.parent_student_links FOR UPDATE
USING (
  guardian_id = app_current_user_id()
  AND app_current_user_role() = 'guardian'
  AND status IN ('pending', 'active')
)
WITH CHECK (
  guardian_id = app_current_user_id()
  AND app_current_user_role() = 'guardian'
  AND status IN ('active', 'revoked')
);

CREATE POLICY app_users_guardian_linked_student_read
ON public.app_users FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND role = 'student'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = app_users.id
      AND psl.status = 'active'
  )
);

CREATE POLICY class_enrollments_guardian_linked_student_read
ON public.class_enrollments FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND status = 'active'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = class_enrollments.student_id
      AND psl.status = 'active'
  )
);

CREATE POLICY classes_guardian_linked_student_read
ON public.classes FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.class_enrollments ce
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE ce.class_id = classes.id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY class_subjects_guardian_linked_student_read
ON public.class_subjects FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.class_enrollments ce
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE ce.class_id = class_subjects.class_id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY learning_materials_guardian_linked_student_read
ON public.learning_materials FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND publication_status = 'published'
  AND EXISTS (
    SELECT 1
    FROM public.class_subjects cs
    JOIN public.class_enrollments ce ON ce.class_id = cs.class_id
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE cs.id = learning_materials.class_subject_id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY student_progress_guardian_linked_student_read
ON public.student_progress FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = student_progress.student_id
      AND psl.status = 'active'
  )
);

REVOKE ALL ON public.parent_student_links FROM PUBLIC;
GRANT SELECT (id, guardian_id, student_id, status, accepted_at, revoked_at, created_at, updated_at)
ON public.parent_student_links TO les_cadas_runtime;
GRANT INSERT (guardian_id, student_id, status, invitation_token_hash,
  invitation_expires_at, invited_by, consent_verified_by, consent_verified_at)
ON public.parent_student_links TO les_cadas_runtime;

-- State transitions are performed through narrow SECURITY DEFINER functions.
-- FORCE RLS remains active inside these functions and evaluates the transaction-local
-- guardian identity set by withUserContext().
CREATE OR REPLACE FUNCTION public.accept_guardian_invitation(p_token_hash text)
RETURNS TABLE(student_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'active',
      invitation_token_hash = NULL,
      invitation_expires_at = NULL,
      accepted_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE link.guardian_id = public.app_current_user_id()
    AND public.app_current_user_role() = 'guardian'
    AND p_token_hash ~ '^[a-f0-9]{64}
    AND link.invitation_expires_at > pg_catalog.now()
  RETURNING link.student_id;
$function$;
REVOKE ALL ON FUNCTION public.accept_guardian_invitation(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_guardian_invitation(text) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.revoke_guardian_student_link(p_student_id uuid)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'revoked',
      invitation_token_hash = NULL,
      invitation_expires_at = NULL,
      revoked_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE link.guardian_id = public.app_current_user_id()
    AND public.app_current_user_role() = 'guardian'
    AND link.student_id = p_student_id
    AND link.status IN ('pending', 'active')
  RETURNING link.id;
$function$;

REVOKE ALL ON FUNCTION public.revoke_guardian_student_link(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.revoke_guardian_student_link(uuid) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.reissue_guardian_invitation(
  p_guardian_id uuid,
  p_student_id uuid,
  p_token_hash text,
  p_expires_at timestamptz
)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'pending',
      invitation_token_hash = p_token_hash,
      invitation_expires_at = p_expires_at,
      invited_by = public.app_current_user_id(),
      consent_verified_by = public.app_current_user_id(),
      consent_verified_at = pg_catalog.now(),
      accepted_at = NULL,
      revoked_at = NULL,
      updated_at = pg_catalog.now()
  WHERE public.app_current_user_role() = 'admin'
    AND p_token_hash ~ '^[a-f0-9]{64}
    AND link.student_id = p_student_id
    AND (
      link.status = 'revoked'
      OR (link.status = 'pending' AND link.invitation_expires_at <= pg_catalog.now())
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS guardian
      WHERE guardian.id = p_guardian_id AND guardian.role = 'guardian' AND guardian.is_active = true
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS student
      WHERE student.id = p_student_id AND student.role = 'student' AND student.is_active = true
    )
  RETURNING link.id;
$function$;
REVOKE ALL ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('010_guardian_student_links', 'Guardian accounts, invitation consent, and read-only linked-student access')
ON CONFLICT (version) DO NOTHING;
),
  invitation_expires_at timestamptz,
  invited_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  consent_verified_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  consent_verified_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT parent_student_links_not_self CHECK (guardian_id <> student_id),
  CONSTRAINT parent_student_links_pair_uq UNIQUE (guardian_id, student_id),
  CONSTRAINT parent_student_links_invitation_state_ck CHECK (
    (status = 'pending' AND invitation_token_hash IS NOT NULL AND invitation_expires_at IS NOT NULL)
    OR (status IN ('active', 'revoked') AND invitation_token_hash IS NULL AND invitation_expires_at IS NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS parent_student_links_invitation_hash_uq
  ON public.parent_student_links (invitation_token_hash) WHERE invitation_token_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS parent_student_links_guardian_status_idx
  ON public.parent_student_links (guardian_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS parent_student_links_student_status_idx
  ON public.parent_student_links (student_id, status);

ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_student_links FORCE ROW LEVEL SECURITY;

CREATE POLICY parent_student_links_admin_manage
ON public.parent_student_links FOR ALL
USING (app_current_user_role() = 'admin')
WITH CHECK (app_current_user_role() = 'admin');

CREATE POLICY parent_student_links_guardian_read
ON public.parent_student_links FOR SELECT
USING (guardian_id = app_current_user_id() AND app_current_user_role() = 'guardian');

CREATE POLICY parent_student_links_guardian_accept
ON public.parent_student_links FOR UPDATE
USING (
  guardian_id = app_current_user_id()
  AND app_current_user_role() = 'guardian'
  AND status IN ('pending', 'active')
)
WITH CHECK (
  guardian_id = app_current_user_id()
  AND app_current_user_role() = 'guardian'
  AND status IN ('active', 'revoked')
);

CREATE POLICY app_users_guardian_linked_student_read
ON public.app_users FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND role = 'student'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = app_users.id
      AND psl.status = 'active'
  )
);

CREATE POLICY class_enrollments_guardian_linked_student_read
ON public.class_enrollments FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND status = 'active'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = class_enrollments.student_id
      AND psl.status = 'active'
  )
);

CREATE POLICY classes_guardian_linked_student_read
ON public.classes FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.class_enrollments ce
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE ce.class_id = classes.id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY class_subjects_guardian_linked_student_read
ON public.class_subjects FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.class_enrollments ce
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE ce.class_id = class_subjects.class_id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY learning_materials_guardian_linked_student_read
ON public.learning_materials FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND publication_status = 'published'
  AND EXISTS (
    SELECT 1
    FROM public.class_subjects cs
    JOIN public.class_enrollments ce ON ce.class_id = cs.class_id
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE cs.id = learning_materials.class_subject_id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY student_progress_guardian_linked_student_read
ON public.student_progress FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = student_progress.student_id
      AND psl.status = 'active'
  )
);

REVOKE ALL ON public.parent_student_links FROM PUBLIC;
GRANT SELECT (id, guardian_id, student_id, status, accepted_at, revoked_at, created_at, updated_at)
ON public.parent_student_links TO les_cadas_runtime;
GRANT INSERT (guardian_id, student_id, status, invitation_token_hash,
  invitation_expires_at, invited_by, consent_verified_by, consent_verified_at)
ON public.parent_student_links TO les_cadas_runtime;

-- State transitions are performed through narrow SECURITY DEFINER functions.
-- FORCE RLS remains active inside these functions and evaluates the transaction-local
-- guardian identity set by withUserContext().
CREATE OR REPLACE FUNCTION public.accept_guardian_invitation(p_token_hash text)
RETURNS TABLE(student_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'active',
      invitation_token_hash = NULL,
      invitation_expires_at = NULL,
      accepted_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE link.guardian_id = public.app_current_user_id()
    AND public.app_current_user_role() = 'guardian'
    AND link.status = 'pending'
    AND link.invitation_token_hash = p_token_hash
    AND link.invitation_expires_at > pg_catalog.now()
  RETURNING link.student_id;
$function$;
REVOKE ALL ON FUNCTION public.accept_guardian_invitation(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_guardian_invitation(text) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.revoke_guardian_student_link(p_student_id uuid)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'revoked',
      invitation_token_hash = NULL,
      invitation_expires_at = NULL,
      revoked_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE link.guardian_id = public.app_current_user_id()
    AND public.app_current_user_role() = 'guardian'
    AND link.student_id = p_student_id
    AND link.status IN ('pending', 'active')
  RETURNING link.id;
$function$;

REVOKE ALL ON FUNCTION public.revoke_guardian_student_link(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.revoke_guardian_student_link(uuid) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.reissue_guardian_invitation(
  p_guardian_id uuid,
  p_student_id uuid,
  p_token_hash text,
  p_expires_at timestamptz
)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'pending',
      invitation_token_hash = p_token_hash,
      invitation_expires_at = p_expires_at,
      invited_by = public.app_current_user_id(),
      consent_verified_by = public.app_current_user_id(),
      consent_verified_at = pg_catalog.now(),
      accepted_at = NULL,
      revoked_at = NULL,
      updated_at = pg_catalog.now()
  WHERE public.app_current_user_role() = 'admin'
    AND link.guardian_id = p_guardian_id
    AND link.student_id = p_student_id
    AND (
      link.status = 'revoked'
      OR (link.status = 'pending' AND link.invitation_expires_at <= pg_catalog.now())
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS guardian
      WHERE guardian.id = p_guardian_id AND guardian.role = 'guardian' AND guardian.is_active = true
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS student
      WHERE student.id = p_student_id AND student.role = 'student' AND student.is_active = true
    )
  RETURNING link.id;
$function$;
REVOKE ALL ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('010_guardian_student_links', 'Guardian accounts, invitation consent, and read-only linked-student access')
ON CONFLICT (version) DO NOTHING;

    AND link.status = 'pending'
    AND link.invitation_token_hash = p_token_hash
    AND link.invitation_expires_at > pg_catalog.now()
  RETURNING link.student_id;
$function$;
REVOKE ALL ON FUNCTION public.accept_guardian_invitation(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_guardian_invitation(text) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.revoke_guardian_student_link(p_student_id uuid)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'revoked',
      invitation_token_hash = NULL,
      invitation_expires_at = NULL,
      revoked_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE link.guardian_id = public.app_current_user_id()
    AND public.app_current_user_role() = 'guardian'
    AND link.student_id = p_student_id
    AND link.status IN ('pending', 'active')
  RETURNING link.id;
$function$;

REVOKE ALL ON FUNCTION public.revoke_guardian_student_link(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.revoke_guardian_student_link(uuid) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.reissue_guardian_invitation(
  p_guardian_id uuid,
  p_student_id uuid,
  p_token_hash text,
  p_expires_at timestamptz
)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'pending',
      invitation_token_hash = p_token_hash,
      invitation_expires_at = p_expires_at,
      invited_by = public.app_current_user_id(),
      consent_verified_by = public.app_current_user_id(),
      consent_verified_at = pg_catalog.now(),
      accepted_at = NULL,
      revoked_at = NULL,
      updated_at = pg_catalog.now()
  WHERE public.app_current_user_role() = 'admin'
    AND link.guardian_id = p_guardian_id
    AND link.student_id = p_student_id
    AND (
      link.status = 'revoked'
      OR (link.status = 'pending' AND link.invitation_expires_at <= pg_catalog.now())
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS guardian
      WHERE guardian.id = p_guardian_id AND guardian.role = 'guardian' AND guardian.is_active = true
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS student
      WHERE student.id = p_student_id AND student.role = 'student' AND student.is_active = true
    )
  RETURNING link.id;
$function$;
REVOKE ALL ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('010_guardian_student_links', 'Guardian accounts, invitation consent, and read-only linked-student access')
ON CONFLICT (version) DO NOTHING;
),
  invitation_expires_at timestamptz,
  invited_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  consent_verified_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  consent_verified_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT parent_student_links_not_self CHECK (guardian_id <> student_id),
  CONSTRAINT parent_student_links_pair_uq UNIQUE (guardian_id, student_id),
  CONSTRAINT parent_student_links_invitation_state_ck CHECK (
    (status = 'pending' AND invitation_token_hash IS NOT NULL AND invitation_expires_at IS NOT NULL)
    OR (status IN ('active', 'revoked') AND invitation_token_hash IS NULL AND invitation_expires_at IS NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS parent_student_links_invitation_hash_uq
  ON public.parent_student_links (invitation_token_hash) WHERE invitation_token_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS parent_student_links_guardian_status_idx
  ON public.parent_student_links (guardian_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS parent_student_links_student_status_idx
  ON public.parent_student_links (student_id, status);

ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_student_links FORCE ROW LEVEL SECURITY;

CREATE POLICY parent_student_links_admin_manage
ON public.parent_student_links FOR ALL
USING (app_current_user_role() = 'admin')
WITH CHECK (app_current_user_role() = 'admin');

CREATE POLICY parent_student_links_guardian_read
ON public.parent_student_links FOR SELECT
USING (guardian_id = app_current_user_id() AND app_current_user_role() = 'guardian');

CREATE POLICY parent_student_links_guardian_accept
ON public.parent_student_links FOR UPDATE
USING (
  guardian_id = app_current_user_id()
  AND app_current_user_role() = 'guardian'
  AND status IN ('pending', 'active')
)
WITH CHECK (
  guardian_id = app_current_user_id()
  AND app_current_user_role() = 'guardian'
  AND status IN ('active', 'revoked')
);

CREATE POLICY app_users_guardian_linked_student_read
ON public.app_users FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND role = 'student'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = app_users.id
      AND psl.status = 'active'
  )
);

CREATE POLICY class_enrollments_guardian_linked_student_read
ON public.class_enrollments FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND status = 'active'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = class_enrollments.student_id
      AND psl.status = 'active'
  )
);

CREATE POLICY classes_guardian_linked_student_read
ON public.classes FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.class_enrollments ce
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE ce.class_id = classes.id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY class_subjects_guardian_linked_student_read
ON public.class_subjects FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.class_enrollments ce
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE ce.class_id = class_subjects.class_id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY learning_materials_guardian_linked_student_read
ON public.learning_materials FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND publication_status = 'published'
  AND EXISTS (
    SELECT 1
    FROM public.class_subjects cs
    JOIN public.class_enrollments ce ON ce.class_id = cs.class_id
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE cs.id = learning_materials.class_subject_id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY student_progress_guardian_linked_student_read
ON public.student_progress FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = student_progress.student_id
      AND psl.status = 'active'
  )
);

REVOKE ALL ON public.parent_student_links FROM PUBLIC;
GRANT SELECT (id, guardian_id, student_id, status, accepted_at, revoked_at, created_at, updated_at)
ON public.parent_student_links TO les_cadas_runtime;
GRANT INSERT (guardian_id, student_id, status, invitation_token_hash,
  invitation_expires_at, invited_by, consent_verified_by, consent_verified_at)
ON public.parent_student_links TO les_cadas_runtime;

-- State transitions are performed through narrow SECURITY DEFINER functions.
-- FORCE RLS remains active inside these functions and evaluates the transaction-local
-- guardian identity set by withUserContext().
CREATE OR REPLACE FUNCTION public.accept_guardian_invitation(p_token_hash text)
RETURNS TABLE(student_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'active',
      invitation_token_hash = NULL,
      invitation_expires_at = NULL,
      accepted_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE link.guardian_id = public.app_current_user_id()
    AND public.app_current_user_role() = 'guardian'
    AND link.status = 'pending'
    AND link.invitation_token_hash = p_token_hash
    AND link.invitation_expires_at > pg_catalog.now()
  RETURNING link.student_id;
$function$;
REVOKE ALL ON FUNCTION public.accept_guardian_invitation(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_guardian_invitation(text) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.revoke_guardian_student_link(p_student_id uuid)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'revoked',
      invitation_token_hash = NULL,
      invitation_expires_at = NULL,
      revoked_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE link.guardian_id = public.app_current_user_id()
    AND public.app_current_user_role() = 'guardian'
    AND link.student_id = p_student_id
    AND link.status IN ('pending', 'active')
  RETURNING link.id;
$function$;

REVOKE ALL ON FUNCTION public.revoke_guardian_student_link(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.revoke_guardian_student_link(uuid) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.reissue_guardian_invitation(
  p_guardian_id uuid,
  p_student_id uuid,
  p_token_hash text,
  p_expires_at timestamptz
)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'pending',
      invitation_token_hash = p_token_hash,
      invitation_expires_at = p_expires_at,
      invited_by = public.app_current_user_id(),
      consent_verified_by = public.app_current_user_id(),
      consent_verified_at = pg_catalog.now(),
      accepted_at = NULL,
      revoked_at = NULL,
      updated_at = pg_catalog.now()
  WHERE public.app_current_user_role() = 'admin'
    AND link.guardian_id = p_guardian_id
    AND link.student_id = p_student_id
    AND (
      link.status = 'revoked'
      OR (link.status = 'pending' AND link.invitation_expires_at <= pg_catalog.now())
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS guardian
      WHERE guardian.id = p_guardian_id AND guardian.role = 'guardian' AND guardian.is_active = true
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS student
      WHERE student.id = p_student_id AND student.role = 'student' AND student.is_active = true
    )
  RETURNING link.id;
$function$;
REVOKE ALL ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('010_guardian_student_links', 'Guardian accounts, invitation consent, and read-only linked-student access')
ON CONFLICT (version) DO NOTHING;

    AND p_expires_at > pg_catalog.now()
    AND link.guardian_id = p_guardian_id
    AND link.student_id = p_student_id
    AND (
      link.status = 'revoked'
      OR (link.status = 'pending' AND link.invitation_expires_at <= pg_catalog.now())
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS guardian
      WHERE guardian.id = p_guardian_id AND guardian.role = 'guardian' AND guardian.is_active = true
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS student
      WHERE student.id = p_student_id AND student.role = 'student' AND student.is_active = true
    )
  RETURNING link.id;
$function$;
REVOKE ALL ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('010_guardian_student_links', 'Guardian accounts, invitation consent, and read-only linked-student access')
ON CONFLICT (version) DO NOTHING;
),
  invitation_expires_at timestamptz,
  invited_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  consent_verified_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  consent_verified_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT parent_student_links_not_self CHECK (guardian_id <> student_id),
  CONSTRAINT parent_student_links_pair_uq UNIQUE (guardian_id, student_id),
  CONSTRAINT parent_student_links_invitation_state_ck CHECK (
    (status = 'pending' AND invitation_token_hash IS NOT NULL AND invitation_expires_at IS NOT NULL)
    OR (status IN ('active', 'revoked') AND invitation_token_hash IS NULL AND invitation_expires_at IS NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS parent_student_links_invitation_hash_uq
  ON public.parent_student_links (invitation_token_hash) WHERE invitation_token_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS parent_student_links_guardian_status_idx
  ON public.parent_student_links (guardian_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS parent_student_links_student_status_idx
  ON public.parent_student_links (student_id, status);

ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_student_links FORCE ROW LEVEL SECURITY;

CREATE POLICY parent_student_links_admin_manage
ON public.parent_student_links FOR ALL
USING (app_current_user_role() = 'admin')
WITH CHECK (app_current_user_role() = 'admin');

CREATE POLICY parent_student_links_guardian_read
ON public.parent_student_links FOR SELECT
USING (guardian_id = app_current_user_id() AND app_current_user_role() = 'guardian');

CREATE POLICY parent_student_links_guardian_accept
ON public.parent_student_links FOR UPDATE
USING (
  guardian_id = app_current_user_id()
  AND app_current_user_role() = 'guardian'
  AND status IN ('pending', 'active')
)
WITH CHECK (
  guardian_id = app_current_user_id()
  AND app_current_user_role() = 'guardian'
  AND status IN ('active', 'revoked')
);

CREATE POLICY app_users_guardian_linked_student_read
ON public.app_users FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND role = 'student'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = app_users.id
      AND psl.status = 'active'
  )
);

CREATE POLICY class_enrollments_guardian_linked_student_read
ON public.class_enrollments FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND status = 'active'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = class_enrollments.student_id
      AND psl.status = 'active'
  )
);

CREATE POLICY classes_guardian_linked_student_read
ON public.classes FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.class_enrollments ce
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE ce.class_id = classes.id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY class_subjects_guardian_linked_student_read
ON public.class_subjects FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.class_enrollments ce
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE ce.class_id = class_subjects.class_id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY learning_materials_guardian_linked_student_read
ON public.learning_materials FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND publication_status = 'published'
  AND EXISTS (
    SELECT 1
    FROM public.class_subjects cs
    JOIN public.class_enrollments ce ON ce.class_id = cs.class_id
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE cs.id = learning_materials.class_subject_id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY student_progress_guardian_linked_student_read
ON public.student_progress FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = student_progress.student_id
      AND psl.status = 'active'
  )
);

REVOKE ALL ON public.parent_student_links FROM PUBLIC;
GRANT SELECT (id, guardian_id, student_id, status, accepted_at, revoked_at, created_at, updated_at)
ON public.parent_student_links TO les_cadas_runtime;
GRANT INSERT (guardian_id, student_id, status, invitation_token_hash,
  invitation_expires_at, invited_by, consent_verified_by, consent_verified_at)
ON public.parent_student_links TO les_cadas_runtime;

-- State transitions are performed through narrow SECURITY DEFINER functions.
-- FORCE RLS remains active inside these functions and evaluates the transaction-local
-- guardian identity set by withUserContext().
CREATE OR REPLACE FUNCTION public.accept_guardian_invitation(p_token_hash text)
RETURNS TABLE(student_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'active',
      invitation_token_hash = NULL,
      invitation_expires_at = NULL,
      accepted_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE link.guardian_id = public.app_current_user_id()
    AND public.app_current_user_role() = 'guardian'
    AND link.status = 'pending'
    AND link.invitation_token_hash = p_token_hash
    AND link.invitation_expires_at > pg_catalog.now()
  RETURNING link.student_id;
$function$;
REVOKE ALL ON FUNCTION public.accept_guardian_invitation(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_guardian_invitation(text) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.revoke_guardian_student_link(p_student_id uuid)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'revoked',
      invitation_token_hash = NULL,
      invitation_expires_at = NULL,
      revoked_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE link.guardian_id = public.app_current_user_id()
    AND public.app_current_user_role() = 'guardian'
    AND link.student_id = p_student_id
    AND link.status IN ('pending', 'active')
  RETURNING link.id;
$function$;

REVOKE ALL ON FUNCTION public.revoke_guardian_student_link(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.revoke_guardian_student_link(uuid) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.reissue_guardian_invitation(
  p_guardian_id uuid,
  p_student_id uuid,
  p_token_hash text,
  p_expires_at timestamptz
)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'pending',
      invitation_token_hash = p_token_hash,
      invitation_expires_at = p_expires_at,
      invited_by = public.app_current_user_id(),
      consent_verified_by = public.app_current_user_id(),
      consent_verified_at = pg_catalog.now(),
      accepted_at = NULL,
      revoked_at = NULL,
      updated_at = pg_catalog.now()
  WHERE public.app_current_user_role() = 'admin'
    AND link.guardian_id = p_guardian_id
    AND link.student_id = p_student_id
    AND (
      link.status = 'revoked'
      OR (link.status = 'pending' AND link.invitation_expires_at <= pg_catalog.now())
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS guardian
      WHERE guardian.id = p_guardian_id AND guardian.role = 'guardian' AND guardian.is_active = true
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS student
      WHERE student.id = p_student_id AND student.role = 'student' AND student.is_active = true
    )
  RETURNING link.id;
$function$;
REVOKE ALL ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('010_guardian_student_links', 'Guardian accounts, invitation consent, and read-only linked-student access')
ON CONFLICT (version) DO NOTHING;

    AND link.status = 'pending'
    AND link.invitation_token_hash = p_token_hash
    AND link.invitation_expires_at > pg_catalog.now()
  RETURNING link.student_id;
$function$;
REVOKE ALL ON FUNCTION public.accept_guardian_invitation(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_guardian_invitation(text) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.revoke_guardian_student_link(p_student_id uuid)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'revoked',
      invitation_token_hash = NULL,
      invitation_expires_at = NULL,
      revoked_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE link.guardian_id = public.app_current_user_id()
    AND public.app_current_user_role() = 'guardian'
    AND link.student_id = p_student_id
    AND link.status IN ('pending', 'active')
  RETURNING link.id;
$function$;

REVOKE ALL ON FUNCTION public.revoke_guardian_student_link(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.revoke_guardian_student_link(uuid) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.reissue_guardian_invitation(
  p_guardian_id uuid,
  p_student_id uuid,
  p_token_hash text,
  p_expires_at timestamptz
)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'pending',
      invitation_token_hash = p_token_hash,
      invitation_expires_at = p_expires_at,
      invited_by = public.app_current_user_id(),
      consent_verified_by = public.app_current_user_id(),
      consent_verified_at = pg_catalog.now(),
      accepted_at = NULL,
      revoked_at = NULL,
      updated_at = pg_catalog.now()
  WHERE public.app_current_user_role() = 'admin'
    AND link.guardian_id = p_guardian_id
    AND link.student_id = p_student_id
    AND (
      link.status = 'revoked'
      OR (link.status = 'pending' AND link.invitation_expires_at <= pg_catalog.now())
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS guardian
      WHERE guardian.id = p_guardian_id AND guardian.role = 'guardian' AND guardian.is_active = true
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS student
      WHERE student.id = p_student_id AND student.role = 'student' AND student.is_active = true
    )
  RETURNING link.id;
$function$;
REVOKE ALL ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('010_guardian_student_links', 'Guardian accounts, invitation consent, and read-only linked-student access')
ON CONFLICT (version) DO NOTHING;
),
  invitation_expires_at timestamptz,
  invited_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  consent_verified_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  consent_verified_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT parent_student_links_not_self CHECK (guardian_id <> student_id),
  CONSTRAINT parent_student_links_pair_uq UNIQUE (guardian_id, student_id),
  CONSTRAINT parent_student_links_invitation_state_ck CHECK (
    (status = 'pending' AND invitation_token_hash IS NOT NULL AND invitation_expires_at IS NOT NULL)
    OR (status IN ('active', 'revoked') AND invitation_token_hash IS NULL AND invitation_expires_at IS NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS parent_student_links_invitation_hash_uq
  ON public.parent_student_links (invitation_token_hash) WHERE invitation_token_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS parent_student_links_guardian_status_idx
  ON public.parent_student_links (guardian_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS parent_student_links_student_status_idx
  ON public.parent_student_links (student_id, status);

ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_student_links FORCE ROW LEVEL SECURITY;

CREATE POLICY parent_student_links_admin_manage
ON public.parent_student_links FOR ALL
USING (app_current_user_role() = 'admin')
WITH CHECK (app_current_user_role() = 'admin');

CREATE POLICY parent_student_links_guardian_read
ON public.parent_student_links FOR SELECT
USING (guardian_id = app_current_user_id() AND app_current_user_role() = 'guardian');

CREATE POLICY parent_student_links_guardian_accept
ON public.parent_student_links FOR UPDATE
USING (
  guardian_id = app_current_user_id()
  AND app_current_user_role() = 'guardian'
  AND status IN ('pending', 'active')
)
WITH CHECK (
  guardian_id = app_current_user_id()
  AND app_current_user_role() = 'guardian'
  AND status IN ('active', 'revoked')
);

CREATE POLICY app_users_guardian_linked_student_read
ON public.app_users FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND role = 'student'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = app_users.id
      AND psl.status = 'active'
  )
);

CREATE POLICY class_enrollments_guardian_linked_student_read
ON public.class_enrollments FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND status = 'active'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = class_enrollments.student_id
      AND psl.status = 'active'
  )
);

CREATE POLICY classes_guardian_linked_student_read
ON public.classes FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.class_enrollments ce
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE ce.class_id = classes.id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY class_subjects_guardian_linked_student_read
ON public.class_subjects FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.class_enrollments ce
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE ce.class_id = class_subjects.class_id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY learning_materials_guardian_linked_student_read
ON public.learning_materials FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND publication_status = 'published'
  AND EXISTS (
    SELECT 1
    FROM public.class_subjects cs
    JOIN public.class_enrollments ce ON ce.class_id = cs.class_id
    JOIN public.parent_student_links psl ON psl.student_id = ce.student_id
    WHERE cs.id = learning_materials.class_subject_id
      AND ce.status = 'active'
      AND psl.guardian_id = app_current_user_id()
      AND psl.status = 'active'
  )
);

CREATE POLICY student_progress_guardian_linked_student_read
ON public.student_progress FOR SELECT
USING (
  app_current_user_role() = 'guardian'
  AND EXISTS (
    SELECT 1 FROM public.parent_student_links psl
    WHERE psl.guardian_id = app_current_user_id()
      AND psl.student_id = student_progress.student_id
      AND psl.status = 'active'
  )
);

REVOKE ALL ON public.parent_student_links FROM PUBLIC;
GRANT SELECT (id, guardian_id, student_id, status, accepted_at, revoked_at, created_at, updated_at)
ON public.parent_student_links TO les_cadas_runtime;
GRANT INSERT (guardian_id, student_id, status, invitation_token_hash,
  invitation_expires_at, invited_by, consent_verified_by, consent_verified_at)
ON public.parent_student_links TO les_cadas_runtime;

-- State transitions are performed through narrow SECURITY DEFINER functions.
-- FORCE RLS remains active inside these functions and evaluates the transaction-local
-- guardian identity set by withUserContext().
CREATE OR REPLACE FUNCTION public.accept_guardian_invitation(p_token_hash text)
RETURNS TABLE(student_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'active',
      invitation_token_hash = NULL,
      invitation_expires_at = NULL,
      accepted_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE link.guardian_id = public.app_current_user_id()
    AND public.app_current_user_role() = 'guardian'
    AND link.status = 'pending'
    AND link.invitation_token_hash = p_token_hash
    AND link.invitation_expires_at > pg_catalog.now()
  RETURNING link.student_id;
$function$;
REVOKE ALL ON FUNCTION public.accept_guardian_invitation(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_guardian_invitation(text) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.revoke_guardian_student_link(p_student_id uuid)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'revoked',
      invitation_token_hash = NULL,
      invitation_expires_at = NULL,
      revoked_at = pg_catalog.now(),
      updated_at = pg_catalog.now()
  WHERE link.guardian_id = public.app_current_user_id()
    AND public.app_current_user_role() = 'guardian'
    AND link.student_id = p_student_id
    AND link.status IN ('pending', 'active')
  RETURNING link.id;
$function$;

REVOKE ALL ON FUNCTION public.revoke_guardian_student_link(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.revoke_guardian_student_link(uuid) TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION public.reissue_guardian_invitation(
  p_guardian_id uuid,
  p_student_id uuid,
  p_token_hash text,
  p_expires_at timestamptz
)
RETURNS TABLE(link_id uuid)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  UPDATE public.parent_student_links AS link
  SET status = 'pending',
      invitation_token_hash = p_token_hash,
      invitation_expires_at = p_expires_at,
      invited_by = public.app_current_user_id(),
      consent_verified_by = public.app_current_user_id(),
      consent_verified_at = pg_catalog.now(),
      accepted_at = NULL,
      revoked_at = NULL,
      updated_at = pg_catalog.now()
  WHERE public.app_current_user_role() = 'admin'
    AND link.guardian_id = p_guardian_id
    AND link.student_id = p_student_id
    AND (
      link.status = 'revoked'
      OR (link.status = 'pending' AND link.invitation_expires_at <= pg_catalog.now())
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS guardian
      WHERE guardian.id = p_guardian_id AND guardian.role = 'guardian' AND guardian.is_active = true
    )
    AND EXISTS (
      SELECT 1 FROM public.app_users AS student
      WHERE student.id = p_student_id AND student.role = 'student' AND student.is_active = true
    )
  RETURNING link.id;
$function$;
REVOKE ALL ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reissue_guardian_invitation(uuid, uuid, text, timestamptz) TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('010_guardian_student_links', 'Guardian accounts, invitation consent, and read-only linked-student access')
ON CONFLICT (version) DO NOTHING;
