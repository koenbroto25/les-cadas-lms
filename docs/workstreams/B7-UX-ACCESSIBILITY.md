# B7 — UX, accessibility and responsive acceptance

**Accountable owner:** B7 UX/accessibility lane (integration accountable: repository maintainer).  
**Baseline:** `main` at `ce665eaac869c5204a98dea1406ccb5ab4996494`; CI #1026 PASS.  
**Status:** homepage automated coverage present; all-role manual acceptance open.

## Scope and file ownership
Homepage, Owner/Admin/Tutor/Student/Guardian workspaces, navigation, focus, labels, contrast, zoom/reflow, responsive layout and error states. Primary files: `frontend/src/App.tsx`, `frontend/src/styles.css`, role workspace components, `frontend/tests/admin-portal.spec.ts`, `frontend/tests/role-workspaces.spec.ts`, `frontend/tests/role-routing.spec.ts`.

## Audit findings
- Main CADAS login homepage has responsive and axe browser coverage.
- Role workspace tests and navigation semantics exist.
- The previous full audit leaves manual desktop/tablet/mobile, keyboard, screen-reader, zoom/reflow and complete axe coverage open.
- Passing automated axe checks do not replace human assistive-technology review.

## Work packages
1. Extend axe checks to every role workspace and important loading/empty/error states.
2. Check keyboard-only navigation, visible focus, accessible names, form errors and modal/dialog focus return.
3. Verify responsive reflow at narrow viewport and 200% zoom without loss of actions.
4. Check contrast and touch target sizing; document manual screen-reader review separately.
5. Keep official repository CADAS logo asset unchanged.

## Acceptance criteria
- No unresolved critical/serious automated accessibility violations in covered states.
- Keyboard user can reach and operate all core actions with visible focus.
- Narrow screens and zoom preserve content and functionality.
- Manual review is explicitly marked pending until performed by a human with assistive technology.
- Full CI passes.

## Evidence and blockers
Evidence: `frontend/tests/admin-portal.spec.ts`, `frontend/tests/role-workspaces.spec.ts`, `frontend/src/styles.css`.  
Blockers: human screen-reader and visual review cannot be claimed from automated CI alone.
