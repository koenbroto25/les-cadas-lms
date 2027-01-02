# LES CADAS LMS — Open-Source Development & Brand Experience Guide

> **Historical operating boundary — 2026-12-26 (superseded).** Current execution status and permissions are governed by [Current Execution Baseline](CURRENT_EXECUTION_BASELINE_2027-01-02.md) and the latest dated roadmap entry. See [Master Roadmap Section 13.60](ROADMAP.md) for authoritative status. Work remains on GitHub `main` only. Neon Production is read-only; H5P isolation is design-only; deployment, hosting/DNS provisioning, and paid trials are not approved. No schema/data/grant/RLS mutation, migration, credential read, or account provisioning is authorized. Current H5P content delivery/publication remains fail-closed pending isolated content-origin implementation. Historical technical evidence in this document does not grant current operational permission or certify live Production behavior.


**Status:** Approved reference / staged adoption; Mantine implementation is partial and must be completed through the current execution baseline.  
**Purpose:** One controlled reference for development ideas that are intentionally held until the current LMS basic workflows are mature and proven. Mantine UI is the sole exception: its adoption is authorized as the immediate UI foundation, subject to compatibility and regression gates.  
**Applies to:** `koenbroto25/les-cadas-lms`, GitHub `main`, and the existing LES CADAS Production topology.  
**Owner decision:** Review this guide and its deferred candidates after the current basic features have passed their acceptance gates.

---

## 1. Product direction

LES CADAS should feel like one cohesive, polished learning product—not a collection of unrelated open-source demos. Prefer adopting mature, maintained open-source projects and adapting their existing capabilities to the LMS. Do not rebuild a mature engine from scratch merely to achieve a visual effect.

The delivery order is:

1. Make the existing basic LMS workflows reliable and demonstrably usable.
2. Complete the core Lumi → H5P package lifecycle → H5P Player → xAPI/progress engine path as an MVP priority.
3. Apply Mantine UI as the shared component and interaction foundation around authoring/import, review, publishing, playback and results.
4. Revisit only the optional deferred authoring, content, visualization, and learning-engine candidates after the basic product is proven.
5. Integrate an optional candidate only when it solves a validated product need and passes the evaluation gates in this document.

**Non-goal:** adding every library listed here. This is a decision register, not a commitment to install all candidates.

## 2. Immediate adoption: Mantine UI

### 2.1 Decision

- [x] Mantine is approved as the primary React UI component system.
- [~] Adoption is authorized and partially implemented; complete migration incrementally and verify each role workspace against the current app.
- [ ] Complete the component migration, visual regression checks, and role-based acceptance before marking the adoption complete.
- Keep React, TypeScript, Vite, current API contracts, H5P runtime, and authorization behavior intact.
- Do not replace the LMS architecture or rewrite all screens in one pass.

Official references:
- Getting started / Vite: https://mantine.dev/guides/vite/
- Core components: https://mantine.dev/core/package/
- License: https://mantine.dev/getting-started/

### 2.2 Compatibility guard

The current frontend baseline is React 19.0. Mantine v9 requires React 19.2 or newer according to its release compatibility notes. Therefore:
- Start on the latest stable Mantine **v8** release compatible with the repository's React baseline.
- Pin compatible package versions; do not blindly install the latest major.
- Consider Mantine v9 only after a separately reviewed React upgrade and full regression.
- Install only packages actually needed. Baseline: `@mantine/core` and `@mantine/hooks`. Add other Mantine packages only when a real screen needs them.
- Keep dependency lockfile, npm workspace install, typecheck, tests, and production build in sync. Never commit a package.json-only dependency change.

### 2.3 Integration scope

Use Mantine as the shared design and interaction layer for:
- App shell, navigation, header, responsive layout, and role workspace framing.
- Buttons, text inputs, password inputs, selects, checkboxes, badges, alerts, cards, tables, pagination, menus, tabs, drawers, modals, tooltips, and notifications.
- Form layout and validation feedback while preserving existing backend validation and error contracts.
- Loading, empty, error, success, disabled, and confirmation states.
- Keyboard focus, labels, semantic structure, contrast, and accessible interaction states.

