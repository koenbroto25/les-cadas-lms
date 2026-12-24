-- Durable H5P bytes and extracted assets stored in the canonical Neon database.
-- Depends on 005_h5p_package_versions. This migration is prepared only; Production apply
-- requires explicit user approval. Package bytes are never stored on local/ephemeral disk.
CREATE TABLE IF NOT EXISTS public.h5p_package_blobs (
  storage_key text PRIMARY KEY,
  material_id uuid NOT NULL REFERENCES public.learning_materials(id) ON DELETE CASCADE,
  package_sha256 text NOT NULL CHECK (package_sha256 ~ '^[a-f0-9]{64}$'),
  package_archive bytea NOT NULL,
  archive_bytes bigint NOT NULL CHECK (archive_bytes BETWEEN 1 AND 20971520),
  uploaded_by uuid NOT NULL REFERENCES public.app_users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (material_id, package_sha256),
  CHECK (storage_key = material_id::text || '/' || package_sha256),
  CHECK (octet_length(package_archive) = archive_bytes)
);
CREATE INDEX IF NOT EXISTS h5p_package_blobs_material_created_idx
  ON public.h5p_package_blobs (material_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.h5p_package_assets (
  storage_key text NOT NULL REFERENCES public.h5p_package_blobs(storage_key) ON DELETE CASCADE,
  asset_path text NOT NULL CHECK (length(asset_path) BETWEEN 1 AND 512 AND left(asset_path, 1) <> '/' AND position(chr(92) in asset_path) = 0 AND position(':' in asset_path) = 0 AND asset_path !~ '(^|/)\.\.?(/|$)'),
  content_type text NOT NULL CHECK (
    content_type IN ('application/javascript','application/json','application/octet-stream',
                     'application/xml','font/woff','font/woff2','image/gif','image/jpeg',
                     'image/png','image/svg+xml','image/webp','text/css','text/html','text/plain')
  ),
  asset_bytes bytea NOT NULL,
  asset_sha256 text NOT NULL CHECK (asset_sha256 ~ '^[a-f0-9]{64}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (storage_key, asset_path),
  CHECK (octet_length(asset_bytes) <= 52428800)
);
CREATE INDEX IF NOT EXISTS h5p_package_assets_storage_idx
  ON public.h5p_package_assets (storage_key);

ALTER TABLE public.h5p_package_blobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.h5p_package_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY h5p_package_blobs_select ON public.h5p_package_blobs
FOR SELECT USING (
  app_current_user_role() = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.class_subjects cs
    JOIN public.class_teachers ct ON ct.class_id = cs.class_id
    WHERE cs.id = (SELECT lm.class_subject_id FROM public.learning_materials lm WHERE lm.id = h5p_package_blobs.material_id)
      AND ct.teacher_id = app_current_user_id()
  )
  OR EXISTS (
    SELECT 1 FROM public.learning_materials lm
    JOIN public.class_subjects cs ON cs.id = lm.class_subject_id
    JOIN public.class_enrollments ce ON ce.class_id = cs.class_id
    WHERE lm.id = h5p_package_blobs.material_id AND lm.publication_status = 'published'
      AND ce.student_id = app_current_user_id() AND ce.status = 'active'
  )
);
CREATE POLICY h5p_package_blobs_insert ON public.h5p_package_blobs
FOR INSERT WITH CHECK (
  app_current_user_role() = 'admin'
  OR (uploaded_by = app_current_user_id() AND EXISTS (
    SELECT 1 FROM public.learning_materials lm
    JOIN public.class_subjects cs ON cs.id = lm.class_subject_id
    JOIN public.class_teachers ct ON ct.class_id = cs.class_id
    WHERE lm.id = h5p_package_blobs.material_id AND ct.teacher_id = app_current_user_id()
  ))
);

CREATE POLICY h5p_package_assets_select ON public.h5p_package_assets
FOR SELECT USING (EXISTS (
  SELECT 1 FROM public.h5p_package_blobs b WHERE b.storage_key = h5p_package_assets.storage_key
));
CREATE POLICY h5p_package_assets_insert ON public.h5p_package_assets
FOR INSERT WITH CHECK (EXISTS (
  SELECT 1 FROM public.h5p_package_blobs b
  WHERE b.storage_key = h5p_package_assets.storage_key
    AND (app_current_user_role() = 'admin'
      OR (b.uploaded_by = app_current_user_id() AND EXISTS (
        SELECT 1 FROM public.learning_materials lm
        JOIN public.class_subjects cs ON cs.id = lm.class_subject_id
        JOIN public.class_teachers ct ON ct.class_id = cs.class_id
        WHERE lm.id = b.material_id AND ct.teacher_id = app_current_user_id()
      )))
));

-- Enforce that new metadata rows point to a persisted blob while allowing pre-existing
-- filesystem-backed rows to remain visible until a separately approved migration plan.
ALTER TABLE public.h5p_packages
  ADD CONSTRAINT h5p_packages_storage_blob_fk
  FOREIGN KEY (storage_key) REFERENCES public.h5p_package_blobs(storage_key) NOT VALID;
ALTER TABLE public.h5p_package_versions
  ADD CONSTRAINT h5p_package_versions_storage_blob_fk
  FOREIGN KEY (storage_key) REFERENCES public.h5p_package_blobs(storage_key) NOT VALID;

GRANT SELECT, INSERT ON public.h5p_package_blobs TO les_cadas_runtime;
GRANT SELECT, INSERT ON public.h5p_package_assets TO les_cadas_runtime;
REVOKE UPDATE, DELETE ON public.h5p_package_blobs FROM les_cadas_runtime;
REVOKE UPDATE, DELETE ON public.h5p_package_assets FROM les_cadas_runtime;
REVOKE UPDATE, DELETE ON public.h5p_package_versions FROM les_cadas_runtime;
REVOKE ALL ON TABLE public.h5p_package_blobs FROM PUBLIC;
REVOKE ALL ON TABLE public.h5p_package_assets FROM PUBLIC;

INSERT INTO public.schema_migrations (version, description)
VALUES ('006_h5p_neon_durable_storage', 'Store H5P archives and extracted assets in canonical Neon database')
ON CONFLICT (version) DO NOTHING;
