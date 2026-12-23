# Wave 2 Acceptance Evidence

**Overall status: IN PROGRESS / NOT COMPLETE.** Automated Wave 2 acceptance has materially advanced; manual UX/UAT and production-readiness gates remain open.

**Last implementation HEAD:** `8b9eeb214936001b74677dc606d8bee70fd9fd37` (branch `main`).
**CI #69:** SUCCESS — [workflow run](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51371421681), exact implementation SHA above.
**Environment boundary:** PostgreSQL integration tests ran against an ephemeral GitHub Actions PostgreSQL 16 service with synthetic `.invalid` accounts. No Neon production test data, production migration, first Admin bootstrap, or deployment was performed.

| Acceptance criterion | Status | Evidence / boundary |
|---|---|---|
| Admin create user, create class, assign Tutor, enroll Student | PASS — automated integration | `backend/test/database-integration.test.cjs`; authenticated Admin API exercised against ephemeral PostgreSQL. |
| Admin subject catalogue and class-subject mapping | PASS — automated integration | CI creates subject and maps it to class with assigned lead Tutor. |
| Tutor assigned-class roster and class boundary | PASS — automated integration | Assigned Tutor sees enrolled student in own class and no students in another Tutor's class. |
| Tutor create/publish material | PASS — automated integration | Authenticated Tutor creates a published text material; assignment-scoped API exercised. |
| Tutor results UI and full result workflow | PARTIAL | API/UI exist; full browser/manual Tutor UAT remains open. |
| Student enrolled classes and published materials | PASS — automated integration | Student sees only enrolled class and published enrolled materials in ephemeral PostgreSQL test. |
| Student progress API after activity | PASS — automated integration | Progress record and attempt count verified after xAPI ingestion. |
| H5P archive structure and safety validation | PASS | Both generated fixtures validated; negative archive tests run in CI. |
| SD Mathematics fixture browser playback | PASS | Playwright test in CI #69 selected an answer and completed browser playback. |
| SMP English fixture browser playback | PASS | Playwright test in CI #69 selected an answer and completed browser playback. |
| Actual H5P runtime xAPI answered event forwarding | PASS — fixture runtime | Browser test observed answered statement forwarded to mocked API with UUID, matching object IRI, bounded score, and completion. |
| xAPI validation and server-derived identity | PASS — automated integration | Backend rejects malformed/mismatched statements and role violations; browser-supplied actor is discarded. |
| xAPI persistence to activity_attempts and student_progress | PASS — ephemeral PostgreSQL | CI verified persisted attempt, progress, completion, best score, and sanitized event payload. Not a Neon production write. |
| Duplicate event idempotency | PASS — ephemeral PostgreSQL | Repeated event ID returns duplicate and does not create another attempt or increment progress. |
| Enrollment/publication authorization | PASS — automated integration | Outsider Student cannot submit for a non-enrolled material; unpublished/non-enrolled scope enforced by query. |
| Runtime database role hardening | PASS — ephemeral PostgreSQL | CI verifies `les_cadas_runtime` is neither superuser nor BYPASSRLS and tests data access in transaction-scoped RLS context. |
| Typecheck, tests, production build | PASS | CI #69 completed all workflow steps successfully on implementation SHA `8b9eeb214936001b74677dc606d8bee70fd9fd37`. |
| Manual UX/UAT Admin, Tutor, Student | NOT VERIFIED | Desktop/tablet/mobile screenshots, keyboard/accessibility review, and human acceptance still required. |
| Lumi Desktop export compatibility | NOT VERIFIED | Fixtures are original LES CADAS test packages, not Lumi exports or third-party content types. |
| Secure H5P upload/storage and package authorization | NOT ENABLED | Upload/storage remains intentionally disabled pending storage and package security implementation. |
| Neon production runtime smoke test | NOT RUN | No production student data or test events were written. |
| First Admin bootstrap | NOT RUN | Requires a separately controlled, explicitly approved operation. |
| Production hosting/deployment | NOT RUN | No hosting deployment was requested or performed. |
| Final CI on documentation commit | PENDING | Must pass on the exact SHA created by this documentation update. |

## CI evidence and remediation

- CI #67: SUCCESS on `8118ecefdf18745e56e55608f2e6683474b120a1`; browser playback and xAPI forwarding passed.
- CI #68: FAILURE on `593c66e842bc25a454340bc348f17805cd3c6998`. H5P browser test passed; PostgreSQL integration failed because a runtime-role read did not establish transaction-scoped RLS context, and the readiness test expected no configured database despite the CI PostgreSQL service.
- Commit `8b9eeb214936001b74677dc606d8bee70fd9fd37` corrected the RLS-context assertion and made readiness expectations reflect the configured database.
- CI #69: SUCCESS on `8b9eeb214936001b74677dc606d8bee70fd9fd37`; all workflow steps passed, including H5P browser tests, PostgreSQL integration, and production build.

## Explicit non-claims

- The browser proof covers the two self-authored LES CADAS fixtures only; it does not certify arbitrary Lumi exports or every H5P library.
- PostgreSQL persistence proof is against an ephemeral CI database, not Neon production.
- Automated API/browser checks do not replace manual role-based UX/UAT on desktop, tablet, and mobile.
- H5P upload/storage is not enabled.
- Wave 2 and MVP are not declared complete until the remaining open gates are evidenced.