Migration approach:
1. Add `MantineProvider`, global Mantine styles, and a single centralized theme.
2. Establish tokens and a small shared wrapper layer for common LMS patterns.
3. Migrate login and common form controls first; preserve authentication behavior.
4. Migrate App shell/navigation and responsive role layouts.
5. Migrate admin/tutor/student forms, tables, alerts, and dialogs screen by screen.
6. Remove superseded CSS only after each screen has visual and functional parity.
7. Avoid wrapping every existing element in Mantine without a user-facing benefit.

### 2.4 CADAS brand system based on the supplied logo

The authoritative CADAS brand asset is the repository-root file [`CADAS Cara Cerdas Logo-1.png`](../CADAS%20Cara%20Cerdas%20Logo-1.png) on GitHub `main` (blob SHA `2bc0579406441c092af4fd67b79f273d22935716`, PNG, 1,310,791 bytes). Use this exact repository asset as the source of truth for the brand lockup and wordmark. Preserve its original artwork, spelling, proportions, colors, and slogan. Do not substitute the earlier chat upload `cadas-logo.webp`, redraw, crop, recolor, stretch, or place effects over the repository logo.

**Brand wording**
- Primary wordmark: CADAS
- Descriptor: CARA CERDAS
- Slogan: “Bukan sekadar belajar. Belajar menjadi lebih cerdas.”

**Visual direction**
- Friendly, energetic, confident, and education-focused.
- Use the multicolor logo as the expressive brand moment.
- Keep application surfaces clean, calm, legible, and professional; do not make every component rainbow-colored.
- Use deep navy for primary navigation and key actions, white/light neutral surfaces for work areas, and yellow as a restrained highlight.
- Reserve the logo's red, yellow, blue, green, and purple for brand accents, subject/category indicators, and selected illustrations—not for competing primary buttons.
- Use rounded but disciplined corners, soft elevation, generous spacing, clear typography hierarchy, and consistent iconography.
- Prefer a readable sans-serif UI typeface. The logo's display lettering should remain part of the image, not be approximated with a generic font.

**Initial theme palette (design tokens; validate contrast before release)**

| Token | Suggested value | Use |
|---|---|---|
| Brand navy | `#172B70` | Main navigation, primary identity, headings |
| Navy deep | `#101F55` | Hover/active emphasis |
| Brand yellow | `#FFC400` | Small highlights, focus accents, progress details |
| Logo red | `#F23845` | Limited subject/category accent |
| Logo blue | `#079FE3` | Limited subject/category accent |
| Logo green | `#59C936` | Limited subject/category accent |
| Logo purple | `#A923E8` | Limited subject/category accent |
| Canvas | `#F7F8FC` | Main app background |
| Surface | `#FFFFFF` | Cards, dialogs, forms |
| Text | `#18213B` | Main text |
| Muted text | `#667085` | Supporting text |
| Border | `#E5E8F0` | Dividers and control borders |

Do not treat these approximate sampled colors as final brand specifications; derive final values from the supplied original asset and verify contrast ratios for text and controls.

**Logo placement**
- Login: prominent logo lockup, with adequate clear space and a short welcome message.
- Authenticated shell: compact logo/wordmark in the sidebar or top navigation; do not repeat the full slogan in every screen.
- Browser favicon/app icon: create a separate approved derivative from the logo; do not crop the original ad hoc.
- Small/mobile contexts: use a prepared compact logo variant only if it is supplied/approved; preserve legibility.
- The original image is already committed at repository root as `CADAS Cara Cerdas Logo-1.png`. Reference this exact filename/path in frontend assets and documentation; do not duplicate it under a different name unless a deliberate asset migration is reviewed. The logo being present in GitHub does not prove that the running frontend has rendered it; verify the actual login and app-shell references before claiming UI integration is complete.

### 2.5 Mantine acceptance criteria

