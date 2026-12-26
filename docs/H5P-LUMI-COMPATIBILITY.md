# H5P / Lumi Desktop Compatibility Acceptance

> **Current operating baseline — 2026-12-26.** The authoritative live status is [Master Roadmap](ROADMAP.md). Only GitHub branch `main` is permitted. Before this documentation sync, main was `85c652efedfddb4b5461f752bc74e2e01d082e6c`, CI #717 PASS (documentation/static/browser/typecheck/build); latest code-bearing SHA was `dc9daf5ee90823fe8af549b1a56308d6c948575e`, CI #715 PASS. Approved scope: Neon Production **read-only**, H5P isolation **design-only**, deployment **not approved**. No Production mutation/migration/credential read, DNS/hosting provisioning, paid trial, or new branch is authorized. H5P preview, Student asset delivery, and publication remain fail-closed pending isolated content-origin implementation. Synthetic fixtures are not genuine Lumi or live Production evidence. Historical records below remain historical.


Date: 2026-12-26
Status: **FAIL-CLOSED — synthetic fixture CI passes; untrusted H5P execution is blocked pending isolated content-origin implementation; genuine Lumi export evidence is pending dashboard access**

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

## Owner input and timing

- Do not request or require a genuine Lumi Desktop .h5p export while the Tutor dashboard is unfinished or inaccessible.
- Continue internal implementation, mocked browser testing, and product UX work using the repository's self-authored fixtures.
- After the Tutor dashboard is accessible following explicit deployment approval, the owner may provide a representative Lumi export as a post-dashboard acceptance artifact.
- Until then, status is POST_DASHBOARD_ACCEPTANCE_PENDING, not an operator blocker or required input.


## P0-P1 execution checkpoint — CI #377 (2026-12-25)

Implementation SHA: `15a96b3c13aa07869b91ce8fd3e602da6da40741` — [CI #377 PASS](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51758592174). Evidence: backend 78/78, frontend unit 6/6, Playwright 31/31, production build 764 modules.

### P0 — code-level implementation

- **Logical H5P attempts:** frontend creates one xAPI `context.registration` per player mount. Backend groups multiple `answered` events with the same registration into one logical attempt, stores the stable logical `attemptNumber` in event JSONB, and preserves unique per-event sequencing for the existing database uniqueness constraint. Student progress increments once per registration; Tutor results aggregate distinct registrations. Legacy events without registration retain one-event/one-attempt fallback.
- **Replay and transaction behavior:** exact replay remains idempotent; changed payload conflicts; distinct answers in one registration remain auditable; a new registration increments the logical attempt; monotonic score/completion, concurrency and injected progress-write rollback are tested.
- **H5P teardown:** player now uses the pinned library's supported `embedType: 'iframe'`. A small custom script bridges xAPI from the player frame with `postMessage`; the parent validates both same-origin and the exact iframe `contentWindow`. Unmount removes the frame and parent message listener. No undocumented `destroy()` API is called.
- **Evidence boundary:** transaction and security route tests still use the fake in-memory Pool. They do not prove PostgreSQL rollback, RLS, advisory locks, grants, or live cross-workspace isolation.

### P1 — code-level implementation

- **Tutor navigation:** workspace section is stored in the `section` URL query parameter; refresh, deep links, back and forward restore the selected section.
- **Upload recovery:** if the draft is created but the first H5P upload fails, the UI retains the draft, explains the partial success and exposes the existing draft upload form for retry. Browser test forces a 503 then verifies successful retry.
- **Accessibility smoke:** automated tests cover accessible names for visible interactive controls, named navigation, one current-page item, keyboard activation and a 4.5:1 contrast threshold for the active Tutor navigation label. This is a targeted smoke check, not a full axe-core/WCAG, screen-reader or H5P-content accessibility audit.

### Remaining gates — not falsely marked complete

- **H5P exact-state resume:** implemented at the application/player layer. On mount, the player loads the learner's saved contentUserData, normalizes the API/core representation, and passes the H5P core cache shape into the iframe player. State is persisted on the five-second cadence and pagehide. Playwright test "restores the last saved H5P interaction state after a full page reload" verifies the saved selected answer is restored with a mocked API and the repository fixture.
- **Evidence boundary:** this proves fixture-level resume behavior, not every third-party/Lumi library's state semantics or live PostgreSQL RLS durability. Migration 009 is prepared but remains unapplied; live DB/RLS, recovery, and genuine Lumi export acceptance remain approval-gated.
- **Live PostgreSQL/RLS verification:** remains open. Do not use an alternate/local/staging database and do not touch Neon Production without explicit approval.
- Full axe-core scan, screen-reader review, physical-device UAT, live operator UAT, genuine Lumi export interoperability, approved deployment, storage/backup acceptance remain open.
- Product/release status remains **IN PROGRESS**, not 100% complete.

No deployment, Neon Production query/migration/grant/RLS/data operation, hosting/DNS change or Owner/Admin bootstrap was performed. Genuine Lumi exports remain a later acceptance gate; do not request them before the Tutor dashboard is accessible.


## Current security gate — 2026-12-26

- Tutor preview and Student asset delivery fail closed with `h5p_isolated_origin_required` (503); H5P publication returns 409 while isolation readiness is false.
- Same-origin H5P iframe/assets and same-origin xAPI bridge are not an acceptable security boundary for untrusted executable package content.
- Required target: dedicated content origin on a separate registrable domain; short-lived read-only package capability; no LMS session cookie; restrictive CSP and iframe sandbox; exact-origin/source/nonce-bound postMessage validation; server-derived learner identity.
- This target is design-only. No domain, DNS, hosting, storage bucket, or service has been provisioned. Do not enable H5P before implementation and security/browser acceptance.
- Synthetic fixture playback remains fixture evidence only; it does not certify genuine Lumi compatibility or override the current fail-closed product gate.
