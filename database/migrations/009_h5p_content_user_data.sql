-- LES CADAS LMS migration 009: durable per-student H5P resume state.
-- Prepared for review only. Do NOT apply to Neon Production without explicit approval.
-- H5P state is separate from xAPI scoring/attempt events and never changes attempt counts.

CREATE TABLE IF NOT EXISTS public.h5p_content_user_data (
  student_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  material_id uuid NOT NULL REFERENCES public.learning_materials(id) ON DELETE CASCADE,
  data_type text NOT NULL CHECK (data_type = 'state'),
  sub_content_id text NOT NULL DEFAULT '*'
    CHECK (length(sub_content_id) BETWEEN 1 AND 128),
  previous_state text NOT NULL
    CHECK (octet_length(previous_state) BETWEEN 1 AND 262144),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, material_id, data_type, sub_content_id)
);

CREATE INDEX IF NOT EXISTS h5p_content_user_data_material_updated_idx
  ON public.h5p_content_user_data (material_id, updated_at DESC);

ALTER TABLE public.h5p_content_user_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.h5p_content_user_data FORCE ROW LEVEL SECURITY;

CREATE POLICY h5p_content_user_data_student_scope
ON public.h5p_content_user_data
FOR ALL
USING (
  student_id = app_current_user_id()
  AND app_current_user_role() = 'student'
  AND EXISTS (
    SELECT 1
    FROM public.learning_materials lm
    JOIN public.class_subjects cs ON cs.id = lm.class_subject_id
    JOIN public.class_enrollments ce ON ce.class_id = cs.class_id
    WHERE lm.id = h5p_content_user_data.material_id
      AND lm.content_kind = 'h5p'
      AND lm.publication_status = 'published'
      AND ce.student_id = app_current_user_id()
      AND ce.status = 'active'
  )
)
WITH CHECK (
  student_id = app_current_user_id()
  AND app_current_user_role() = 'student'
  AND EXISTS (
    SELECT 1
    FROM public.learning_materials lm
    JOIN public.class_subjects cs ON cs.id = lm.class_subject_id
    JOIN public.class_enrollments ce ON ce.class_id = cs.class_id
    WHERE lm.id = h5p_content_user_data.material_id
      AND lm.content_kind = 'h5p'
      AND lm.publication_status = 'published'
      AND ce.student_id = app_current_user_id()
      AND ce.status = 'active'
  )
);

REVOKE ALL ON public.h5p_content_user_data FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.h5p_content_user_data TO les_cadas_runtime;

INSERT INTO public.schema_migrations (version, description)
VALUES ('009_h5p_content_user_data', 'Persist per-student H5P contentUserData for exact-state resume')
ON CONFLICT (version) DO NOTHING;
