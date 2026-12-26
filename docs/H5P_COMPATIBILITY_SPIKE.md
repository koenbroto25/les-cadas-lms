# H5P compatibility spike — Wave 2

> **Current-status reconciliation — 2026-12-26.** This document preserves historical implementation/evidence entries; older status statements are not the live project state. Current authority: [Master Roadmap Section 13.60](ROADMAP.md). Main baseline before documentation sync: `85c652efedfddb4b5461f752bc74e2e01d082e6c`, CI #717 PASS; latest code-bearing SHA `dc9daf5ee90823fe8af549b1a56308d6c948575e`, CI #715 PASS. Approved scope: Neon Production read-only, H5P isolation design-only, deployment prohibited. H5P preview, Student asset delivery and publication remain fail-closed until isolated content origin implementation and security acceptance. No paid hosting/domain/storage trial or DNS/service provisioning is approved. Synthetic fixtures are not genuine Lumi or live Production evidence.


Status: **H5P Standalone 3.8.2 browser playback and xAPI forwarding PASS for both self-authored fixtures; ephemeral PostgreSQL persistence/idempotency PASS. Lumi export compatibility and Neon production persistence remain UNVERIFIED.**

## Scope decision

The compatibility gate does not require a package exported from Lumi Desktop. LES CADAS creates and maintains self-contained demonstration packages for automated tests. A successful fixture test is evidence of H5P package structure and validation behavior, not evidence that Lumi Desktop exports or every third-party content type are compatible.

## Self-authored test fixtures

The repository generates two original .h5p packages in CI:

1. **SD Mathematics — Basic Multiplication** (Bahasa Indonesia).
2. **SMP English — Reading Comprehension** (English).

Both packages contain:
- Root h5p.json with title, language, main library, embed type, and preloaded dependency declaration.
- content/content.json with the actual question and answer options.
- A complete runnable library directory with library.json, JavaScript, and CSS.
- No undeclared external library dependency.

The fixture library is an original LES CADAS test content type (H5P.LesCadasQuiz 1.0), not a copy of an H5P.org/Lumi library and not a Lumi Desktop export.

