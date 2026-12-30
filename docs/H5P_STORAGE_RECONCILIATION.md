# H5P Storage Reconciliation & Operations Preflight

> **Current-status reconciliation — 2026-12-26.** This document preserves historical implementation/evidence entries; older status statements are not the live project state. Current authority: [Master Roadmap Section 13.60](ROADMAP.md). Main baseline before documentation sync: `85c652efedfddb4b5461f752bc74e2e01d082e6c`, CI #717 PASS; latest code-bearing SHA `dc9daf5ee90823fe8af549b1a56308d6c948575e`, CI #715 PASS. Approved scope: Neon Production read-only, H5P isolation design-only, deployment prohibited. H5P preview, Student asset delivery and publication remain fail-closed until isolated content origin implementation and security acceptance. No paid hosting/domain/storage trial or DNS/service provisioning is approved. Synthetic fixtures are not genuine Lumi or live Production evidence.


Status: SOURCE REVIEW / PRODUCTION UNVERIFIED.  
Date: 2026-12-25. No Production query, write, migration, grant, or RLS change performed.

## Runtime adapter contract

Production code selects `NeonH5PPackageStorage` in `backend/src/h5p-storage.ts`. The adapter stages an uploaded archive in a temporary directory for validation/extraction, computes archive and per-asset SHA-256 checksums, and persists archive plus extracted assets as BYTEA rows inside the caller's transaction.

| Runtime operation | Source-level table/column | Intended invariant |
|---|---|---|
| Archive write | `h5p_package_blobs(storage_key, material_id, package_sha256, package_archive, archive_bytes, uploaded_by)` | Immutable archive key is material ID + SHA-256; archive length matches bytes |
| Extracted asset write | `h5p_package_assets(storage_key, asset_path, content_type, asset_bytes, asset_sha256)` | Unique asset path per package; checksum and bounded path |
| Current package pointer | `h5p_packages.storage_key` | Points to the selected package storage key |
| Version history | `h5p_package_versions.storage_key` | Immutable package version metadata |
| Player read | `readAsset(storageKey, relativePath, actor)` | Path validation and scoped route query precede asset read |

## Migration 006 source review

Repository migration `database/migrations/006_h5p_neon_durable_storage.sql` creates the blob and asset tables, enables RLS, defines select/insert policies, adds NOT VALID foreign keys from package metadata, grants runtime SELECT/INSERT, and revokes runtime UPDATE/DELETE plus PUBLIC table access.

This is only a source review. **Do not infer that migration 006 is applied in Neon Production.** The live schema, exact role grants, RLS policy state, constraints and table sizes remain unverified until an explicitly approved read-only Production preflight.

## Reconciliation checklist

- [ ] Confirm applied migration ledger matches repository migration set (read-only, explicit approval required).
- [ ] Confirm runtime role names and least-privilege grants match the migration's `les_cadas_runtime` assumption.
- [ ] Confirm RLS is enabled and policies are present for both tables.
- [ ] Confirm metadata FK constraints are validated after legacy storage migration plan.
- [ ] Confirm current `h5p_packages` and every version row references an existing blob.
- [ ] Confirm every asset row belongs to an existing blob and checksums match.
- [ ] Confirm orphan blobs/assets and orphan metadata counts with read-only queries.
- [ ] Confirm archive/asset byte limits align across Express, validator, migration and extraction.
- [ ] Confirm backup includes BYTEA tables, restore procedure, checksum verification and recovery RTO/RPO.
- [ ] Confirm rollback path does not delete package bytes while metadata may still reference them.

## Retention and recovery policy proposal

- Package versions are immutable; no in-place overwrite.
- Active package pointer must reference a retained immutable version.
- Never delete a blob while referenced by `h5p_packages` or `h5p_package_versions`.
- Orphan detection is report-only by default; deletion requires a separate approved retention job and audit trail.
- Retention duration and legal/business hold are policy decisions; do not invent a duration in code.
- Failed upload transaction must leave neither partial metadata nor partial blob/asset rows.
- Recovery must verify archive checksum, asset checksums, metadata references, and playback availability after restore.
- Any destructive cleanup requires a dry-run report, explicit approval, and recoverable backup.

## Known risks requiring code/DB reconciliation

1. Migration 006 adds foreign keys as NOT VALID; validation status is unknown.
2. Migration uses role name `les_cadas_runtime`; runtime connection role configuration is not verified here.
3. Storage adapter's immutable insert behavior depends on matching existing checksum/byte count and per-asset hashes; integration must prove conflict behavior.
4. Package retention/deletion is not implemented as an automated production job.
5. A local filesystem adapter exists for development only; production path uses Neon BYTEA.
6. Backup/restore of large BYTEA package rows and practical storage limits have not been proven by an approved restore exercise.

## Approval boundary

No Neon Production access, migration execution, schema/grant/RLS mutation, package cleanup, account provisioning, deployment or DNS change is authorized by this document.


## Production read-only reconciliation — 2026-12-26

- H5P Production counts: packages 0, blobs 0, versions 0, assets 0, H5P learning materials 0, published H5P materials 0; schema_migrations 8.
- Application source uses PostgreSQL BYTEA archive/asset storage. Neon Object Storage is enabled but no bucket exists and the app does not use it.
- No data write, migration, grant/RLS change, or recovery operation was performed. There were no H5P records to reconcile.
- BYTEA remains the initial design; delivery remains fail-closed pending isolated content-origin acceptance. Backup/restore remains unverified.


## H5P archive CI checkpoint — 2026-12-30

- CI #1150 ran the archive suite on `10a3823873d1d8f0eebc32c0e1f8ce23050222b3`: 15 tests passed; both synthetic fixture packages built and validated.
- CRC corruption is now deterministic by altering the central-directory CRC field rather than a compressed payload byte.
- Follow-up source commit adds truncated-archive and encrypted-member flag tests. Their CI result is pending and must be checked against the exact current `main` SHA.
- CI #1150's overall workflow failure came later from two unrelated API contract tests. This does not certify the entire LMS CI as green.
