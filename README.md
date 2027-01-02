# LES CADAS LMS

LMS Basic untuk kegiatan belajar LES CADAS, Balikpapan.

## Dokumen acuan utama

**[Current Execution Baseline — 2027-01-02](docs/CURRENT_EXECUTION_BASELINE_2027-01-02.md)** — status terkini dan urutan eksekusi; mengatasi baseline historis yang bertentangan.

**[Master Roadmap F0–F9](docs/ROADMAP.md)** — sumber kebenaran fase, checklist, workstream paralel, acceptance gates, evidence, dan kriteria MVP final. Baca Bagian 0.0 sebelum setiap sesi: hanya GitHub `main` dan NeonDB production `main`; branch baru dilarang.

**[Open-Source Development & Brand Guide](docs/OPEN_SOURCE_DEVELOPMENT_GUIDE.md)** — keputusan Mantine UI, kandidat open-source yang ditunda, dan identitas visual CADAS.

**[Role Feature & System Traceability](docs/ROLE_FEATURE_TRACEABILITY.md)** — inventaris fitur per role, navigasi dashboard, 65 route API, batas database/RLS, serta gap frontend/backend.

**[Backend API Route Security Matrix](docs/API_ROUTE_SECURITY_MATRIX.md)** — seluruh route API, role guard, dan batas data.

**[OpenAPI 3.1 route inventory](docs/openapi.json)** — 77 source-derived API operations across 69 paths; endpoint-specific request/response schemas are still being completed.

**[Production backup/recovery runbook](docs/PRODUCTION_BACKUP_RECOVERY_RUNBOOK.md)** and **[H5P isolation architecture](docs/H5P_CONTENT_ISOLATION_ARCHITECTURE.md)** — operational and security acceptance gates.

**[Frontend API Route Matrix](docs/FRONTEND_API_ROUTE_MATRIX.md)** — pemetaan workspace, endpoint, dan kontrak role.

**[Akun Simulasi](akun-simulasi.md)** — daftar identitas fixture lima role dan batas aktivasi review lokal; kredensial belum aktif dan tidak boleh digunakan pada Production.

## Stack

- Frontend: React 19 + TypeScript + Vite + Mantine v8 (`frontend/`)
- Backend: Node.js + Express + TypeScript (`backend/`)
- DB: NeonDB PostgreSQL (`les_cadas_lms`)
- H5P: H5P Standalone Player 3.8.2; Tutor preview, Student asset delivery, and publication are currently fail-closed pending isolated content-origin implementation. Do not describe H5P authoring/upload/playback as production-ready; genuine Lumi compatibility remains unverified.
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

Perintah `npm run dev` menjalankan frontend Vite dan backend API secara bersamaan; tekan Ctrl+C untuk menghentikan keduanya. Frontend Vite meneruskan request `/api` ke backend lokal port 3001. Backend membutuhkan `DATABASE_URL` yang mengarah ke Neon Production `les_cadas_lms` branch `main` dengan role `les_cadas_runtime`; jangan pernah menggunakan Neon Production credentials dari perangkat yang tidak tepercaya. Di bawah kebijakan saat ini tidak ada database alternatif/local yang diizinkan. Frontend/build dan tes DB-free tetap dapat dijalankan.

Verifikasi kesehatan:
- `GET /api/health` — mengembalikan status `ok` bila backend aktif.
- `GET /api/ready` — mengembalikan status `ready` bila koneksi ke database berhasil.
- Login dan logout menggunakan akun aplikasi yang sebenarnya melalui `/api/auth/login` dan `/api/auth/logout`; tidak ada mock authentication, tidak ada `LOCAL_UAT`, dan tidak ada akun simulasi sebagai pengganti pengujian produk.

Pada `NODE_ENV=production`, server memvalidasi `PORT` dan `DATABASE_URL`, lalu menyajikan hasil build frontend dari `frontend/dist` bersama API pada origin yang sama.

## Local review and database audit

- [Local Development Handoff](docs/LOCAL_DEVELOPMENT_HANDOFF.md)
- [Neon Production migration & RLS audit — 2026-12-27](docs/NEON_MAIN_READ_ONLY_AUDIT_2026-12-27.md)

## Security and API reference

- [Security baseline](docs/SECURITY.md)
- [Authentication API contract](docs/API_AUTH.md)
- [Neon production-main RLS smoke-test report](docs/RLS_TEST_REPORT.md)

## Authentication

- Session acak disimpan sebagai SHA-256 hash di `app_sessions`.
- Password menggunakan scrypt dengan salt unik.
- Cookie session HttpOnly, SameSite=Lax, Secure pada production.
- Login dibatasi 10 percobaan per 15 menit per IP.
- Owner adalah role governance terpisah dari Admin LES. Bootstrap Owner hanya sekali melalui endpoint yang memerlukan `OWNER_BOOTSTRAP_TOKEN` (minimum 32 karakter), dan token hanya disimpan pada environment backend. Admin pertama tetap menggunakan `ADMIN_BOOTSTRAP_TOKEN`. Tidak ada kredensial default atau pendaftaran Owner mandiri.
- Migration 002 menambahkan RLS. Setiap query data pengguna harus berjalan melalui transaction-local `app.user_id` dan `app.user_role` (helper `withUserContext`).


