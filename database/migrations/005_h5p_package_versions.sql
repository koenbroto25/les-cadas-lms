-- Versioned H5P package metadata with teacher/admin write scope and enrolled playback visibility.
CREATE TABLE IF NOT EXISTS public.h5p_package_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid NOT NULL REFERENCES public.learning_materials(id) ON DELETE CASCADE,
  version_number integer NOT NULL CHECK (version_number > 0),
  package_name text NOT NULL,
  package_version text NOT NULL,
  content_type text NOT NULL,
  storage_key text NOT NULL,
  package_sha256 text NOT NULL CHECK (package_sha256 ~ '^[a-f0-9]{64}$'),
  library_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  uploaded_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (material_id, version_number),
  UNIQUE (material_id, package_sha256)
);
CREATE INDEX IF NOT EXISTS h5p_package_versions_material_created_idx
  ON public.h5p_package_versions (material_id, created_at DESC);
ALTER TABLE public.h5p_package_versions ENABLE ROW LEVEL SECURITY;

-- Replace the legacy broad package SELECT policy with role/workspace-scoped visibility.
DROP POLICY IF EXISTS h5p_packages_select ON public.h5p_packages;
CREATE POLICY h5p_packages_select ON public.h5p_packages
FOR SELECT USING (
  app_current_user_role() = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.learning_materials lm
    JOIN public.class_subjects cs ON cs.id = lm.class_subject_id
    JOIN public.class_teachers ct ON ct.class_id = cs.class_id
    WHERE lm.id = h5p_packages.material_id AND ct.teacher_id = app_current_user_id()
  )
  OR EXISTS (
    SELECT 1 FROM public.learning_materials lm
    JOIN public.class_subjects cs ON cs.id = lm.class_subject_id
    JOIN public.class_enrollments ce ON ce.class_id = cs.class_id
    WHERE lm.id = h5p_packages.material_id
      AND lm.publication_status = 'published'
      AND ce.student_id = app_current_user_id() AND ce.status = 'active'
  )
);


DROP POLICY IF EXISTS h5p_packages_teacher_admin_update ON public.h5p_packages;
CREATE POLICY h5p_packages_teacher_admin_update ON public.h5p_packages
FOR UPDATE
USING (app_current_user_role() = 'admin' OR EXISTS (
  SELECT 1 FROM public.learning_materials lm
  JOIN public.class_subjects cs ON cs.id = lm.class_subject_id
  JOIN public.class_teachers ct ON ct.class_id = cs.class_id
  WHERE lm.id = h5p_packages.material_id AND ct.teacher_id = app_current_user_id()
))
WITH CHECK (app_current_user_role() = 'admin' OR (uploaded_by = app_current_user_id() AND EXISTS (
  SELECT 1 FROM public.learning_materials lm
  JOIN public.class_subjects cs ON cs.id = lm.class_subject_id
  JOIN public.class_teachers ct ON ct.class_id = cs.class_id
  WHERE lm.id = h5p_packages.material_id AND ct.teacher_id = app_current_user_id()
)));

DROP POLICY IF EXISTS h5p_package_versions_select ON public.h5p_package_versions;
CREATE POLICY h5p_package_versions_select ON public.h5p_package_versions
FOR SELECT USING (
  app_current_user_role() = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.learning_materials lm
    JOIN public.class_subjects cs ON cs.id = lm.class_subject_id
    JOIN public.class_teachers ct ON ct.class_id = cs.class_id
    WHERE lm.id = h5p_package_versions.material_id AND ct.teacher_id = app_current_user_id()
  )
  OR EXISTS (
    SELECT 1 FROM public.learning_materials lm
    JOIN public.class_subjects cs ON cs.id = lm.class_subject_id
    JOIN public.class_enrollments ce ON ce.class_id = cs.class_id
    WHERE lm.id = h5p_package_versions.material_id
      AND lm.publication_status = 'published'
      AND ce.student_id = app_current_user_id() AND ce.status = 'active'
  )
);
DROP POLICY IF EXISTS h5p_package_versions_insert ON public.h5p_package_versions;
CREATE POLICY h5p_package_versions_insert ON public.h5p_package_versions
FOR INSERT WITH CHECK (
  app_current_user_role() = 'admin'
  OR (uploaded_by = app_current_user_id() AND EXISTS (
    SELECT 1 FROM public.learning_materials lm
    JOIN public.class_subjects cs ON cs.id = lm.class_subject_id
    JOIN public.class_teachers ct ON ct.class_id = cs.class_id
    WHERE lm.id = h5p_package_versions.material_id AND ct.teacher_id = app_current_user_id()
  ))
);
GRANT SELECT, INSERT ON public.h5p_package_versions TO les_cadas_runtime;
GRANT UPDATE ON public.h5p_packages TO les_cadas_runtime;
REVOKE ALL ON TABLE public.h5p_package_versions FROM PUBLIC;
INSERT INTO public.schema_migrations (version, description)
VALUES ('005_h5p_package_versions', 'Versioned H5P package metadata with RLS')
ON CONFLICT (version) DO NOTHING;