- [ ] Mantine major version is compatible with the pinned React version.
- [ ] Dependency lockfile is updated and reproducible from a clean install.
- [ ] Theme tokens are centralized; no conflicting parallel design system is introduced.
- [ ] Login, admin, tutor, and student screens preserve existing behavior and API contracts.
- [ ] Desktop, tablet, and mobile layouts are checked.
- [ ] Keyboard navigation, visible focus, form labels, contrast, and accessible names are verified.
- [ ] Loading, empty, error, success, disabled, and confirmation states are consistent.
- [ ] H5P player layout and interaction remain unaffected.
- [ ] Typecheck, unit tests, browser tests, and production build pass on the exact commit.
- [ ] Roadmap evidence records the commit SHA and CI run.

## 3. Deferred open-source candidate register

The core Lumi/H5P path is **NOT DEFERRED**: Lumi Desktop is the selected external authoring workflow and H5P Standalone Player is the existing browser runtime. They are required MVP engines and receive priority alongside core LMS workflows. Only the additional candidates below remain deferred. This does not authorize package changes, migrations, Production changes, or deployment.

| Candidate | Potential role | Decision / guard |
|---|---|---|
| Lumi Desktop | Core MVP authoring source | Required external authoring tool. Build and certify import/validation/version/preview/publish workflow using genuine exports; do not rebuild the desktop authoring application inside React. |
| H5P Standalone Player | Core MVP playback runtime | Existing `h5p-standalone` 3.8.2 path; harden real Lumi compatibility, assets, events, responsive lifecycle and accessibility. Do not replace without a measured blocker. |
| BlockNote | Rich-text/block content editor | Evaluate only if the basic material editor needs richer authoring. Review package-level licenses; avoid GPL-only add-ons unless explicitly accepted. |
| eXeLearning | Structured educational content authoring | Treat as an external content source/import workflow, not an embedded LMS subsystem. Review AGPL obligations before any distribution/integration. |
| Adapt Framework / Authoring | Responsive course authoring | External candidate only. Separate server/database architecture and GPL licensing make direct embedding a non-trivial decision. |
| React Flow | Node-based lesson/path or workflow editor | Post-MVP only; only if branching content becomes a validated requirement. |
| PixiJS | High-performance 2D interactive learning scenes | Load only for activities that need a 2D canvas; keep outside the base app bundle. |
| Phaser | Game-like 2D learning activities | Consider for actual game mechanics, not ordinary quizzes or forms. |
| Three.js | 3D learning visualization | Explicitly post-MVP; do not introduce before the core LMS is stable. |
| Apache ECharts | Tutor/admin analytics visualizations | Consider after reliable learning data and metrics are available. Avoid charts over placeholder data. |
| Motion | UI transitions and micro-interactions | Optional polish after accessibility and reduced-motion behavior are covered. |
| React Admin | CRUD-heavy admin toolkit | Do not replace the whole LMS shell; evaluate only if admin CRUD complexity justifies a separate integration. |

### 3.1 License and maintenance gate

Before adopting any candidate:
- Verify current repository activity, release cadence, security advisories, React/runtime compatibility, and browser support.
- Review the exact license for the selected package and its optional modules, plugins, templates, and bundled assets.
- Record whether the license is permissive, copyleft, or requires source disclosure for the intended distribution model.
- Check transitive dependencies and production bundle impact.
- Prefer maintained upstream packages over abandoned forks and copied code.
- Record the selected version, official documentation, license, rationale, integration boundary, and removal strategy.
- If the license or compatibility is unclear, keep the candidate deferred.

## 4. Integration architecture rules

- The LMS remains the owner of authentication, roles, enrollment, authorization, persistence, and student records.
- A visual/learning engine must not create a second source of truth for users, classes, permissions, or progress.
- Integrations communicate through explicit typed contracts and existing backend APIs.
- H5P/xAPI events remain subject to validation, idempotency, and server-side authorization.
- Large engines (2D/3D/editor packages) must be lazy-loaded by activity/editor route; they must not inflate the base login/dashboard bundle.
- Keep engines isolated behind activity/editor adapters so they can be upgraded or removed without rewriting core workflows.
- Never trust client-side completion, score, or role claims.
- Do not introduce a new database, service, or hosting dependency merely to demo an open-source package.

