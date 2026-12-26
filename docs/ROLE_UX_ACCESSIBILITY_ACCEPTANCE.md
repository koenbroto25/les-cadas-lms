# LES CADAS LMS — Role UX, Accessibility & Release Acceptance Runbook

> **Current-status reconciliation — 2026-12-26.** This document preserves historical implementation/evidence entries; older status statements are not the live project state. Current authority: [Master Roadmap Section 13.60](ROADMAP.md). Main baseline before documentation sync: `85c652efedfddb4b5461f752bc74e2e01d082e6c`, CI #717 PASS; latest code-bearing SHA `dc9daf5ee90823fe8af549b1a56308d6c948575e`, CI #715 PASS. Approved scope: Neon Production read-only, H5P isolation design-only, deployment prohibited. H5P preview, Student asset delivery and publication remain fail-closed until isolated content origin implementation and security acceptance. No paid hosting/domain/storage trial or DNS/service provisioning is approved. Synthetic fixtures are not genuine Lumi or live Production evidence.


Date: 2026-12-25
Repository: koenbroto25/les-cadas-lms
Branch: main
Status: IN PROGRESS — engineering evidence only; not a release approval.

## Operating constraints

- Work only on GitHub `main`; do not create branches or use PRs as a development path.
- Use only Neon Production default branch `main`. This runbook does not authorize database access, migrations, schema/data/grant/RLS changes, or provisioning.
- Do not deploy, change hosting, or change DNS without explicit operator approval.
- Do not request genuine Lumi Desktop exports until the dashboard and Tutor workflow are accessible after an approved deployment. Synthetic fixtures remain clearly labeled as fixtures.
- A CI result applies only to the exact commit SHA tested.

## Current verified baseline

| Evidence | Result | Scope |
|---|---|---|
| CI #563 | PASS | Teacher route fake-Pool integration contracts; typecheck, frontend/backend tests, H5P mocked browser playback, build |
| CI #565 | PASS | Tutor no-assigned-class Playwright journey; typecheck, frontend/backend tests, H5P mocked browser playback, build |
| CI #568 | PASS | Guardian privacy stale-detail fix and Mantine controls |\n| CI #572 | PASS | Guardian/Tutor browser regression fixes; full typecheck, backend/frontend tests, H5P browser and production build |
| CI #575 | PASS | Guardian FORCE RLS lifecycle policy contract, backend/frontend tests, H5P browser and production build |
| CI #576 | PASS | Admin search race regression; typecheck, backend/frontend tests, H5P browser and production build |
| CI #579 | PASS | AdminManagement/AdminPortal/Guardian Mantine controls; full typecheck, backend/frontend tests, H5P browser and production build |
| CI #582 | PASS | Tutor LearningWorkspace Mantine controls, H5P iframe teardown regression and full build/test suite |
| CI #583 | PASS | Tutor empty-class materials state, H5P resume/browser tests, typecheck and production build |
| CI #584 | PASS | H5P resume/Lumi acceptance documentation, full typecheck, backend/frontend/browser tests and production build |
| Latest CI-verified code SHA | `0ca5785791fb12d265bc93834afcacd55fa4e4e4` | CI #585 PASS 
| Latest CI-verified documentation SHA | `ef09f8aab5c7ebbd63de21807b52cfb48256ab0e` | CI #588 PASS |
| Neon Production | NOT TESTED | No live database transaction/RLS proof |
| Deployment and operator UAT | NOT RUN | Approval-gated |

## Workstream acceptance matrix