Build and validation:
- python3 backend/scripts/build_h5p_test_fixtures.py --output /tmp/les-cadas-h5p-fixtures
- python3 backend/scripts/validate_h5p_packages.py /tmp/les-cadas-h5p-fixtures/*.h5p
- python3 backend/scripts/test_h5p_packages.py

## Automated archive and metadata criteria

The validator checks:
- .h5p extension and ZIP integrity.
- Required root entries: h5p.json and content/content.json.
- JSON syntax and required H5P manifest fields.
- Main library exists, is runnable, and matches its folder/version identity.
- Every declared preloaded dependency exists at the exact major/minor version.
- Declared JavaScript/CSS resources exist inside the declared library folder.
- Duplicate paths, absolute paths, traversal segments, backslashes, encrypted entries, excessive file count, archive size, uncompressed size, and suspicious compression ratios are rejected.

Negative tests cover path traversal, missing content, and wrong extension. The fixtures are regenerated in CI rather than checked in as opaque binary files.

## Runtime integration added and criteria still to prove

- frontend/src/H5PActivityPlayer.tsx initializes H5P Standalone against a whitelisted fixture key and listens for xAPI answered events through the external dispatcher.
- The component posts the event to /api/student/materials/:materialId/xapi; it never submits student identity. The backend derives identity from the authenticated server session.
- Fixture statements include UUID event IDs required for idempotency.
- CI #50 passed dependency install, typecheck, tests, and production build on 02d83773617a349e6b7e2ef19c0cf8475f2ee1b3. CI #51 is the subsequent code SHA 7740282159e207568747686c85247ee27aaafae7 and must be checked separately.

## Runtime and event criteria still to prove

A package passing the archive validator is not automatically approved for student use. Remaining runtime criteria:
- Load each fixture in an actual browser using the selected H5P Player and confirm all required assets load (not yet run).
- Confirm the learner can select an answer and submit it in a browser (not yet run).
- Confirm the runtime emits a valid xAPI answered statement with bounded score, success, and completion values (not yet observed in a browser).
- Confirm the frontend captures the runtime event without trusting browser-supplied student identity.
- Confirm the backend resolves the student from the server session and verifies enrollment/material publication.
- Confirm event retries are idempotent and supported score/completion data persists in NeonDB (SQL path and unit validation exist; Neon integration test is still open).
- Confirm responsive behavior and a clear failure state for unsupported/missing libraries.

## Candidate runtime

Selected runtime: h5p-standalone 3.8.2 (pinned in frontend/package.json). A React component initializes the self-hosted player assets and loads the two generated/extracted fixture directories. frontend/scripts/prepare-h5p-player.mjs creates fixture folders and copies the pinned player dist assets before Vite build. This proves dependency installation and production build, not browser playback. The project is a player for extracted H5P content; it does not provide LMS authentication, enrollment authorization, package storage, or durable result persistence. Alternative server-side integration: @lumieducation/h5p-server, which requires LES CADAS to implement its application endpoints and persistence integration.

## Security constraints

- Never trust student ID, role, class membership, score maximum, or ownership supplied by the browser.
- Resolve the student from the server session; verify active enrollment and published material.
- Validate archive paths, archive size, file count, compression ratio, declared libraries, and checksum before storage.
- Serve package assets only after authorization; prevent public object access.
- Preserve immutable package version and checksum metadata.
- Treat xAPI as an event format, not proof of identity or truth; validate event fields and score bounds.
- Do not persist raw answers unless a content-specific privacy and retention review permits it.

## Decision

**H5P is not a blocker for independent LMS development.** The self-authored fixture and archive-validation suite is part of CI, and the pinned player integration is now in the frontend build. Do not declare browser playback or persisted results complete until browser and database evidence passes. Unrestricted package upload remains disabled.

## References

- H5P package/player usage: https://www.npmjs.com/package/h5p-standalone
- H5P content type/library model: https://h5p.org/library-development
- H5P library definition: https://h5p.org/library-definition
- Lumi library compatibility guidance: https://help.lumi.education/en/articles/3554168-h5p-libraries
- H5P Node.js server integration: https://docs.lumi.education/usage/integrating


## Verification update — 23 December 2026

- CI #69 SUCCESS on implementation SHA `8b9eeb214936001b74677dc606d8bee70fd9fd37`: both SD Mathematics and SMP English fixtures loaded in Playwright, accepted an answer, emitted an H5P answered xAPI event, and forwarded a statement to the test API.
- The browser assertions verify UUID statement ID, answered verb, material-specific object IRI, bounded raw/max score, and completion.
- The CI PostgreSQL integration test verifies server-session Student identity, active enrollment and published material constraints, actor stripping, persisted activity_attempts/student_progress, and duplicate event idempotency. It runs against ephemeral PostgreSQL 16 in GitHub Actions, not Neon production.
- CI #68 browser stage passed; its database test failures were corrected by transaction-scoped RLS context in the runtime-role assertion and by making readiness expectations database-aware. CI #69 then passed all steps.
- Both packages remain original LES CADAS fixtures, not Lumi Desktop exports. Compatibility with actual Lumi exports and arbitrary third-party content libraries remains unverified.
- H5P upload/storage remains disabled. No Neon production test data was written.


## Additional browser verification — CI #75

- CI #75 SUCCESS on code SHA `8701f8f142871c7a349897cdabeb3dd0af6ea193`.
- Five Playwright tests passed: two H5P fixtures loaded and forwarded answered events; three Admin/Tutor/Student workspace smoke tests also passed.
- The role workspace smoke tests use mocked API responses. They verify the UI screens/navigation, not full live-session UAT or Neon connectivity.
- Backend test suite: 19/19 PASS, including the ephemeral PostgreSQL persistence/idempotency integration test.
- The CI workflow now checks out `${{ github.sha }}` (triggering commit) so the run is tied to the SHA that caused it, not a potentially moving `main` head.


## Current acceptance boundary — CI #81 and follow-on responsive matrix

- CI #81 SUCCESS on exact SHA `25f6a176add34235d4627376826a7eb3045d7eff`; the five existing browser tests, 19 backend tests including ephemeral PostgreSQL integration, typecheck, fixture validation, and production build passed.
- A follow-on nine-case responsive matrix has been added for the Admin, Tutor, and Student workspaces at mobile, tablet, and desktop viewport widths. Its status is pending until the CI run for its exact commit completes successfully.
- Lumi Desktop compatibility remains unverified until an actual exported `.h5p` package and its content-type/library dependencies are tested. The self-authored fixture is not a substitute.
- Durable private package storage remains disabled. Do not use local ephemeral application disk as a production substitute; choose a private object-storage provider, define credentials/retention/authorization, and verify checksum round-trip before enabling upload.


## Responsive CI confirmation

- CI #85 on exact SHA `bec2e4b0cfc8fd82cb15faf1d800f3f19fda3484` completed SUCCESS. Browser suite 14/14 PASS; backend suite 19/19 PASS; typecheck, H5P fixture validation, and production build PASS.
- This run confirms the self-authored fixture browser proof remains green after responsive CSS/test changes. It does not establish Lumi Desktop export compatibility or private durable upload/storage.


## H5P package lifecycle implementation — 24 December 2026

- Tutor upload is available for .h5p material drafts through an authenticated, class-assignment-scoped binary endpoint. Uploads are capped at 20 MiB and validated with the repository archive validator before extraction.
- Validation rejects traversal/absolute paths, duplicate paths, encrypted archives, symbolic links, excessive file counts, excessive expansion/compression ratios, missing manifest/content, invalid library metadata, and unresolved declared library dependencies.
- Packages are extracted into a configured storage root using a staged directory and atomic rename. The storage contract is provider-neutral; the included filesystem adapter requires H5P_STORAGE_DIR to point to a durable mounted volume in any persistent environment. No ephemeral serverless disk is suitable.
- Migration 005 adds version history with RLS and scoped teacher/admin writes. Current package metadata is stored in h5p_packages; previous package versions remain retained.
- Student playback serves extracted package assets only after checking published material, active class and active enrollment. Arbitrary third-party libraries remain subject to package validation and actual runtime compatibility.
- A material of kind h5p cannot be published until a validated package is attached.
- CI integration tests package upload, checksum, version replacement, current-version metadata, authorized asset playback, and denial to a non-enrolled Student.
- Python 3 is required by the current validator/extractor. Configure PYTHON_BIN where the executable is not python3.
- Retention/garbage-collection policy, cloud object-storage adapter, persistent-volume provisioning, and actual Lumi Desktop export certification remain separate gates. Do not claim those are complete.


## Current implementation and verified boundary — 2026-12-24

- Tutor package upload accepts raw .h5p binaries up to 20 MiB and is restricted to a Tutor assigned to the material's class.
- Validation and extraction reject unsafe archive paths, symbolic links, encrypted entries, duplicate paths, oversized expansion and missing manifest/content/dependencies.
- The package is staged and atomically committed under a material/checksum storage key. The server stores current package metadata and version history under migration 005 with RLS.
- Publishing an H5P material without a validated package returns a conflict. Student asset delivery requires published content, an active class and active enrollment.
- CI #121 passed upload/version replacement, package asset delivery, non-enrolled denial, checksum and database-plus-storage backup/restore.
- The filesystem adapter requires H5P_STORAGE_DIR on a durable mounted volume and Python 3. This repository change does not provision a production volume or cloud object-storage provider.
- Historical package files are retained. A deletion/retention policy must be agreed before garbage collection is implemented.
- CI fixture packages do not certify every Lumi Desktop export or third-party H5P library. Representative owner-supplied exports are required for that certification.


## Current H5P disposition — 2026-12-26

- Fixture runtime and xAPI tests are synthetic evidence only.
- Tutor preview and Student asset delivery now fail closed with `h5p_isolated_origin_required` (503); publication is rejected (409) while the content-origin guard is false.
- Same-origin H5P iframe/assets and same-origin xAPI bridge are not accepted as isolation for untrusted packages. The target is a separate registrable content domain with capability-based read-only access and exact-origin message validation.
- Isolation remains design-only; no domain, DNS, provider, bucket, or deployment has been provisioned.