## 5. Development sequence and review gates

| Stage | Work | Entry condition | Exit evidence |
|---|---|---|---|
| A — Basic LMS proof | Complete current Admin/Tutor/Student, class, material, H5P, progress, auth, security, and operational gates | Current roadmap | Exact-SHA CI + authorized UAT + documented blockers |
| B — Mantine foundation | Provider, theme, core components, CADAS visual identity, responsive shell | Can be implemented alongside basic work without blocking fixes | Clean install, typecheck, tests, build, screenshots, accessibility checks |
| C — Basic UI migration | Login, shell, forms, tables, dialogs, feedback states | Stage B stable | Role-by-role parity and browser evidence |
| D — Review deferred ideas | Reassess candidate register against real usage | Basic features mature and proven | Owner review and explicit selection |
| E — One integration at a time | Adopt one approved engine/editor | Candidate has approved use case and license review | Contract tests, bundle check, security review, UX/UAT |
| F — Product polish | Refine visual details and performance from actual feedback | Core integrations stable | Measured UX improvements and regression pass |

Work on Mantine may proceed in parallel with independent basic-feature fixes, but it must not displace or delay critical security, data-integrity, H5P, or role-workflow work.

## 6. Definition of “basic features mature and proven”

The owner review of deferred ideas should not start until:
- Admin can securely manage users, classes, subjects, and assignments.
- Tutors can access only assigned classes and manage the supported learning workflow.
- Students can access only enrolled classes and published materials.
- H5P packages can be uploaded, validated, delivered, played, and tracked for the supported content types.
- Progress/results reflect persisted, validated server data.
- Authentication, recovery, role isolation, RLS, and session lifecycle have acceptable evidence.
- Desktop/mobile role journeys pass owner UAT.
- CI is green on the exact current commit.
- Production storage, backups/recovery, and operations are resolved with explicit approvals.
- Remaining external blockers are documented and accepted by the owner.

“Proven” means evidence exists—not simply that a component renders or a test fixture passes.

## 7. Project guardrails

- GitHub target remains only `koenbroto25/les-cadas-lms` branch `main`; no other branch or PR workflow.
- Neon target remains only the existing LES CADAS Production database and its existing default branch `main`.
- No database migration, data mutation, credential change, or production configuration change without explicit approval for that specific action.
- No deployment without explicit approval.
- Do not create local, staging, preview, temporary, disposable, or alternate databases/branches for this project.
- Mock data must be clearly identified and must never be represented as live student data.
- Update the master roadmap after every implementation milestone; this guide remains the single dedicated reference for deferred development candidates and brand direction.

## 8. Review log

| Date | Decision | Status |
|---|---|---|
| 2026-12-25 | Mantine UI approved as immediate shared UI foundation; repository asset `CADAS Cara Cerdas Logo-1.png` on `main` confirmed as the authoritative brand source; other open-source engines and authoring candidates deferred until basic LMS maturity/proof. | Approved / staged |


## 9. Core engine priority clarification — 2026-12-25

- Lumi Desktop and H5P Standalone Player are core MVP dependencies/workflows, not deferred enhancements.
- Lumi remains the external authoring environment. The LMS owns secure package intake, validation, versioning, review, publishing, assignment, playback authorization, xAPI ingestion, progress and results.
- The student-facing H5P player is integrated inside the CADAS learning workspace; Tutor/Admin authoring/import controls use the shared Mantine UX. Mantine wraps the LMS workflow and must not replace or interfere with H5P runtime assets, lifecycle, keyboard behavior, resizing or focus management.
- Genuine Lumi exports are required to certify interoperability. Generated fixtures and mocked API tests are useful regression tests but are not certification.
- Optional engines such as BlockNote, Adapt, eXeLearning embedding, React Flow, PixiJS, Phaser, Three.js, ECharts, Motion and React Admin remain deferred according to their individual use cases and license review.
