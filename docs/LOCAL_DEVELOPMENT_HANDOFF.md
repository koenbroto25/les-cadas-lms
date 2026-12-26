# Local Development Handoff — LES CADAS LMS

This checklist prepares the repository for local preview and human review on the operator's Windows laptop. It does not authorize Vercel deployment or Production database writes.

## Canonical source

- Repository: `koenbroto25/les-cadas-lms`
- Branch: `main` only
- Last verified source SHA before this handoff update: `bf75113753acf5f9cf801bf753e5d217d86c69f0`
- Current CI: [#939 PASS](https://github.com/koenbroto25/les-cadas-lms/actions/runs/52004060107) on exact SHA `0469844257af2ee521c8603c270ec3c4b91422d3`
- Neon target: project `LES-CADAS-LMS`, database `les_cadas_lms`, branch `main` only.

## Laptop prerequisites

- Windows 10/11
- Node.js 22 LTS
- npm (bundled with Node.js)
- Git
- VS Code
- Chromium for Playwright browser tests

Check versions:

```powershell
node --version
npm --version
git --version
```

## Clone or update

For a fresh checkout:

```powershell
git clone https://github.com/koenbroto25/les-cadas-lms.git
Set-Location les-cadas-lms
git switch main
git pull --ff-only origin main
```

For an existing checkout:

```powershell
git switch main
git pull --ff-only origin main
git status --short --branch
git rev-parse HEAD
```

Do not create another branch. Confirm the working tree is clean before beginning local work.

## Install and verify

```powershell
npm install --workspaces --include-workspace-root
npm run typecheck
npm test
npm run build
```

Install the Playwright browser if it is not already present:

```powershell
npx playwright install chromium
```

Run browser tests:

```powershell
npm run test:browser --workspace @les-cadas/frontend
```

## Start the local preview

Copy the example environment file. The root dev command loads this file through Node.js 22's `--env-file` option before starting either workspace:

```powershell
Copy-Item .env.example .env
```

Keep secrets out of Git and browser-side environment variables. Do not paste a Neon Production connection string into a local `.env` until the operator has approved the exact local connection and test behavior.

Start both workspaces:

```powershell
npm run dev
```

The root dev script loads `.env` and starts:
- Backend API on `http://127.0.0.1:3001`
- Vite frontend on its default local port (normally `http://localhost:5173`)
- Frontend `/api` requests are proxied to the local backend.

Without `DATABASE_URL`, the local server can start for shell/visual preview and DB-free tests, but login and database-backed workspaces cannot be treated as functional. Do not connect synthetic local review data to Production.

Stop both processes with Ctrl+C.

## Database safety boundary

The repository's standing policy permits only the canonical Neon Production `main` database and forbids alternate/local/temporary databases and synthetic Production writes. Therefore:

- Frontend preview, static checks, unit/contract tests, fixtures and mocked browser tests can run locally without a database.
- Do not run database-backed user journeys against Production with synthetic users, enrollments, attempts, Finance records, or H5P packages.
- The live database has migrations 001–014 applied. All 32 public base tables have RLS enabled. See [Neon migration/RLS audit](NEON_MAIN_READ_ONLY_AUDIT_2026-12-27.md).
- A local PostgreSQL database would change the existing single-database policy. If local DB-backed UAT is desired, the operator must explicitly authorize that policy change before one is provisioned.
- Do not claim live authentication, role authorization, Guardian/Owner/Finance, or transaction behavior has passed based only on mocked tests.

## H5P local review boundary

H5P package execution remains fail-closed. The current implementation deliberately returns `false` from `isH5PContentIsolationReady()`. A localhost iframe, mocked bridge, or successful fixture playback is not proof of a separate registrable-domain isolation boundary. Continue architecture and browser-test work locally, but do not enable package delivery/publication until the content player document and all executable package resources are hosted on a dedicated isolated origin and exact-origin/source/schema checks pass.

Genuine Lumi interoperability remains a later acceptance step after the Tutor UX is accessible. Do not request Lumi exports before that point.

## Local human-review sequence

1. Verify clean install, typecheck, unit tests and production build.
2. Start local preview and inspect login, role navigation, responsive layouts, empty/error/loading states and API health.
3. Review Owner, Admin, Tutor, Student and Guardian UI using clearly labelled mock fixtures only until a permitted DB-backed test target exists.
4. Complete keyboard-only navigation, focus visibility, zoom, contrast and screen-reader review.
5. Run H5P isolation browser tests only against the explicitly configured isolated test origins; keep delivery disabled if any check is missing.
6. Record findings with browser/OS, viewport, steps, expected/actual result, screenshot, severity and exact Git SHA.
7. Fix findings on `main`, rerun CI, and preserve exact-SHA evidence.

## Explicitly out of scope here

- No Vercel deploy, preview, promotion or quota-consuming operation.
- No further Neon migration, schema/grant/RLS/data write, account bootstrap or credential retrieval without separate approval.
- No alternate GitHub or Neon branch.
- No declaration of Production readiness until live DB, recovery, H5P isolation and human acceptance gates have real evidence.