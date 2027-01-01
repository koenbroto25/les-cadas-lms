-- Migration sequence 017: H5P storage backend metadata and staged cutover contract.
-- Historical schema_migrations key remains 016_h5p_metadata_blob_cutover for compatibility.
-- This migration is intentionally additive: it does not copy, rewrite, or delete BYTEA data.
-- Apply only after a separately approved Production backup and migration window.

ALTER TABLE public.h5p_packages
  ADD COLUMN IF NOT EXISTS storage_backend text NOT NULL DEFAULT 'neon_bytea',
  ADD COLUMN IF NOT EXISTS storage_object_prefix text,
  ADD COLUMN IF NOT EXISTS storage_manifest jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS storage_state text NOT NULL DEFAULT 'ready';

ALTER TABLE public.h5p_package_versions
  ADD COLUMN IF NOT EXISTS storage_backend text NOT NULL DEFAULT 'neon_bytea',
  ADD COLUMN IF NOT EXISTS storage_object_prefix text,
  ADD COLUMN IF NOT EXISTS storage_manifest jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS storage_state text NOT NULL DEFAULT 'ready';

-- Remove only the legacy FK that required every storage_key to have a BYTEA row.
-- Keep h5p_package_blobs and h5p_package_assets intact for legacy reads/rollback.
ALTER TABLE public.h5p_packages
  DROP CONSTRAINT IF EXISTS h5p_packages_storage_blob_fk;
ALTER TABLE public.h5p_package_versions
  DROP CONSTRAINT IF EXISTS h5p_package_versions_storage_blob_fk;

ALTER TABLE public.h5p_packages
  DROP CONSTRAINT IF EXISTS h5p_packages_storage_backend_check,
  DROP CONSTRAINT IF EXISTS h5p_packages_storage_state_check,
  DROP CONSTRAINT IF EXISTS h5p_packages_blob_manifest_check;
ALTER TABLE public.h5p_package_versions
  DROP CONSTRAINT IF EXISTS h5p_package_versions_storage_backend_check,
  DROP CONSTRAINT IF EXISTS h5p_package_versions_storage_state_check,
  DROP CONSTRAINT IF EXISTS h5p_package_versions_blob_manifest_check;

ALTER TABLE public.h5p_packages
  ADD CONSTRAINT h5p_packages_storage_backend_check
    CHECK (storage_backend IN ('neon_bytea', 'vercel_blob')),
  ADD CONSTRAINT h5p_packages_storage_state_check
    CHECK (storage_state IN ('staged', 'ready', 'failed', 'retired')),
  ADD CONSTRAINT h5p_packages_blob_manifest_check
    CHECK (
      storage_backend = 'neon_bytea'
      OR (storage_object_prefix IS NOT NULL
          AND jsonb_typeof(storage_manifest) = 'object'
          AND storage_manifest <> '{}'::jsonb)
    );

ALTER TABLE public.h5p_package_versions
  ADD CONSTRAINT h5p_package_versions_storage_backend_check
    CHECK (storage_backend IN ('neon_bytea', 'vercel_blob')),
  ADD CONSTRAINT h5p_package_versions_storage_state_check
    CHECK (storage_state IN ('staged', 'ready', 'failed', 'retired')),
  ADD CONSTRAINT h5p_package_versions_blob_manifest_check
    CHECK (
      storage_backend = 'neon_bytea'
      OR (storage_object_prefix IS NOT NULL
          AND jsonb_typeof(storage_manifest) = 'object'
          AND storage_manifest <> '{}'::jsonb)
    );

CREATE INDEX IF NOT EXISTS h5p_packages_storage_backend_state_idx
  ON public.h5p_packages (storage_backend, storage_state);
CREATE INDEX IF NOT EXISTS h5p_package_versions_storage_backend_state_idx
  ON public.h5p_package_versions (storage_backend, storage_state);

-- Read-only reconciliation view. The operator compares these committed manifests
-- with a private Blob list; no object is deleted by this migration or this view.
CREATE OR REPLACE VIEW public.h5p_blob_reconciliation_metadata AS
SELECT
  'package'::text AS record_kind,
  hp.material_id,
  hp.storage_key,
  hp.storage_object_prefix,
  hp.storage_manifest,
  hp.storage_state,
  hp.package_sha256,
  hp.created_at AS updated_at
FROM public.h5p_packages hp
WHERE hp.storage_backend = 'vercel_blob'
UNION ALL
SELECT
  'version'::text AS record_kind,
  hpv.material_id,
  hpv.storage_key,
  hpv.storage_object_prefix,
  hpv.storage_manifest,
  hpv.storage_state,
  hpv.package_sha256,
  hpv.created_at AS updated_at
FROM public.h5p_package_versions hpv
WHERE hpv.storage_backend = 'vercel_blob';

COMMENT ON VIEW public.h5p_blob_reconciliation_metadata IS
  'Read-only metadata inventory for private Blob reconciliation; never authorizes object deletion.';

INSERT INTO public.schema_migrations (version, description)
VALUES ('016_h5p_metadata_blob_cutover', 'Additive H5P storage backend metadata for staged private Blob cutover; retain legacy BYTEA')
ON CONFLICT (version) DO NOTHING;