| Workstream | Automated evidence required | Manual/real-world evidence required | Current status |
|---|---|---|---|
| Admin UX | Admin role navigation, CRUD validation, empty/error/loading states, keyboard and axe checks | Admin completes user/class/subject workflows with realistic seeded data | PARTIAL |
| Tutor UX | Assigned-class boundary, no-class state, materials authoring, upload/preview/publish, results and error recovery | Tutor completes class and material workflow | PARTIAL; no-class and route contracts verified |
| Student UX | Class/material isolation, H5P launch, progress, replay/resume and failure states | Student completes a full lesson and sees consistent progress | PARTIAL; fixture path only |
| Guardian UX | Linked-child isolation, invitation accept/revoke, read-only enforcement, empty/error states | Guardian confirms linked child and progress view | PARTIAL |
| Mantine consistency | Component inventory, shared theme/provider, keyboard/focus behavior, responsive regression | Visual review at desktop/tablet/mobile breakpoints | PARTIAL; migration incomplete |
| Backend authorization | Positive and negative role matrix, assigned-class filtering, object ownership and forbidden-role cases | Production-equivalent environment audit after approval | PARTIAL; fake-Pool contracts are not live DB proof |
| Backend transactions | Atomicity, rollback, duplicate/idempotency, concurrent request and failure injection tests | Live PostgreSQL transaction/RLS verification after approval | PARTIAL |
| H5P lifecycle | Upload validation, immutable package/version, preview authorization, publish visibility, player events, xAPI replay/conflict, progress projection, replay and reconciliation tests | Genuine Lumi interoperability after dashboard access; real storage restore drill after approval | PARTIAL; synthetic fixtures/mocks |
| Accessibility | axe scans for each role, keyboard-only journeys, focus order, labels, landmarks, dialogs and error announcements | Screen-reader review and human keyboard review recorded below | AUTOMATED BASELINE; MANUAL PENDING |
| Release readiness | Exact-SHA CI, migration static review, backup/recovery plan, rollback and acceptance evidence | Approved backup/restore drill, operator UAT, explicit release signoff | NOT READY |

## Manual accessibility review protocol

Record each item as PASS / FAIL / NOT TESTED with browser, viewport, tester, date and evidence link.

### Shared checks
- [ ] Complete every primary workflow using keyboard only; no keyboard trap.
- [ ] Visible focus indicator is present and not obscured.
- [ ] Tab order follows the visual and task order.
- [ ] Every input has a persistent accessible name; placeholder is not the only label.
- [ ] Errors are announced and associated with the relevant field.
- [ ] Loading and success updates are announced without unexpectedly moving focus.
- [ ] Dialogs have an accessible name, contain focus while open, close predictably, and restore focus to the opener.
- [ ] Tables have meaningful headers and relationships.
- [ ] Text zoom/reflow to 200% does not hide actions or require two-dimensional scrolling for ordinary content.
- [ ] Contrast and non-color status cues are checked.
- [ ] Reduced-motion preference is respected.

### Role journeys
- [ ] Admin: sign in, navigate users/classes/subjects, search/filter, open and submit a form, handle validation error, return to list.
- [ ] Tutor: select assigned class, inspect students/results, create draft material, upload fixture, preview, publish, recover from rejected upload.
- [ ] Student: open class/material, operate H5P using keyboard, submit, inspect progress, replay, navigate away and return.
- [ ] Guardian: accept invitation, switch linked child, inspect read-only progress, revoke link, handle no-linked-child state.

### Screen-reader review
- [ ] NVDA + Firefox or Chrome: login, navigation landmarks, headings, forms, status/error messages, tables and dialogs.
- [ ] VoiceOver + Safari where available: repeat critical login, navigation, form and H5P player journeys.
- [ ] Record any unsupported H5P player controls as a compatibility finding; do not silently waive them.

## Backend role and transaction matrix

For each endpoint, test allowed role, denied role, missing session, malformed identifiers, cross-owner object IDs, unassigned class IDs, inactive membership and database failure. Assert both HTTP result and that forbidden requests do not execute a data query or transaction.

Transaction scenarios:
- [ ] Failure before first write leaves no partial record.
- [ ] Failure between related writes rolls back all writes.
- [ ] Duplicate event/idempotency key returns stable outcome without double-counting.
- [ ] Same event ID with changed payload is rejected as conflict.
- [ ] Concurrent duplicate submissions preserve one logical result.
- [ ] Progress projection is monotonic where required; replay does not reduce completion or best score.
- [ ] Connection/query failure returns bounded public error and does not leak SQL, paths, credentials or stack traces.

Use fake-Pool tests for deterministic contract coverage. Label them as such. Live PostgreSQL transaction and RLS tests remain an approval-gated acceptance task; do not connect to or mutate Production to make CI green.

## H5P lifecycle matrix

- [ ] Upload rejects invalid archive, traversal paths, symlinks, oversized archive/assets and malformed metadata.
- [ ] Package checksum and immutable version metadata are persisted atomically with references.
- [ ] Failed persistence removes staged/unreferenced artifacts or leaves a reportable orphan.
- [ ] Draft preview is restricted to its author/authorized Tutor and assigned class.
- [ ] Unpublished content is not visible to Student.
- [ ] Publish transition is authorized and records an auditable state change.
- [ ] Student playback loads only published/authorized content.
- [ ] xAPI event validates actor, registration, activity and attempt context.
- [ ] Duplicate replay is idempotent; conflicting duplicate payload is rejected.
- [ ] Progress and completion projection is stable under retry, ordering and concurrent delivery.
- [ ] Replay creates/uses the intended attempt semantics without corrupting prior results.
- [ ] Recovery scanner is read-only; retention planner is report-only; recovery verification checks archive and required asset checksums.
- [ ] H5P player teardown uses only documented library APIs; do not assume an undocumented destroy method.
- [ ] Synthetic fixture pass is not genuine Lumi interoperability evidence.

