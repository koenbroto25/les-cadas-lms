# Release Acceptance Runbook — 2026-12-30

**Disposition:** PREPARED / NOT EXECUTED.  
**Release:** NO-GO until every required gate has evidence and operator approval.

## Safety boundaries

- GitHub `main` only; no additional branch.
- No Vercel deployment, DNS/TLS change, hosting or paid/cloud provisioning without explicit approval.
- No Neon Production mutation, migration, seed, bootstrap, or credential use without explicit approval.
- No database branch, local/ephemeral database, or alternate database for CI.
- No backup restore against the sole Production database.
- H5P preview, publication and learner delivery remain fail-closed until separate-registrable-domain isolation is implemented and security-tested.
- Do not request genuine Lumi exports until Tutor Dashboard is accessible through an approved environment and the operator explicitly approves.

## Gate register

| Gate | Preparation / procedure | Required evidence | Current state |
|---|---|---|---|
| Exact-SHA CI | Run Linux and Windows jobs against the exact latest main SHA | Both jobs green, including browser tests and production build | OPEN: CI #1218 pending on 89533b3d4136fdc6e8f3ee070dcae5ff1e283bdc |\n| API contract | Validate all operations against route handlers; verify request/response refs and schema constraints | Exact-SHA CI, zero unresolved schema refs, endpoint contract review | PARTIAL: prior audit 3/65 complete |
| Route security | Review each route's auth, role, ownership, service, SQL and RLS | Complete route matrix and positive/negative tests per route | PARTIAL |
| H5P archive | Run deterministic valid/invalid fixtures, ZIP CRC, path, symlink, ratio, file/size and dependency checks | CI output and exact-SHA fixtures | IN PROGRESS; H5P validator hardening committed, CI pending |
| H5P isolation | Provision only after approval; separate registrable domain, no LMS cookies, scoped grants, exact-origin bridge, CSP/CORS/cache review | Cross-origin browser and security signoff | BLOCKED; fail-closed |
| Role UAT | Use approved test accounts for Owner, Admin, Tutor, Student, Guardian and Finance after deployment | Signed test cases, sanitized screenshots/logs, defects and retest record | POST-DEPLOYMENT ACCEPTANCE; NOT EXECUTED |
| Accessibility | Keyboard-only, screen reader, 200% zoom/reflow, contrast, focus order, desktop/tablet/mobile | Human reviewer checklist and defect closure | NOT EXECUTED |
| PostgreSQL/RLS | Run authorized positive/negative role and ownership tests, transaction rollback and concurrency tests | Approved execution record and sanitized SQL/test evidence | APPROVAL-GATED / NOT EXECUTED |
| Backup | Operator-run encrypted logical backup to approved off-repository storage; verify integrity and retention | Backup metadata, checksum, access controls, restore procedure | NOT EXECUTED |
| Recovery | Restore only into an explicitly approved safe recovery target; verify application consistency and RPO/RTO | Approved restore drill record, integrity checks and signoff | NOT EXECUTED |
| Lumi interoperability | Only after Tutor online access and explicit approval, test genuine packages and record content types/versions | Package provenance, import/preview/playback/xAPI evidence | PENDING ACCEPTANCE |
| Release signoff | Review all above gates and unresolved risks | Explicit operator GO decision | NO-GO |

## UAT execution protocol

For each role, record: test ID, preconditions, actor role, action, expected result, actual result, evidence reference, defect ID, retest result and reviewer. Never put real passwords, session cookies, personal student data or secret tokens into screenshots, logs or repository files.

### Role journeys

- **Owner:** governance overview, audit projection, Finance oversight and denial of Admin/Tutor/Student/Guardian-only operations.
- **Admin LES:** account lifecycle, classes, tutor assignment, enrollment, subjects, guardian invitations, invoices and expenses; verify Owner protection.
- **Tutor:** assigned classes only, roster, learning material creation/editing, H5P draft upload/version history, results; deny unassigned class access.
- **Student:** active enrollment only, published material only, progress, supported H5P and xAPI; deny draft/unpublished or revoked enrollment access.
- **Guardian:** linked children only, child summary, invitation acceptance and unlink; deny unrelated student identifiers.
- **Finance:** role-specific invoice/payment/expense/approval/notification flows; verify actor-scoped ownership and transition rules.

## Accessibility manual protocol

1. Complete all primary journeys using keyboard only; verify visible focus and no keyboard traps.
2. Review labels, names, instructions, errors and status announcements with a screen reader.
3. At 200% zoom and narrow viewport, verify content reflow without loss of controls or horizontal page scrolling.
4. Check contrast, heading order, dialog focus return, tables and status indicators.
5. Repeat on representative desktop, tablet and mobile browsers.
6. Record reviewer, platform/browser, date, result and reproducible defects. Automated axe/browser checks do not replace this review.

## Backup/recovery protocol

1. Obtain explicit approval for the exact database, command, destination and time window.
2. Operator executes encrypted logical backup; never place dump, credentials or encryption keys in Git.
3. Verify checksum and inspect dump metadata without exposing data.
4. Obtain separate explicit approval for a recovery target and restore drill. Do not create a Neon branch or restore over Production.
5. Restore only to the approved target, verify schema/migration chain, row counts or safe aggregates, constraints, RLS, grants and application smoke tests.
6. Record actual RPO/RTO, integrity evidence, operator and reviewer. If no approved target exists, keep recovery NOT EXECUTED.

## Release decision

Any unresolved pre-deployment technical gate (including exact-SHA CI, H5P isolation/storage/revocation architecture, live RLS/configuration readiness, and backup/rollback preparation) means **NO-GO**. Tutor/Student role UAT and manual UX/accessibility review are post-deployment acceptance activities under the Owner's approved sequence, not prerequisites to the initial deployment. H5P uploaded-content playback remains disabled until its dedicated security gates pass. CI green is necessary repository evidence, not production acceptance.


## 2026-12-31 — Current exact-SHA verification snapshot

- Latest source SHA: `407b289d1dc4ae70aff669f39760b1de1b7ce9ec`.
- GitHub Actions CI #1224 / run `52790284873`: PASS. Linux and Windows jobs passed; Linux Playwright browser suite: 74 passed; archive safety, typecheck, backend/frontend tests and production build passed.
- Vercel combined status remains failed with `build-rate-limit`; no deployment was attempted.
- Private Blob adapter/provisioning, Neon metadata-only migration/cutover, production Upstash wiring, isolated content-host origin/DNS/TLS, live RLS, monitoring, backup/restore and rollback evidence remain open.
- Deployment remains approval-gated. Owner creates Admin after deployment; Admin registers Teachers and Students; Tutor/Student UAT is post-deployment acceptance, not an initial deployment prerequisite.
- Overall release disposition remains **NO-GO** until the remaining production gates are evidenced and Owner explicitly approves deployment.
