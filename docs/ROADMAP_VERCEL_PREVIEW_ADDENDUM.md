# LES CADAS LMS — Historical Preview Audit Record

> **Current-status reconciliation — 2026-12-26.** This document preserves historical implementation/evidence entries; older status statements are not the live project state. Current authority: [Master Roadmap Section 13.60](ROADMAP.md). Main baseline before documentation sync: `85c652efedfddb4b5461f752bc74e2e01d082e6c`, CI #717 PASS; latest code-bearing SHA `dc9daf5ee90823fe8af549b1a56308d6c948575e`, CI #715 PASS. Approved scope: Neon Production read-only, H5P isolation design-only, deployment prohibited. H5P preview, Student asset delivery and publication remain fail-closed until isolated content origin implementation and security acceptance. No paid hosting/domain/storage trial or DNS/service provisioning is approved. Synthetic fixtures are not genuine Lumi or live Production evidence.


Tanggal pencatatan: 2026-12-24

## Status dokumen

Dokumen ini dipertahankan sebagai **catatan historis** atas pemeriksaan preview yang pernah dilakukan. Informasi di bawah bukan instruksi operasional dan bukan target finalisasi saat ini.

## Kebijakan yang berlaku sekarang

- Satu-satunya target kode adalah GitHub `koenbroto25/les-cadas-lms`, branch `main`.
- Satu-satunya target database adalah Neon project `LES-CADAS-LMS` (`orange-sea-38609437`), database `les_cadas_lms`, default Production branch `main` (`br-dawn-bird-bi6yp89z`).
- Tidak menggunakan branch GitHub/Neon tambahan, PR, fork, staging/preview deployment, local database, ephemeral database, temporary database, atau database alternatif.
- Preview deployment yang tercatat di bawah tidak menjadi bagian dari workflow, acceptance, atau bukti final-running. Jangan membuka, memperbarui, atau mengandalkannya.
- CI hanya memverifikasi exact commit GitHub `main`; CI bukan bukti perilaku Neon Production.
- Setiap perubahan schema/data Production memerlukan persetujuan eksplisit dan spesifik.

## Historical GitHub and CI evidence

- Repository: `koenbroto25/les-cadas-lms`.
- Branch target saat audit terdahulu: `main`.
- Historical CI #124 SUCCESS pada SHA `d1a71b236e387ac0cd6c90ef0a06e9207cd3ae7d`.
- Catatan tersebut hanya merepresentasikan hasil CI saat itu, bukan status CI terkini.

## Historical preview metadata — reference only, not an execution target

- Pernah tercatat project Vercel `les-cadas-lms-preview`.
- Pernah tercatat deployment static frontend pada branch `main`.
- Preview tersebut tidak menyediakan backend Express/Node.js dan tidak membuktikan login, role workflow, database writes, H5P upload, atau playback.
- URL, project ID, deployment ID, dan konfigurasi preview historis sengaja tidak dipromosikan sebagai instruksi penggunaan.

## Current read-only Neon evidence — 2026-12-24

- Project: `orange-sea-38609437`.
- Database: `les_cadas_lms`.
- Branch inventory: tepat satu branch, default/primary `main` (`br-dawn-bird-bi6yp89z`).
- Applied migration registry: `001_initial_lms_schema`, `002_auth_sessions_rls`, `003_auth_session_lookup`.
- Public application tables: 13.
- `h5p_package_versions` belum ada pada Production.
- `h5p_packages=0`; `learning_materials=0`.
- Audit ini bersifat read-only; tidak ada migration, row write, seed, atau perubahan Production.

## Current action pointer

Gunakan `docs/ROADMAP.md` Bagian 13 sebagai satu-satunya rencana finalisasi terkini dan `docs/APP_READINESS_CHECKLIST.md` untuk status acceptance. Jangan gunakan dokumen historis ini untuk menjalankan deployment atau pengujian pada environment lain.


## Current disposition — 2026-12-26

This addendum is historical planning only. Vercel preview/deployment, hosting configuration, DNS, and service provisioning are not approved. Do not execute deployment steps without a new explicit owner approval. Current operating scope is governed by Master Roadmap Section 13.60.
