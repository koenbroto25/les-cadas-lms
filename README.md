# LES CADAS LMS

LMS Basic untuk kegiatan belajar LES CADAS.

## Dokumen acuan utama

**[Master Roadmap F0–F9](docs/ROADMAP.md)** — sumber kebenaran untuk seluruh fase, subfase, checklist, parallel workstreams, acceptance gates, evidence register, dan kriteria MVP final.

Semua pekerjaan development wajib:
1. Mengacu pada ID fase/task di roadmap.
2. Memperbarui checklist hanya setelah acceptance criteria dan evidence terpenuhi.
3. Mencatat commit SHA, CI run, test/UAT evidence.
4. Memperbarui roadmap pada setiap milestone dan akhir sesi.

## Arah teknologi

- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + TypeScript
- Database: NeonDB PostgreSQL
- Authoring konten: Lumi
- Konten interaktif: H5P
- Source control dan CI: GitHub + GitHub Actions
- Production: hosting Node.js ekonomis setelah MVP siap

## Prinsip

Basic-first, GitHub-first, biaya rendah, workstream paralel, deployment produksi setelah MVP tervalidasi. Three.js, AI tutor, payment gateway, dan fitur lanjutan tidak termasuk scope MVP.

Lihat [docs/ROADMAP.md](docs/ROADMAP.md) sebelum memulai pekerjaan.
