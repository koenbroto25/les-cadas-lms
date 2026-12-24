# LES CADAS LMS

LMS Basic untuk kegiatan belajar LES CADAS, Balikpapan.

## Dokumen acuan utama

**[Master Roadmap F0–F9](docs/ROADMAP.md)** — sumber kebenaran fase, checklist, workstream paralel, acceptance gates, evidence, dan kriteria MVP final. Baca Bagian 0.0 sebelum setiap sesi: hanya GitHub `main` dan NeonDB production `main`; branch baru dilarang.

**[Vercel Preview & Neon Readiness Addendum](docs/ROADMAP_VERCEL_PREVIEW_ADDENDUM.md)** — konfigurasi Vercel staging preview, bukti CI #124, dan audit read-only Neon production.

## Stack

- Frontend: React + TypeScript + Vite (`frontend/`)
- Backend: Node.js + Express + TypeScript (`backend/`)
- DB: NeonDB PostgreSQL (`les_cadas_lms`)
- H5P: Lumi authoring + runtime setelah compatibility validation
- CI: GitHub Actions pada push ke `main`

## Menjalankan lokal

Persyaratan: Node.js 22 dan npm.

```bash
npm install --workspaces --include-workspace-root
npm run typecheck
npm test
npm run build
npm run dev
```

Salin `.env.example` menjadi `.env` untuk backend. `DATABASE_URL` hanya boleh disimpan pada environment backend dan tidak boleh masuk Git atau frontend. Jangan gunakan credential production pada perangkat yang tidak tepercaya.

Perintah `npm run dev` menjalankan frontend Vite dan backend API secara bersamaan; tekan Ctrl+C untuk menghentikan keduanya. Frontend Vite meneruskan request `/api` ke backend lokal port 3001. Untuk backend lokal, siapkan `DATABASE_URL` dengan runtime role pada environment terminal sebelum menjalankan perintah tersebut. Pada `NODE_ENV=production`, server memvalidasi `PORT` dan `DATABASE_URL`, lalu menyajikan hasil build frontend dari `frontend/dist` bersama API pada origin yang sama.

## Security and API reference

- [Security baseline](docs/SECURITY.md)
- [Authentication API contract](docs/API_AUTH.md)
- [Neon production-main RLS smoke-test report](docs/RLS_TEST_REPORT.md)

## Authentication

- Session acak disimpan sebagai SHA-256 hash di `app_sessions`.
- Password menggunakan scrypt dengan salt unik.
- Cookie session HttpOnly, SameSite=Lax, Secure pada production.
- Login dibatasi 10 percobaan per 15 menit per IP.
- Akun admin pertama harus diprovisikan melalui prosedur out-of-band yang disetujui; tidak ada kredensial default.
- Migration 002 menambahkan RLS. Setiap query data pengguna harus berjalan melalui transaction-local `app.user_id` dan `app.user_role` (helper `withUserContext`).

## Branch/database policy

- GitHub: hanya `main`; jangan pernah membuat branch lain.
- NeonDB: hanya project LES-CADAS-LMS, database `les_cadas_lms`, default branch `main` sebagai production.
- Jangan gunakan tool migration/query tuning yang membuat temporary Neon branch.
- Jangan commit `.env`, password, connection string, atau data pribadi siswa.

## Application engineering readiness

See [Application Engineering Readiness](docs/APP_READINESS_CHECKLIST.md) for the current code-first closeout plan. Manual review is deferred until the app is runnable in an owner-accessible review environment. No deployment or production database mutation is implied by a green CI run.

## Reproducible local PostgreSQL setup

Create an empty local database named `les_cadas_lms_dev`, then apply the repository migrations with the guarded bootstrap command:

```bash
DEV_DATABASE_ADMIN_URL="postgres://postgres:LOCAL_ADMIN_PASSWORD@localhost:5432/les_cadas_lms_dev" DEV_RUNTIME_PASSWORD="a-unique-local-runtime-password" npm run db:bootstrap:local --workspace @les-cadas/backend
```

The bootstrap creates/updates only the local `les_cadas_runtime` role, applies migrations 001–003 once, and grants the runtime role the schema/table privileges required by the RLS policies. It rejects remote hosts and database names without a `_dev` or `_test` suffix.

Seed synthetic data using the local admin connection:

```bash
DEV_DATABASE_ADMIN_URL="postgres://postgres:LOCAL_ADMIN_PASSWORD@localhost:5432/les_cadas_lms_dev" DEMO_PASSWORD="a-unique-demo-password" npm run seed:demo --workspace @les-cadas/backend
```

Set runtime-role URL in the terminal environment (not the admin URL), then start both applications from the repository root:

```bash
export DATABASE_URL="postgres://les_cadas_runtime:LOCAL_RUNTIME_PASSWORD@localhost:5432/les_cadas_lms_dev"
npm run dev
```

On Windows PowerShell, use `$env:DATABASE_URL="postgres://les_cadas_runtime:LOCAL_RUNTIME_PASSWORD@localhost:5432/les_cadas_lms_dev"` before `npm run dev`. Keep all values local; do not use Neon credentials for these commands.

## Operational recovery runbook (local/approved environment only)

This runbook documents the recovery procedure; it does not authorize production access or operations.

### Backup

- Confirm the target environment and obtain explicit approval before any production backup.
- For local/test PostgreSQL only, use `pg_dump --format=custom --no-owner --no-acl --file=les-cadas-lms.backup "$DATABASE_URL"`.
- Store backup artifacts outside Git and restrict access; never place student data, credentials, or connection strings in the repository.
- Record database version, migration registry state, timestamp, backup checksum, and exact application commit associated with the backup.

### Restore verification

- Restore only into a newly created isolated local/test database, never over production: `createdb les_cadas_restore_test` followed by `pg_restore --no-owner --no-acl --dbname="$RESTORE_DATABASE_URL" les-cadas-lms.backup`.
- Verify migration registry, expected schema objects, row counts for synthetic fixtures, and role/RLS behavior using synthetic accounts.
- Run the complete CI test suite against the restored isolated database. Record restore duration and test result.
- Production restore, PITR, credential rotation, and recovery-point decisions require a separately approved operator runbook and provider-specific backup policy.

### Migration recovery

- Do not edit or delete an already-applied migration. Add a new forward corrective migration with an explicit precondition, transactional behavior where supported, and a reviewed rollback/recovery note.
- Test the migration from an empty local database and a seeded local database. Capture schema diff and integration results.
- Never run migrations against Neon production as part of this engineering marathon. No automatic temporary Neon branches are permitted.

## H5P package storage configuration

The Tutor H5P upload flow requires Python 3 and a persistent writable storage mount. Set H5P_STORAGE_DIR to the mounted durable directory and, where needed, set PYTHON_BIN to the Python executable. The application refuses H5P upload/playback when storage is not configured. Do not point this setting at an ephemeral serverless filesystem. The repository's filesystem adapter implements the provider-neutral storage interface; a cloud object-storage adapter and host-specific volume provisioning require a separate approved provider decision.
