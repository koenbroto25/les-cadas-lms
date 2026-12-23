# H5P compatibility spike — Wave 2

Status: research/design only. No player dependency selected, no H5P package uploaded, and no student content published.

## Findings

1. Lumi can export an editable .h5p package. Lumi distinguishes H5P (editable activity), HTML (standalone browser copy), and SCORM (for an LMS that supports SCORM tracking). A renamed HTML/SCORM file is not an H5P package.
2. H5P content types depend on their library versions and dependencies. A package is not compatible merely because it has a .h5p extension; the target player must have the required H5P core and libraries.
3. H5P xAPI events can be observed from the same-origin H5P runtime via H5P.externalDispatcher.on('xAPI', handler). Events expose a statement at event.data.statement.
4. xAPI coverage varies by content type. Do not assume every activity emits identical score, answer, completion, or progress statements.
5. A standalone H5P player can render extracted package content without an H5P server, but it does not provide LES CADAS authentication, enrollment authorization, secure package storage, or durable result persistence.

## Candidate spike

- Candidate runtime for evaluation: h5p-standalone 3.x, pinned to an exact tested version if adopted.
- Test packages: one Multiple Choice activity and one Interactive Video or Course Presentation package created with Lumi Desktop.
- Package inspection: verify h5p.json, content/content.json, declared main library, dependency list, library versions, file paths, archive size, and SHA-256.
- Runtime proof: render from a same-origin protected route, verify assets load, resize behavior works, and unsupported/missing libraries fail closed with a clear admin-facing error.
- Event proof: capture only documented xAPI statements; validate actor/object/context against the authenticated server session and the enrolled student; ignore browser-supplied actor identity.
- Persistence proof: use a server-generated event idempotency key and persist supported attempt/score/completion fields in Neon. Do not persist raw answers unless a content-specific privacy review permits it.

## Security and implementation gates

- Never trust student ID, role, score maximum, or class membership supplied by the browser.
- Resolve the student from the server session. Check that the activity is published and belongs to an actively enrolled class.
- Validate ZIP entry paths, archive size, file count, compression ratio, MIME expectations, declared libraries, and checksum before storage.
- Serve package assets only after authorization; prevent public bucket/object access.
- Store the original package checksum and immutable version metadata.
- Treat xAPI as an event format, not proof that an event is truthful; validate fields and enforce score bounds.
- Deduplicate retries; preserve raw event only when schema and retention policy are defined.

## Decision

**Do not integrate the player into the production UI yet.** First complete the two-package Lumi compatibility spike and verify event coverage. If the candidate standalone player cannot reliably load the Lumi packages or expose the required xAPI statements, reassess the runtime before building the upload/player workflow.

## References

- H5P xAPI event dispatcher: https://h5p.org/documentation/x-api
- H5P events: https://h5p.org/events
- Lumi H5P libraries and dependency compatibility: https://help.lumi.education/en/articles/3554168-h5p-libraries
- Lumi HTML and SCORM export distinctions: https://help.lumi.education/en/articles/9460373-html-and-scorm-export
- H5P standalone player project: https://github.com/tunapanda/h5p-standalone
