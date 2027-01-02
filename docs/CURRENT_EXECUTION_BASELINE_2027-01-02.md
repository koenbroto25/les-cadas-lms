# LES CADAS LMS — Current Execution Baseline

**Tanggal rekonsiliasi:** 2027-01-02  
**Repository:** `koenbroto25/les-cadas-lms` — branch tunggal `main`  
**Baseline source saat rekonsiliasi:** `426d8ad190e9289a20b79f46b4ecc3577d7fb487`

Dokumen ini menjadi ringkasan status operasional terkini. Roadmap tetap menjadi sumber urutan kerja dan histori keputusan; dokumen lama tetap dipertahankan sebagai audit trail. Jika ada konflik status historis, gunakan baseline ini sampai roadmap dan dokumen turunannya diperbarui.

## 1. Keputusan dan batas yang berlaku

- GitHub hanya branch `main`. Neon hanya Production branch `main`, database `les_cadas_lms`.
- Tidak membuat branch/database alternatif.
- Migration 016 `016_owner_admin_account_lifecycle` **sudah diterapkan** pada Neon Production main dan postflight verifikasi PASS: migration ledger, Owner-only Admin policy, delete function, runtime INSERT privilege, dan audit INSERT privilege terdeteksi.
- Migration 017 **belum disetujui dan tidak diterapkan**.
- Owner sudah memiliki jalur login sendiri dan dapat masuk; Owner bukan target simulasi/provisioning ulang. Fokus role-authentication acceptance adalah empat role lain: Admin LES, Tutor, Student, dan Guardian. Akun uji persisten dan data relasional minimum untuk empat role tersebut harus dibuktikan terpisah; jangan menganggap persetujuan sebagai bukti akun sudah dibuat.
- Deployment Production yang tercatat dalam roadmap sudah mencapai READY pada build yang disebut di catatan deployment. Itu bukan bukti bahwa semua role login, database-backed workflows, atau UAT manusia telah lulus.
- Jangan melakukan deploy/promote/rollback, perubahan secret/environment/DNS, migrasi lain, atau operasi data di luar akun uji dan data minimum yang secara eksplisit disetujui.
- H5P learner delivery dan publication tetap fail-closed sampai isolated content-origin security acceptance lulus.
- Jangan meminta export Lumi asli sebelum Tutor dashboard dan workflow authoring/upload/preview dapat diakses.

## 2. Status teknologi open-source

| Komponen | Status | Batas klaim |
|---|---|---|
| React 19, TypeScript, Vite | Digunakan | Fondasi frontend; bukan bukti UX selesai |
| Mantine v8.3 | Dependency dan integrasi awal tersedia | Migrasi semua role/workspace, theme consolidation, responsive dan accessibility masih harus diselesaikan |
| Express | Digunakan | Backend API; live role behavior tetap perlu diuji |
| PostgreSQL/Neon | Digunakan | Migration 016 sudah diterapkan; populated-data RLS acceptance belum selesai |
| H5P Standalone 3.8.2 | Terpasang | Runtime integration tidak sama dengan H5P production-ready |
| Lumi Desktop | Demo upstream lokal berhasil untuk synthetic item | Bukan bukti CADAS integration, restart persistence, atau paket Lumi asli |
| Playwright / axe-core | Tersedia dan dipakai untuk automation | Bukan pengganti manual UAT dan accessibility review |

Kandidat BlockNote, eXeLearning, Adapt, React Flow, PixiJS, Phaser, Three.js, ECharts, dan Motion tetap **deferred**. Tidak ada kewajiban mengadopsi semuanya. Mantine adalah UI foundation yang dipilih dan harus difinalisasi sebelum memperluas sistem desain.

## 3. Urutan eksekusi yang berlaku

### Wave A — Dokumentasi dan status tunggal
1. Sinkronkan README, roadmap, role traceability, open-source guide, readiness checklist, auth/security matrices, dan H5P isolation docs.
2. Tandai semua baseline lama sebagai histori, bukan status aktif.
3. Catat setiap klaim dengan evidence class: source, unit/contract, mocked browser, live database, deployed runtime, atau human UAT.
4. Perbarui versi dokumen hanya setelah seluruh referensi saling konsisten.

### Wave B — Role, authentication, authorization
1. Audit bootstrap/login/logout/session/password lifecycle dan Owner/Admin separation.
2. Audit canonical route registry, role guards, backend middleware, and data-scope enforcement.
3. Pastikan redirect, 401/403/404, session expiry/revocation, inactive account, dan cross-role denial.
4. Lengkapi dan jalankan test matrix untuk Admin LES, Tutor, Student, dan Guardian. Owner hanya dipertahankan sebagai baseline terverifikasi, bukan dibuatkan akun simulasi.
5. Buktikan akun uji dan workflow nyata; jangan menyebut role accepted hanya dari mocked tests.

### Wave C — Mantine and UX foundation
1. Audit semua penggunaan Mantine vs custom CSS.
2. Finalisasi centralized theme, tokens, typography, spacing, colors, focus, and responsive breakpoints.
3. Bangun shared patterns: AppShell, navigation, page header, cards, forms, tables, filters, dialogs, notifications, loading/empty/error/success.
4. Migrasikan login dan role workspaces bertahap tanpa mengganti API/auth behavior.
5. Jalankan desktop/tablet/mobile, keyboard, axe, visual regression, dan per-role browser acceptance.
6. Hapus CSS lama hanya setelah parity terbukti.

### Wave D — Product workflows
1. Admin lifecycle dan operasi akademik; Owner tetap menggunakan jalur yang sudah berjalan dan tidak masuk paket simulasi role.
2. Tutor authoring workflow, H5P import/validation/version/preview.
3. Student learning journey, xAPI, progress persistence.
4. Guardian linked-child and progress workflow.
5. Finance maker-checker, audit, idempotency, concurrency.
6. H5P isolated-origin security and genuine Lumi interoperability.

### Wave E — Release
Exact-SHA CI, deployment/runtime smoke, live DB/RLS acceptance, backup/recovery evidence, human UAT, and release decision. Production changes remain subject to existing explicit approval boundaries.

## 4. Acceptance reporting format

Setiap work item harus dilabeli salah satu:
- **DONE — SOURCE:** implementation exists and code review completed.
- **PASS — AUTOMATED:** exact-SHA CI/test evidence exists; specify mocked/fixture vs real integration.
- **PASS — LIVE:** actual deployed runtime/database evidence exists.
- **PASS — HUMAN UAT:** operator or real user completed the workflow.
- **BLOCKED:** name the concrete dependency and owner.
- **NOT STARTED:** no implementation/evidence yet.

Never collapse these labels into a single “done” status.

## 5. Immediate next actions

- Finish documentation reconciliation and remove stale active-status statements.
- Run role/authentication code audit and repair actual gaps.
- Complete Mantine adoption and role-workspace UX migration.
- Only then proceed to full product acceptance and final release gates.

**Current overall disposition:** IN PROGRESS. The project has a substantial source and open-source foundation, but all-role live acceptance, Mantine-wide UX completion, H5P isolation, genuine Lumi interoperability, recovery evidence, and final human UAT are not yet closed.
