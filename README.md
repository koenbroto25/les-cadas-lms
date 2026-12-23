# LES CADAS LMS

LMS Basic untuk kegiatan belajar LES CADAS, Balikpapan.

## Dokumen acuan utama

**[Master Roadmap F0–F9](docs/ROADMAP.md)** — sumber kebenaran fase, checklist, workstream paralel, acceptance gates, evidence, dan kriteria MVP final. Baca Bagian 0.0 sebelum setiap sesi: hanya GitHub `main` dan NeonDB production `main`; branch baru dilarang.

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
npm run dev --workspace @les-cadas/frontend
npm run dev --workspace @les-cadas/backend
```

Salin `.env.example` menjadi `.env` untuk backend. `DATABASE_URL` hanya boleh disimpan pada environment backend dan tidak boleh masuk Git atau frontend. Jangan gunakan credential production pada perangkat yang tidak tepercaya.

Frontend Vite meneruskan request `/api` ke backend lokal port 3001. Production harus menyajikan frontend dan API melalui same-origin HTTPS.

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

## Synthetic local test accounts

After applying the numbered migrations to a **local** PostgreSQL database whose name ends in `_dev` or `_test`, seed a complete Admin/Tutor/Student sample flow:

```bash
DEMO_PASSWORD="use-a-unique-local-password" DATABASE_URL="postgres://postgres:postgres@localhost:5432/les_cadas_lms_dev" npm run seed:demo --workspace @les-cadas/backend
```

The seed script refuses non-local hosts and database names without the `_dev` or `_test` suffix. It creates synthetic accounts, one SD class, tutor assignment, student enrollment, a subject, and one published text material. The password is supplied by the operator and is never committed. These fixtures are for local smoke testing only; CI continues to use isolated ephemeral PostgreSQL fixtures. Never point this script at Neon or any shared database.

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

Run the backend with a runtime-role URL (not the admin URL):

```bash
DATABASE_URL="postgres://les_cadas_runtime:LOCAL_RUNTIME_PASSWORD@localhost:5432/les_cadas_lms_dev" npm run dev --workspace @les-cadas/backend
```

In a second terminal run `npm run dev --workspace @les-cadas/frontend`. Keep all values local; do not use Neon credentials for these commands.
