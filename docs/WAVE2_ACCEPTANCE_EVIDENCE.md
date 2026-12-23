# Wave 2 Acceptance Evidence

**Status: IN PROGRESS / NOT COMPLETE**
**Last code HEAD recorded:** 7740282159e207568747686c85247ee27aaafae7 (branch main).
**No production deployment, migration, or student data mutation was performed in this finalization session.**

| Acceptance criterion | Current status | Evidence / remaining proof |
|---|---|---|
| Admin user and class workflows | PARTIAL | Admin API/UI exists; no live DB UAT with isolated synthetic fixtures in this session. |
| Admin subject catalogue and class-subject mapping | PARTIAL | AdminSubjects.tsx and catalog.ts; CI build passes, DB UAT remains open. |
| Tutor assigned classes and materials | PARTIAL | Tutor API and workspace exist; DB integration and role-negative tests remain open. |
| Tutor roster | PARTIAL | Query corrected from nonexistent created_at to schema field enrolled_at; live DB query not run in this session. |
| Tutor results | PARTIAL | API/UI exists; requires persisted activity attempts to prove. |
| Student classes, materials and progress | PARTIAL | Student workspace and class listing exist; end-to-end role/enrollment checks remain open. |
| H5P archive validation | PASS | CI fixture generator, archive validator and negative tests; CI #49/#50 passed. |
| H5P Player dependency/build integration | PASS | h5p-standalone pinned to 3.8.2; player assets copied into frontend public build; CI #50 production build passed. |
| Both H5P fixtures play in browser | NOT VERIFIED | No browser playback test or screenshot evidence has been run. |
| xAPI event capture from actual H5P runtime | NOT VERIFIED | React event listener is wired; no browser-observed event yet. |
| xAPI validation and actor identity handling | PASS (unit-level) | backend/src/xapi.ts and backend/test/xapi-validation.test.cjs; forged actor is discarded. |
| xAPI attempt and progress persistence | PARTIAL | Transactional SQL path, advisory lock, unique event ID and progress upsert implemented; no Neon DB integration test. |
| Identity and enrollment authorization | PARTIAL | Server session identity and published/enrolled material filter implemented; cross-role DB negative tests remain open. |
| Idempotency | PARTIAL | Unique event ID conflict no-op and serialized attempt numbering implemented; concurrent DB integration test remains open. |
| Automated typecheck, tests and production build | PASS on recorded code SHAs | CI #49 PASS: 20749118094b6a2d3d786da77607d0518ac85684; CI #50 PASS: 02d83773617a349e6b7e2ef19c0cf8475f2ee1b3. CI #51 on 7740282159e207568747686c85247ee27aaafae7 must be verified. |
| Security negative tests | PARTIAL | Origin guard and xAPI normalization unit tests exist; API-level cross-role/foreign-class DB tests remain open. |
| UX/UAT Admin, Tutor, Student | NOT VERIFIED | No browser/manual UAT run or viewport screenshots in this session. |
| Final CI on exact documentation HEAD | OPEN | Must be run and pass after documentation commit. |

## Commits in this session

- 20749118094b6a2d3d786da77607d0518ac85684 — roster schema fix and guarded/idempotent xAPI endpoint.
- 02d83773617a349e6b7e2ef19c0cf8475f2ee1b3 — H5P Standalone 3.8.2 player integration and fixture extraction at build.
- 7740282159e207568747686c85247ee27aaafae7 — UUID xAPI statement IDs and Student enrolled-class view.

## Explicit non-claims

- Passing archive validation is not browser playback proof.
- Passing xAPI normalization unit tests is not Neon persistence proof.
- Passing CI build is not manual UX/UAT proof.
- No first Admin account was provisioned; production student records were not created.
