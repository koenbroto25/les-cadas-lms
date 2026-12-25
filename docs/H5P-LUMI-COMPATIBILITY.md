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


## Engineering audit checkpoint — CI #366 (2026-12-25)

Exact implementation SHA: `6d303d8f97a9767fa93a228ed19a67d648216989` — CI #366 PASS (run 51754688251). Backend 77/77, frontend unit 6/6, Playwright 29/29, production build 764 modules. No deployment or Production database operation was performed.

### 1. Tutor UX and navigation audit
- PASS: role navigation is exposed through a named `nav`, exactly one current page is marked with `aria-current="page"`, keyboard focus is visible, and mobile/tablet/desktop layouts have no page-level horizontal overflow in the tested journeys.
- PASS: synthetic Tutor journey covers draft creation, H5P upload/validation, preview without xAPI persistence, publication, Student completion, and Tutor result visibility.
- PARTIAL: navigation is client-side component state, not URL-backed routing. Refresh/deep-link/browser back-forward restoration to a selected workspace section is not implemented. Add only if desired product behavior is confirmed.
- PARTIAL: upload is a two-request workflow (create draft, then upload package). A failed upload can leave a draft without a valid package; existing draft upload path can recover, but explicit partial-success/retry UX should be strengthened.

### 2. Attempt/progress/completion/replay audit
- PASS: replay identity, changed-payload conflict, monotonic completion/best score, serialized concurrent event numbering, and rollback-on-progress-write-failure are covered in the fake-Pool Express route harness.
- IMPORTANT SEMANTIC GAP: the xAPI route persists each unique `answered` statement as one `activity_attempts` row and increments `attempts_count` per statement. A multi-question H5P package may emit multiple answered statements within one learner activity run. Thus the current count is reliably an answered-event count, not yet proven to mean a whole-activity attempt. Existing fixtures are single-question. UI labels currently say “Percobaan”; confirm intended semantics and test a multi-question package before treating this as a true attempt count.
- PARTIAL: Student “Lanjutkan” restores the last-accessed activity, but no persisted H5P `contentUserData` state is configured. This is activity-level resume, not proven restoration to the learner's exact question/interaction state.
- NOT VERIFIED: fake-Pool rollback simulation is not PostgreSQL transaction/RLS proof. Live transaction behavior remains approval-gated.

### 3. Security and transaction failure tests
- PASS: CI #366 adds an injected progress-write failure after attempt insertion; the route returns 500, both fake transaction tables roll back, and retry records attempt number 1 exactly once.
- Evidence limit: transaction rollback is simulated by the in-memory Pool; PostgreSQL rollback, advisory-lock semantics and RLS remain unverified.

### 4. Accessibility automation
- PASS — smoke only: CI #366 checks named visible Tutor controls, accessible navigation name, single current page, keyboard focus, and existing responsive role journeys.
- NOT A WCAG CONFORMANCE AUDIT: no axe-core/ARIA APG full scan, contrast audit, screen-reader review, or H5P content accessibility audit has been completed. This gate remains PARTIAL.

### 5. H5P lifecycle / teardown decision
- Confirmed pinned dependency: `h5p-standalone@3.8.2`. Its public constructor returns a Promise and supports `embedType: 'div' | 'iframe'`; the public README/API does not document an instance `destroy()` method. See the upstream [README](https://github.com/tunapanda/h5p-standalone/blob/v3.8.2/README.md) and [v3.8.2 release](https://github.com/tunapanda/h5p-standalone/releases/tag/v3.8.2).
- Current app-managed cleanup removes only the player mount DOM and unregisters its exact xAPI listener. This prevents stale application forwarding and removes the embedded player DOM, but in `embedType: 'div'` the package loads scripts/styles into the parent document; removing DOM is not proof that all library-global resources/timers are disposed.
- Recommended robust isolation: evaluate a per-player disposable iframe realm with a narrow postMessage xAPI bridge, then test load failure, unmount during pending initialization, multi-instance isolation, remount and no post-unmount events. Do not call an undocumented `destroy()` method or claim native teardown until verified upstream.

### 6. Documentation reconciliation
- This checkpoint supersedes older historical “proxy error / punycode OPEN” entries: CI #364 already verified those fixes; CI #365 verified documentation; CI #366 verifies this audit/test batch.
- Current product status remains **IN PROGRESS**. Production RLS, storage/backup, true multi-question attempt semantics, full accessibility, per-player H5P isolation, approved deployment, physical-device UAT and genuine Lumi compatibility remain open.

No deployment, Neon Production query/migration/grant/RLS/data operation, hosting/DNS change or Owner/Admin bootstrap was performed. Do not request genuine Lumi exports before the Tutor dashboard is accessible.
