# LES CADAS LMS — Vercel Preview & Neon Readiness Addendum

Tanggal: 2026-12-24

Addendum ini mencatat konfigurasi preview Vercel dan hasil pemeriksaan read-only NeonDB. Dokumen ini melengkapi `docs/ROADMAP.md`; tidak mengubah kebijakan production.

## GitHub baseline

- Repository: `koenbroto25/les-cadas-lms`
- Branch: `main` (satu-satunya branch yang digunakan).
- Exact HEAD saat konfigurasi preview: `d1a71b236e387ac0cd6c90ef0a06e9207cd3ae7d`.
- GitHub Actions CI #124: SUCCESS pada exact HEAD; run: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51483855039.
- CI job mencakup install, typecheck, H5P browser playback/xAPI, test, isolated PostgreSQL + H5P storage backup/restore, production build, HTTP smoke, dan local synthetic bootstrap workflow.

## Vercel preview project

- Project: `les-cadas-lms-preview`
- Project ID: `prj_7jobmxiXtUOs2m8Z5ku06qyb0n0t`
- Connected repository: `koenbroto25/les-cadas-lms`
- Framework: Vite; Node.js: 22.x.
- Install command: `npm install` (repository tidak memiliki package-lock.json; `npm ci` gagal dengan `missing_lock_file`).
- Build command: `npm run build --workspace @les-cadas/frontend`.
- Output directory: `frontend/dist`.
- Successful staging deployment: `dpl_GpxuYuUvDFAGNbybHFPwCNet3hGN`.
- Deployment target: `staging`; status: `READY`.
- Source: branch `main`, exact SHA `d1a71b236e387ac0cd6c90ef0a06e9207cd3ae7d`.
- Preview URL: https://les-cadas-lms-preview-lfz8lyr6c-apphubsite.vercel.app
- Build evidence: npm install added 203 packages; npm audit reported 0 vulnerabilities; H5P fixture preparation completed; TypeScript check and Vite production build completed.
- Vercel project has SSO protection enabled for Vercel-hosted domains. Access may require an authenticated team session.
- A first deployment attempt used `npm ci`, failed because the repository has no lockfile, and did not become a successful deployment. The successful deployment is the staging deployment above.

## Scope and known limitation

This Vercel deployment is a frontend static preview only. It does not host the Express/Node.js backend. The backend currently serves the built frontend and API from one origin in the documented production-shaped runtime; the Vercel static preview has no API service or API rewrite configured. Therefore:
- Frontend rendering/build is verified.
- Login, role workflows, database writes, and H5P package upload/playback are not certified by this Vercel preview.
- Do not add Neon credentials or production secrets to Vercel frontend variables.
- Full manual end-to-end preview remains scheduled for the owner's laptop using the repository's local Node.js + frontend workflow and an isolated local PostgreSQL database, as documented in README.

## NeonDB production-main read-only audit

- Project: `LES-CADAS-LMS` (`orange-sea-38609437`).
- Database: `les_cadas_lms`; only branch: default `main` (`br-dawn-bird-bi6yp89z`).
- PostgreSQL: 17.12; inspected role: `les_cadas_app`.
- Applied migration registry: `001_initial_lms_schema`, `002_auth_sessions_rls`, `003_auth_session_lookup`.
- Business table row counts inspected: users, classes, assignments, enrollments, materials, H5P packages, attempts, progress, and audit events are all zero.
- RLS is enabled on 11 business tables. `app_sessions` and `schema_migrations` report RLS disabled; this is recorded for policy/architecture review, not treated as a defect without examining the session lookup design.
- 24 row-level security policies were returned by `pg_policies`.
- No schema changes, row writes, seed operations, migrations, or production credentials were applied during this audit.

## Next gates

1. Keep GitHub branch policy on `main` only and require CI on every new exact HEAD.
2. Complete repository-side review of deployment configuration and API origin behavior.
3. Keep Neon production read-only until a specific production migration/write is explicitly approved.
4. Do not treat the static Vercel preview as an end-to-end LMS acceptance test.
5. Complete owner manual review locally after the online repository and configuration work is reconciled.