## Migration review and backup/recovery checklist

Before any future Production migration, with separate explicit approval:
- [ ] Inventory every unapplied migration and dependency/order.
- [ ] Review DDL, data transforms, grants, RLS policies, SECURITY DEFINER functions, search_path and ownership.
- [ ] Verify idempotency and safe failure behavior; document irreversible operations.
- [ ] Verify migration checksum against the reviewed commit.
- [ ] Confirm a current, restorable backup and documented retention window.
- [ ] Prepare a rollback/forward-repair procedure and objective stop conditions.
- [ ] Define post-migration read-only verification queries and expected row/policy counts.
- [ ] Obtain explicit approval for the exact migration set and target Production branch.
- [ ] Execute restore drill only in an approved non-production recovery environment; do not create a Neon branch under current project constraints.
- [ ] Record operator, timestamp, exact SHA, migration IDs, backup reference, result and signoff.

No migration, backup, restore or Production database operation is authorized by this checklist.

## Release signoff gates

Release may be considered only when all are true:
1. Four role journeys pass automated regression and human UAT.
2. Mantine migration and responsive/accessibility review are complete.
3. Backend role, class-scope, transaction and failure tests pass; Production RLS behavior is separately verified after approval.
4. H5P synthetic lifecycle suite passes and genuine Lumi interoperability passes after the dashboard is accessible.
5. Migration review, backup/recovery evidence and rollback procedure are approved.
6. Exact current `main` SHA has completed CI PASS.
7. Operator explicitly approves deployment and release.

Until then, release status remains IN PROGRESS / NOT READY.


## Latest source-level migration review — 2026-12-25

- Migration 009 remains an additive per-student H5P resume-state table with a student-self, active-enrollment, published-H5P RLS predicate and 48 KiB state bound.
- Migration 010 now includes a Guardian-only UPDATE policy needed by the SECURITY DEFINER accept/revoke functions under FORCE RLS. The policy permits only own-link transition states (`active`/`revoked`) with invitation hash/expiry cleared. Direct runtime relationship mutation remains revoked.
- Static tests assert the policy and lifecycle function guards. This is not live PostgreSQL evidence.
- **Unresolved preflight:** confirm column-level grants for Guardian reads from `app_users`; row-level policy alone does not prove that email/password-related columns are not exposed. Also verify function owner, FORCE RLS behavior, migration transaction atomicity, invitation concurrency, and rollback on the authorized Production branch before applying.
- No Neon Production query or mutation was performed. Migrations 009 and 010 remain unapplied.


## Admin management design-system status — 2026-12-25

- AdminManagement forms, selects, checkbox, alerts, action buttons, pagination controls, and user table have been migrated to Mantine in the current source batch.
- Existing Playwright tests were updated to interact with accessible Mantine options. CI #577 is the acceptance run for this batch; do not claim completion until it passes on the exact commit.
- AdminPortal and LearningWorkspace still need the same design-system review/migration. Manual keyboard, screen-reader, and real-device acceptance remains outstanding.


## Role UX design-system update — 2026-12-25

- AdminManagement and AdminPortal visible form controls, alerts, action buttons, and Admin user table now use Mantine components.
- Guardian progress table and error/success announcements now use Mantine components.
- CI #579 / run 51798615208 passed on exact SHA `5e23c7249abdbd143914f07640e1297d01a9edf7`.
- Tutor LearningWorkspace authoring/edit controls are in the next source batch; native file inputs remain intentionally retained for actual .h5p package selection and upload.
- Student/Tutor full journey and human accessibility acceptance remain open.


## H5P player lifecycle and Lumi acceptance timing — 2026-12-25

- The pinned h5p-standalone 3.8.2 player is mounted in embedType iframe. Teardown removes the iframe browsing context and parent message/pagehide/timer listeners; no unsupported destroy() call is used.
- Playwright test "multiple H5P instances isolate xAPI and remove listeners after unmount" covers independent player instances, unmount/navigation, rejection of stale frame messages, and clean remount.
- Genuine Lumi Desktop export compatibility is not a pre-dashboard blocker. It becomes a post-dashboard acceptance artifact only after Tutor dashboard access is available following explicit deployment approval. Current state: POST_DASHBOARD_ACCEPTANCE_PENDING.


