# LES CADAS LMS

LMS Basic untuk kegiatan belajar LES CADAS, Balikpapan.

## Dokumen acuan utama

**[Master Roadmap F0–F9](docs/ROADMAP.md)** — sumber kebenaran untuk fase, checklist, workstream paralel, acceptance gates, evidence, dan kriteria MVP final. Baca Bagian 0.0 sebelum setiap sesi: hanya GitHub `main` dan NeonDB production `main`; branch baru dilarang.

## Stack

- Frontend: React + TypeScript + Vite (`frontend/`)
- Backend: Node.js + Express + TypeScript (`backend/`)
- Database: NeonDB PostgreSQL (`les_cadas_lms`)
- H5P: Lumi authoring + runtime yang lolos compatibility test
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

Salin `.env.example` menjadi `.env` untuk backend. `DATABASE_URL` hanya boleh disimpan di environment backend dan tidak boleh dimasukkan ke frontend atau Git. Jangan gunakan credential production pada mesin/perangkat yang tidak tepercaya.

## Health endpoint

Backend menyediakan `GET /api/health` pada port 3001 (atau `PORT` yang ditetapkan). Endpoint ini hanya pemeriksaan hidup proses, bukan readiness database.

## Branch / database policy

- GitHub: hanya `main`, tidak pernah membuat branch lain.
- NeonDB: hanya project LES-CADAS-LMS, database `les_cadas_lms`, default branch `main` sebagai production.
- Jangan gunakan tool migrasi/query tuning yang membuat temporary Neon branch.
- Jangan commit `.env`, password, connection string, atau data pribadi siswa.