- Dedicated Owner portal: `/owner` for real Owner sign-in and `/owner/bootstrap` for the one-time first-Owner bootstrap. Owner is never a simulated/demo account.
- Owner Admin lifecycle: Owner can list/create/edit Admin accounts, reset passwords, revoke sessions, deactivate/reactivate accounts, and permanently delete an Admin only when no retained operational record references it. Migration 016 was applied to Neon Production main on 2027-01-02 and postflight-verified. Migration 017 remains unapplied and unauthorized.
- Simulated role identities are test fixtures only; they are not seeded into Neon Production and must not be treated as real login credentials.

## Kebijakan pengujian

Pengujian produk menggunakan konfigurasi `.env` nyata, Neon `main`, dan autentikasi aplikasi yang sebenarnya. Tidak ada `LOCAL_UAT`, tidak ada mock authentication, dan tidak ada akun simulasi sebagai pengganti pengujian produk. Perintah `npm run uat:setup`, `npm run uat:start`, dan `npm run uat:cleanup` tersedia hanya sebagai alat pengembangan lokal dan **tidak boleh** digunakan sebagai pengganti pengujian produk dengan database nyata.

## Branch/database policy

- GitHub: hanya `main`; jangan pernah membuat branch lain.
- NeonDB: hanya project LES-CADAS-LMS, database `les_cadas_lms`, default branch `main` sebagai production.
- Jangan gunakan tool migration/query tuning yang membuat temporary Neon branch.
- Jangan commit `.env`, password, connection string, atau data pribadi siswa.

## Application engineering readiness

See [Application Engineering Readiness](docs/APP_READINESS_CHECKLIST.md) for the current code-first closeout plan. Manual review is deferred until the app is runnable in an owner-accessible review environment. No deployment or production database mutation is implied by a green CI run.

## Database and test safety

The project has one approved database target: Neon Production `les_cadas_lms`, default branch `main`. Do not create or use local, ephemeral, temporary, preview, staging, or alternate databases for this project. Do not run database-backed tests or seed fixtures against Production. Current GitHub Actions checks are DB-free static, unit/contract, fixture, and mocked-browser checks; they do not certify live Production behavior.

Production schema/data/grant changes, account provisioning, secrets configuration, and deployment require separate explicit approval. Historical local/ephemeral test instructions in older documentation are superseded by this rule and must not be followed.

## CADAS brand asset

Use only the committed original logo: [CADAS Cara Cerdas Logo-1.png](CADAS%20Cara%20Cerdas%20Logo-1.png). The frontend references the same Git blob through `frontend/public/brand/CADAS Cara Cerdas Logo-1.png` so Vite can serve it. Do not substitute images from web search or third-party brands.

## Current verification boundary

> **Historical baseline — 2026-12-27 (superseded).** GitHub `main` source SHA `59e39e7350ed4d37ead0da897b2f753dd75ad123` passed CI #1013 on Linux and Windows: backend 193/193, frontend unit 11/11, Playwright 68/68, production build 771 modules. Neon migrations 001–015 are applied on canonical `main`; 32/32 public tables have RLS, 15 FORCE RLS, 78 policies, and all 26 SECURITY DEFINER functions have fixed search_path with no PUBLIC EXECUTE. Owner audit function is runtime-only executable; non-Owner roles are denied. One pre-migration snapshot remains; a new snapshot was rejected by the plan snapshot limit. Logical backup script is prepared but not executed; restore drill remains blocked. H5P delivery/publication stays fail-closed pending a separate registrable-domain content origin. Vercel deployment status must be read from the latest dated roadmap entry; READY deployment is not equivalent to full runtime/UAT acceptance. See the [Neon migration/RLS audit](docs/NEON_MAIN_READ_ONLY_AUDIT_2026-12-27.md), [full application audit](docs/FULL_APPLICATION_AUDIT_2026-12-27.md), [OpenAPI inventory](docs/openapi.json), and [local handoff](docs/LOCAL_DEVELOPMENT_HANDOFF.md).


See [Master Roadmap](docs/ROADMAP.md) and [Application Engineering Readiness](docs/APP_READINESS_CHECKLIST.md) for exact-SHA CI status, implementation evidence, and external acceptance gates. A successful CI run is not evidence of live Neon connectivity, real account role acceptance, genuine Lumi interoperability, or production deployment.


## Engineering references

- [Frontend API and Role Route Matrix](docs/FRONTEND_API_ROUTE_MATRIX.md)