## H5P resume acceptance boundary — 2026-12-25

- Fixture-level exact-state resume is implemented. H5PActivityPlayer loads contentUserData from the student state endpoint, converts it to H5P core's cache shape, and restores it in the iframe player. It persists changes on a five-second cadence and pagehide.
- Playwright test "restores the last saved H5P interaction state after a full page reload" passed in CI #583 with mocked API and repository fixture.
- This is not live PostgreSQL/RLS or production durability evidence. Migration 009 remains unapplied; live DB tests and backup/restore remain approval-gated.


## Final role-shell Mantine checkpoint — 2026-12-25

- CI #585 passed AccountSecurity and App dashboard feedback changes on exact SHA 0ca5785791fb12d265bc93834afcacd55fa4e4.
- AdminManagement/AdminPortal/AdminSubjects, TutorClassInsights/LearningWorkspace, GuardianWorkspace, AccountSecurity, and dashboard shell use Mantine for visible forms, tables, alerts, and actions.
- Native file inputs are intentionally retained for H5P binary upload; custom PasswordInput is retained for the established show/hide accessibility behavior.
- Human keyboard-only, NVDA/VoiceOver, contrast/zoom, and physical-device acceptance remain open.


## CI #586 documentation verification — 2026-12-25

- CI #586 / run 51800497780 passed on documentation SHA f14d87b78fc6a66f3f1e26b8bfdbd1f5e69ed756.
- Latest application-code verification remains CI #585 on SHA 0ca5785791fb12d265bc93834afcacd55fa4e4.
- Roadmap version 1.58 records CI #586 and consolidates the role UX and H5P acceptance boundary.


## CI #587 documentation verification — 2026-12-25

- CI #587 / run 51800775043 passed on exact documentation SHA 72ec32ff152d26a5208dd3fd3ec7dd2b48584c63.
- CI #588 / run 51801026162 passed on exact documentation SHA ef09f8aab5c7ebbd63de21807b52cfb48256ab0e.
- Roadmap is version 1.59. Latest application-code acceptance remains CI #585 PASS on 0ca5785791fb12d265bc93834afcacd55fa4e4e4.


---

## Execution directive — 2026-12-27

Continue code, test and documentation finalization on GitHub `main`. Do not initiate Vercel deployment or any Vercel-dependent verification until the operator explicitly resumes it. Human role UAT, screen-reader/device review and genuine Lumi interoperability begin only after an approved accessible environment is available.

Current source checkpoint: `aded65ed8f396f289cb6e82babeb158a41a2353b`, CI #931 PASS ([run](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51995947598)). The checkpoint adds sanitized API error logging and regression tests; both Linux and Windows CI jobs passed.

Still deferred: deployed role journeys, dedicated isolated H5P origin and browser isolation proof, genuine Lumi package UAT, manual keyboard/screen-reader/physical-device review, live PostgreSQL/RLS and backup/recovery acceptance. Neon Production changes remain separately approval-gated. Synthetic browser fixtures do not replace these checks.


---

## Consolidated role UX and accessibility acceptance — 2026-12-27

- **Owner:** dashboard/routes/bootstrap source and role contracts exist; live Owner bootstrap, PostgreSQL/RLS and human UAT remain open.
- **Admin LES:** Mantine management/catalog/invitation workspaces and route contracts exist; live account provisioning and UAT remain open.
- **Tutor:** Mantine learning workspace, draft/upload/version/retry/result flows and URL-based navigation exist; H5P preview/publish remains blocked by isolated-origin readiness.
- **Student:** player/xAPI bridge, attempt continuity and fixture-backed contentUserData resume are covered by mocked browser tests; real package, live database persistence and delivery are unverified.
- **Guardian:** consent-bound invitation, acceptance/revocation and read-only linked-child workspace exist; live migration/RLS and human UAT remain open.
- **Finance:** finance workspace and route/domain/security contracts exist; live transaction and role acceptance remain open.

Automated UI evidence covers accessible names, navigation semantics/current item, keyboard activation, targeted contrast checks, responsive overflow and axe-core scans for selected role workspaces. It does not replace full manual keyboard operation, NVDA/VoiceOver, zoom, real-device testing or accessibility of imported H5P content.

Do not perform human role walkthroughs, screen-reader/device acceptance or genuine Lumi package tests until an approved accessible environment exists. Do not request Lumi exports before Tutor UX is accessible. No Vercel deployment or Neon Production operation is initiated by this update.
