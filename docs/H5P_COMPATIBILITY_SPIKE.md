# H5P compatibility spike — Wave 2

Status: **fixture package and archive-validation gate implemented; browser playback and persisted xAPI result proof remain in progress.**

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

## Runtime and event criteria still to prove

A package passing the archive validator is not automatically approved for student use. Remaining runtime criteria:
- Load each fixture in the selected H5P Player and confirm all required assets load.
- Confirm the learner can select an answer and submit it.
- Confirm the runtime emits a valid xAPI answered statement with bounded score, success, and completion values.
- Confirm the frontend captures the runtime event without trusting browser-supplied student identity.
- Confirm the backend resolves the student from the server session and verifies enrollment/material publication.
- Confirm event retries are idempotent and supported score/completion data persists in NeonDB.
- Confirm responsive behavior and a clear failure state for unsupported/missing libraries.

## Candidate runtime

Candidate for evaluation: h5p-standalone 3.x. The project is a player for extracted H5P content; it does not provide LMS authentication, enrollment authorization, package storage, or durable result persistence. Alternative server-side integration: @lumieducation/h5p-server, which requires LES CADAS to implement its application endpoints and persistence integration.

## Security constraints

- Never trust student ID, role, class membership, score maximum, or ownership supplied by the browser.
- Resolve the student from the server session; verify active enrollment and published material.
- Validate archive paths, archive size, file count, compression ratio, declared libraries, and checksum before storage.
- Serve package assets only after authorization; prevent public object access.
- Preserve immutable package version and checksum metadata.
- Treat xAPI as an event format, not proof of identity or truth; validate event fields and score bounds.
- Do not persist raw answers unless a content-specific privacy and retention review permits it.

## Decision

**H5P is not a blocker for independent LMS development.** The self-authored fixture and archive-validation suite is now part of CI. Continue Admin/Tutor/Student workflows, API integration tests, and UX work in parallel. Do not enable unrestricted package upload or declare H5P playback/results complete until the runtime and server-persistence criteria above pass.

## References

- H5P package/player usage: https://www.npmjs.com/package/h5p-standalone
- H5P content type/library model: https://h5p.org/library-development
- H5P library definition: https://h5p.org/library-definition
- Lumi library compatibility guidance: https://help.lumi.education/en/articles/3554168-h5p-libraries
- H5P Node.js server integration: https://docs.lumi.education/usage/integrating
