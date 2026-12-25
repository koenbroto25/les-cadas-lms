# ADR-006 — Durable H5P package storage in canonical Neon Production

- Status: **Source adapter implemented; Production migration/application and operational acceptance unverified**
- Date: 2026-12-24
- Scope: LES CADAS LMS H5P package archive, version history, and asset delivery.
- Constraints: exactly one GitHub repository branch (`main`) and one Neon Production database branch (`main`); no new external storage service, local DB, staging DB, disposable DB, or preview environment.

## Decision

Store the original `.h5p` archive and every validated extracted runtime asset as `bytea` rows in the existing Neon Production database `les_cadas_lms`. The metadata rows in `h5p_packages` and `h5p_package_versions` continue to use the stable `storage_key = material_uuid/sha256` identifier. The archive and all extracted assets are written atomically in the same database transaction as package/version metadata.

Tables prepared by migration 006:

- `h5p_package_blobs`: one immutable archive per material/checksum, original bytes, size, uploader and creation time.
- `h5p_package_assets`: extracted relative path, MIME type, bytes and SHA-256, keyed by storage key + asset path.
- Foreign keys from current package and version metadata to the blob table are `NOT VALID` initially. This enforces future writes while preserving any pre-existing filesystem-backed metadata until an explicit backfill/retirement plan exists.

## Limits and safety controls

- Compressed archive: maximum 20 MiB.
- Expanded package: maximum 50 MiB, 500 files, compression ratio 100:1, as enforced by the existing package validator.
- Per extracted asset: maximum 50 MiB at database constraint level; aggregate package size remains bounded by the 50 MiB validator.
- Reject path traversal, absolute paths, symlinks, encrypted archives, duplicate entries, unsupported MIME types, invalid manifests, missing libraries and checksum mismatches.
- Blob and asset tables enable RLS. Admin can read/write; assigned teachers can read/write their own class packages; students can read only packages for published materials in active enrolled classes. Runtime role receives only SELECT/INSERT, not UPDATE/DELETE.
- The existing `storage_key` remains content-addressed, so retries and duplicate uploads are idempotent.
- Backup/restore of archive and assets is part of the same Neon database backup, eliminating split-brain between database metadata and an independently mounted disk.

## Operational consequences

- Production H5P upload and asset delivery must use Neon-backed storage only.
- Filesystem storage is not considered durable and must not be used by Production, even if `H5P_STORAGE_DIR` happens to exist.
- Production code selects the DB-backed adapter. Upload will require migration 006 and its grants/RLS to exist; the Production application state has not been re-certified. Do not infer availability from source code.
- Database size and backup duration increase with H5P package volume. Enforce the limits above and monitor Neon storage/backup usage through the existing project; do not introduce an unapproved storage provider.
- Package retention/deletion is not automatic. A future purge must be an explicit Admin workflow with audit trail and referential checks.

## Migration sequence and approval gate

1. Review/apply migrations 004 and 005 after explicit approval; 005 is needed for version metadata.
2. Review/apply migration 006 after explicit approval; it depends on 005.
3. Source adapter is implemented in `backend/src/h5p-storage.ts`; verify it against the approved schema and tests before enabling it in Production.
4. Source asset delivery reads bytes through the Neon adapter under the authenticated Tutor-assignment or Student-enrollment route context.
5. Verify on actual Production `main` with owner-approved package data and read-only checks afterward. No fixture rows or destructive test writes without separate explicit approval.

## Known limitation

A real Lumi Desktop export is still required to certify compatibility. Generated fixture archives validate the parser/runtime contract only; they are not evidence of Lumi Desktop interoperability.
