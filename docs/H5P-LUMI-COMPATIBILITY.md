# H5P / Lumi Desktop Compatibility Acceptance

Date: 2026-12-24  
Status: **Prepared — real Lumi export evidence pending**

## What is implemented

The package validator currently checks:
- ZIP archive extension and bounded archive size;
- file count, duplicate paths, path traversal, symlinks, encrypted entries and compression ratio;
- maximum expanded size;
- root `h5p.json` and `content/content.json`;
- manifest fields, runnable main library, declared library versions, `semantics.json`, and declared JS/CSS resources;
- extraction into a controlled directory after validation.

The current runtime uses `h5p-standalone 3.8.2`. Browser acceptance fixtures exercise player loading, question rendering, answer submission and xAPI forwarding. They use generated fixture packages and mocked API responses.

## What is not proven

No genuine `.h5p` package exported by Lumi Desktop has been provided or verified in this repository. Therefore this work does **not** certify Lumi Desktop interoperability. Fixture playback is not a substitute for testing an actual export.

## Required real-export acceptance record

For each supplied Lumi export, record:
1. SHA-256 of the original `.h5p` file and Lumi Desktop version used to export it.
2. Validator result and parsed `h5p.json` main library + version + dependency closure.
3. Upload API response, persisted version metadata and archive checksum.
4. Student authorization check for an actively enrolled student in a published class.
5. H5P player initialization and loading of all library assets.
6. At least two answered events sent in quick succession; both are recorded in order.
7. A retry of the same event ID is reported as duplicate and does not increment attempt count.
8. Raw/max scores are preserved and best score is normalized to percentage.
9. A student outside the class and a non-student role are denied.
10. Backup/restore and checksum round-trip for the package archive and assets after durable Neon storage is implemented.

## Owner input required

Upload at least one genuine Lumi Desktop `.h5p` export (preferably the most representative activity intended for production). Without that artifact, the Lumi-specific compatibility evidence remains BLOCKED_INPUT.
