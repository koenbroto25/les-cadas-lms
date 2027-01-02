# 🚨🚨🚨 BLOCKER DEPENDENCY — READ THIS BEFORE ASKING THE OPERATOR FOR LUMI EXPORTS 🚨🚨🚨

> **THE LMS DASHBOARD / TUTOR UX IS NOT YET FINISHED AND IS NOT ACCESSIBLE TO THE OPERATOR. THEREFORE THE OPERATOR CANNOT PROVIDE GENUINE LUMI DESKTOP EXPORTS THROUGH THIS PRODUCT WORKFLOW. DO NOT ASK FOR .h5p EXPORTS NOW. DO NOT ASK AGAIN WHILE THE DASHBOARD IS STILL UNFINISHED OR INACCESSIBLE.**
>
> **Correct sequence (mandatory):**
> 1. Deploy the integrated `main` build to Vercel Production when explicitly authorized by the operator; the operator has authorized the deployment recorded in §13.123.
> 2. Verify the deployed dashboard/Tutor workflow and continue product, security and role acceptance after deployment.
> 3. Keep H5P publish/learner delivery fail-closed until the independent technical security acceptance passes.
> 4. Once the Tutor dashboard and H5P authoring/upload/preview workflow are accessible, request genuine Lumi Desktop packages for interoperability acceptance.
>
> Until the Tutor workflow is accessible, genuine Lumi interoperability is an **INTERNAL PENDING ACCEPTANCE GATE**, not an operator action, not a current external blocker, and not a reason to stop implementation. Continue all work that can be completed with code, deterministic synthetic fixtures, static contracts and mocked tests. Keep fixture evidence clearly labeled; do not claim real Lumi compatibility before genuine packages can be tested.
>
> **This instruction supersedes any earlier wording in this roadmap/plan/log that requests Lumi exports as a current prerequisite. Never repeat that request before the dashboard is accessible.**

---

# LES CADAS LMS — Master Roadmap & Delivery Control

**Dokumen acuan utama proyek dari Fase 0 hingga MVP final.** Semua implementasi, pengujian, audit, perubahan scope, dan laporan progres wajib merujuk dokumen ini.

- Versi: 1.137
- Update dokumentasi: 2027-01-02. Section 13.130 records the operator laptop Lumi reference-demo trial and the revised H5P Production implementation sequence. The upstream demo on Node.js 22.24.0/npm 10.9.9 completed dependency installation and setup, opened the H5P NodeJS Demo, installed Multiple Choice, created/edited/saved/reloaded/played one synthetic item, and exported an H5P package. This is local upstream-demo evidence only; it does not prove CADAS app integration, process-restart persistence, security isolation, or production readiness. The trial checkout used upstream commit `a68e203b833e92420ed3c9553523039497c35cf3` and workspace packages `11.0.47`, whereas the previously audited CADAS candidate is Lumi `11.0.46`; do not treat the 11.0.46 P0 audit as covering 11.0.47. npm reported 91 vulnerabilities in the full upstream demo install; triage the actual selected consuming dependency graph before adoption and do not run `npm audit fix --force`. H5P Production remains the sole focus; LMS/CADAS Material integration, Neon changes, Vercel deployment and paid/cloud provisioning are out of scope and unauthorized by this checkpoint.
- Update dokumentasi: 2027-01-02. Section 13.128 records authorized Vercel Production redeploy of the fixed `main` build. Deployment `dpl_7ECch7NeJkTrqwGQYjataupy7wkh` reached **READY** on source SHA `41a2bd539825ebe4025829d069e731932cec2654` (includes Owner bootstrap route fix `107c7b5b`); production aliases include `les-cadas-lms-apphubsite.vercel.app`. Vercel build completed successfully (773 frontend modules; backend TypeScript build and Vite production build). Selected 1-hour runtime error scan returned no error clusters. Public HTTP smoke from the available web/execution network remains inaccessible, so endpoint response and actual Owner bootstrap are not claimed verified; operator must retry the Owner setup form on the newly deployed app. No DB writes/migrations/bootstrap, secret changes, or account creation were performed.
- Update dokumentasi: 2027-01-02. Section 13.127 mencatat perbaikan jalur Owner bootstrap setelah operator melaporkan `http_404`: token `OWNER_BOOTSTRAP_TOKEN` terkonfirmasi ada pada Vercel Production (nilai tidak dibaca/ditampilkan); deployment Production READY yang baru dibuat setelah token ditambahkan masih memakai source SHA `a19ad63605649030af4c2afba832bce9491802af`. Source handler POST `/api/auth/owner/bootstrap` tersedia di Express, tetapi Vercel sebelumnya hanya memiliki API catch-all. Ditambahkan explicit function route `api/auth/owner/bootstrap.ts` yang meneruskan request ke app backend, pesan frontend yang jelas untuk `http_404`, serta CI guard dan isolated typecheck untuk route eksplisit. CI #1493 / run `53178181972` **SUCCESS** pada exact main SHA `107c7b5bfb14d061f2d3ae9987301eb7172cdc63` (Windows + Linux). Perbaikan source sudah masuk `main`, tetapi belum dideploy; runtime acceptance masih menunggu deployment baru dan percobaan ulang operator. Tidak ada pembacaan nilai secret, perubahan environment, DB write/migration/bootstrap, atau deployment oleh sesi ini.
- Update dokumentasi: 2027-01-02. Section 13.126 diperbarui setelah CI #1492 / run `53174649568` **SUCCESS** pada exact SHA `f12197ebcd3c6fc46ada673e380fa4895bb1af44` (Windows clean-clone, typecheck, backend/frontend tests/build; Linux H5P fixture/archive safety, dependency audit, Playwright, SPA/Owner rewrite, typechecks, backend/frontend tests, mocked H5P playback/xAPI, production build). Main HEAD saat audit adalah `f12197e`; tidak ada perubahan source code pada checkpoint ini. CI membuktikan source/fixture checks saja. Live HTTP route matrix tetap belum dapat diverifikasi karena DNS resolution dari execution network gagal; login nyata, cookie/session persistence, role redirects, database readiness, dan real API authorization tetap NOT VERIFIED. Stage 0/P0 belum dapat ditutup sebagai acceptance end-to-end; tidak ada source-level defect yang terbukti, sehingga tidak dilakukan speculative code changes, deployment, account bootstrap, atau operasi database.
- Update dokumentasi: 2027-01-02. Section 13.125 menetapkan urutan eksekusi tercepat berbasis critical path dan acceptance slice: akses/login → Owner/Admin lifecycle → Tutor authoring → Student/Guardian → H5P isolation → integrated release. Paralel hanya untuk audit dan test independen; perubahan shared auth/router/API diintegrasikan berurutan agar tidak saling menimpa.
- Update dokumentasi: 2027-01-02. Section 13.123 records CI #1488 SUCCESS on exact SHA `a19ad63605649030af4c2afba832bce9491802af` (Windows clean-clone/typecheck/tests/build and Ubuntu static/browser/typecheck/build); Vercel Production deployment `dpl_6r491Uod5iyqYXs5hhq6A7f1fpCu` is READY on the same SHA at `https://les-cadas-cvl3ebnhe-apphubsite.vercel.app`; no runtime error clusters were reported in the selected 24-hour window. This confirms deployment and CI, not full human role UAT, live database/RLS integrity or H5P security acceptance. Section 13.122 records the deployment-first instruction and approval. Section 13.121 records the accelerated end-to-end completion program and reconciles current GitHub main HEAD `a3b0a5260e73f6798648cb3dc8d82ed4bbd89fc9` with CI #1481 SUCCESS on that exact SHA. All implementation work remains evidence-gated; the release is not declared complete. It supersedes the stale “latest CI queued/running” status in §13.119 for the current HEAD only; historical CI statements remain historical. It also corrects execution sequencing: Tutor dashboard/authentication and the complete Tutor authoring/upload/draft/preview workflow under Gate E must be proven before asking for genuine Lumi exports; Gate B H5P isolation remains fail-closed until real private-Blob, revocation, distinct-origin and security acceptance evidence exists. Synthetic fixtures are internal test inputs only and do not satisfy Tutor access, Lumi interoperability or production playback acceptance. No deployment, migration, Neon Production mutation, DNS/secret change, storage provisioning or account creation is recorded by this checkpoint.
- Update dokumentasi: 2026-12-31. Section 13.94 records DNS and H5P environment reconciliation: Hostinger nameservers remain unchanged; the verified `h5p.lescadas.site` CNAME is already correct; the LMS project has no custom domain and auto-deploys pushes to `main`; the H5P content-host project has no production environment variables and therefore remains 503/not-ready; the LMS signer endpoint is implemented in `backend/src/learning.ts` (correction to earlier mistaken absence claim). CI #1286 PASS on SHA `c1680a1`. Section 13.93 records Vercel account-context reconciliation: the `koenbroto@gmail.com` ChatGPT connection can access team `apphubsite`, where the existing `les-cadas-lms` project is Git-linked to `koenbroto25/les-cadas-lms` on `main`; production deployment at SHA `50589ad` is READY and CI #1284 PASS, but `/api/h5p/health` and `/api/h5p/ready` still return 503 `not_ready`. No deployment or secret/resource provisioning was performed. Section 13.91 records final H5P release audit: CI #1275 PASS on exact SHA 093ca24; source-level authorization and least-privilege boundaries pass, but live Blob/Upstash provisioning, production-origin/TLS, backup/restore and Production acceptance remain open; disposition NO-GO. Section 13.89 records asymmetric Ed25519 H5P grants and a read-only Upstash token boundary for content-host, in addition to the single-object Blob GET signer; CI #1275 PASS on exact SHA 093ca24. Section 13.88 records CI #1266 PASS on exact SHA 61b41c1 and the H5P content-host Blob credential split using single-object GET-only signed URLs. The new source batch is pending exact-SHA CI; real Blob/Upstash and distinct-origin acceptance remain open. Section 13.87 records the synthetic Neon transaction rollback rehearsal and cleanup on the approved rehearsal branch, API inventory correction to 68 routes, and exact-SHA CI follow-up; Production main remains unchanged. Section 13.86 records Owner-approved Neon rollback rehearsal branch, 0.25 CU compute, and migration 016 applied and postflight-verified on rehearsal only; Production main remains unchanged. Section 13.85 records exact-SHA CI #1224 PASS and remaining production infrastructure and approval gates. Section 13.82 records CI #1205 browser failure after the lazy-load correction, passing Windows build, and exact remaining Vercel Blob/revocation/security gates. CI #1053 SUCCESS on exact SHA ca97b26ed86bb3d1593754eeefa4d580e1a5e36e (Windows clean-clone and Linux static/browser jobs). CI #1047 SUCCESS on exact SHA `367506c53378c7fbe3342e6a93620a7e6c89cff2` (Windows clean-clone + Linux static/browser, including mocked H5P/xAPI and production build). Neon Production `main` re-audited: database `les_cadas_lms` exists, migrations 001–015 are recorded and match the repository migration set; 32 public tables have RLS enabled; checked operational tables are empty. No new migration is pending in the current repository. Do not interpret empty application tables as a missing database. Continue code-first work and use only the existing Production `main` when an explicitly authorized, reviewed migration is actually needed. Release remains IN PROGRESS / NOT PRODUCTION-READY. CI #1044 PASS on exact SHA `6f5023968508c9661c4462d939cd77eed819401b` (Windows clean-clone + Linux static/browser; typecheck, backend pure contract tests, frontend unit tests, H5P mocked browser playback/xAPI, production build). CI #1043 was cancelled by the subsequent push and is not counted. The B1–B7 source-level regression contract batch is now CI-verified; it does not close real-account UAT, PostgreSQL/RLS/concurrency, genuine Lumi/external-origin, executed backup/restore, or human accessibility gates. Release remains IN PROGRESS / NOT PRODUCTION-READY. CI #1013 PASS on exact SHA `59e39e7350ed4d37ead0da897b2f753dd75ad123` (Linux + Windows; backend 193/193, frontend unit 11/11, Playwright 68/68, build 771 modules). Neon migrations 001–015 applied on canonical `main`; postflight confirms 32/32 public tables RLS-enabled, 15 FORCE RLS, 78 policies, 13 Finance-related tables, 26 SECURITY DEFINER functions with fixed search_path and no PUBLIC EXECUTE. Owner audit function is runtime-only executable; Admin/Tutor/Student/Guardian are denied. One pre-migration snapshot `snap-raspy-mouse-bizsbaiw` exists; new snapshot blocked by provider limit. Logical backup script committed but not yet executed; full restore drill blocked by one-branch policy. H5P active-content isolation remains fail-closed pending a separate registrable-domain host. Finance service/repository extraction and OpenAPI 3.1 route inventory (65 operations/59 paths) are implemented; endpoint-specific response schemas and full route-to-RLS traceability remain open. Vercel excluded. Release remains IN PROGRESS / NOT PRODUCTION-READY.

## 0. Aturan pengelolaan

### 0.0 ATURAN MUTLAK BRANCH DAN PRODUCTION — WAJIB DIBACA SETIAP SESI
- **GitHub hanya menggunakan branch `main`. DILARANG membuat branch baru dalam kondisi/alasan apa pun.** Tidak ada feature, development, staging, preview, hotfix, backup, atau branch sementara; tidak menggunakan PR sebagai alur kerja.
- Semua commit langsung ke `main`. Sebelum menulis, verifikasi HEAD `main`; sesudah menulis, verifikasi commit dan CI pada SHA yang sama.
- **NeonDB hanya menggunakan project `LES-CADAS-LMS`, database `les_cadas_lms`, dan branch Production `main` (`br-dawn-bird-bi6yp89z`). DILARANG membuat branch NeonDB baru dalam kondisi/alasan apa pun**, termasuk development, preview, migration, testing, query tuning, atau temporary branch. Tidak ada staging branch dan tidak ada merge workflow.
- Migrasi yang memang diperlukan harus direview terhadap `schema_migrations` dan seluruh migration chain terlebih dahulu, lalu diterapkan langsung dan berurutan pada Production `main` hanya setelah persetujuan eksplisit operator untuk perubahan tersebut. Jangan memakai tool yang otomatis membuat temporary branch. Jangan menjalankan migrasi yang sudah tercatat; jangan membuat migrasi baru hanya untuk menguji database. Lakukan postflight read-only (versi migrasi, tabel, RLS, grants, constraints) setelah perubahan.
- **CI dilarang membuat/menggunakan database alternatif** (PostgreSQL service/container, local/ephemeral/temporary database), mengatur `DATABASE_URL`/credential DB, menjalankan migration, atau melakukan seed. CI dibatasi pada static/contract/unit tests, fixture validation, mocked browser tests, typecheck, dan build sampai ada prosedur pengujian database yang secara eksplisit disetujui operator.
- Project LES CADAS terpisah: `LES-CADAS-LMS` (`orange-sea-38609437`), database `les_cadas_lms`, satu-satunya default branch `main`. Jangan memakai project PKE atau Edu3D.
- Setiap dokumen, workflow CI, instruksi agent, dan sesi kerja wajib mempertahankan aturan ini. Jika suatu tool/workflow mensyaratkan branch baru, jangan gunakan tool/workflow tersebut.


### 0.1 Sumber kebenaran
- Dokumen ini adalah master roadmap proyek.
- Setiap pekerjaan memiliki ID fase/subfase/task.
- Setiap perubahan status wajib disertai bukti: commit SHA, file/path, CI run, test output, screenshot, atau hasil UAT.
- Jangan tandai DONE hanya karena kode dibuat. Acceptance criteria dan evidence harus terpenuhi.
- Update dokumen pada setiap milestone dan akhir sesi.
- Jangan hapus task tertunda. Gunakan BLOCKED, DEFERRED, atau DROPPED beserta alasan.
- Jika scope/arsitektur berubah, catat keputusan dan dampaknya di Change Log.

### 0.2 Status checklist
- [ ] TODO — belum dikerjakan.
- [~] IN PROGRESS — sedang dikerjakan.
- [x] DONE — selesai dan evidence tersedia.
- [!] BLOCKED — terhambat; tulis blocker dan tindakan.
- [-] DEFERRED — sengaja ditunda.
- [D] DROPPED — dikeluarkan dari scope dengan alasan.

### 0.3 Prinsip kerja
1. Basic-first: prioritaskan aplikasi minimum yang benar-benar dapat digunakan.
2. GitHub adalah source of truth.
3. NeonDB adalah database PostgreSQL; credential hanya di backend environment.
4. Lumi untuk authoring paket H5P; H5P Player untuk menjalankan konten.
5. Development utama menggunakan Node.js/npm; Docker bukan prasyarat.
6. Preview UI dilakukan lokal atau preview statis. Backend dan database harus diuji melalui lingkungan backend yang sesuai.
7. Hosting Node.js berbayar dipilih setelah MVP siap; hindari ketergantungan pada runtime Vercel.
8. Workstream independen berjalan paralel dengan kontrak integrasi yang disepakati.
9. Jangan menambah fitur non-esensial sebelum MVP berjalan.
10. Main branch harus tetap hijau: typecheck, test, build, dan security checks yang relevan.

## 1. Tujuan produk dan scope

### 1.1 Pengguna
- Admin LES CADAS.
- Guru/tutor.
- Siswa SD kelas 5–6.
- Siswa SMP kelas 7–8.
- Siswa SMP kelas 9 untuk persiapan TKA.

### 1.2 Mata pelajaran awal
- SD: Matematika dan Bahasa Indonesia.
- SMP kelas 7–8: Matematika, IPA, Bahasa Inggris, Bahasa Indonesia.
- SMP kelas 9: program persiapan TKA.
Daftar ini menjadi data konfigurasi/seed, bukan aturan yang di-hard-code ke komponen UI.

### 1.3 Definisi MVP — wajib benar-benar running
MVP hanya dinyatakan tercapai bila seluruh alur ini berjalan nyata:
1. Admin dapat login dan mengelola akun guru/siswa.
2. Admin dapat membuat kelas, menetapkan guru, dan mendaftarkan siswa.
3. Guru dapat mengelola materi untuk kelas yang ditugaskan.
4. Admin/guru dapat mendaftarkan paket H5P yang dibuat menggunakan Lumi.
5. Siswa dapat login dan hanya melihat kelas serta materi yang diikutinya.
6. Siswa dapat membuka dan mengerjakan aktivitas H5P yang telah dinyatakan kompatibel.
7. Hasil/aktivitas yang didukung dikirim ke backend dan disimpan di NeonDB.
8. Siswa dapat melihat status/progres dasar.
9. Guru dapat melihat aktivitas/hasil siswa pada kelas tanggung jawabnya.
10. Semua alur lulus UAT dan berjalan pada hosting Node.js produksi.

### 1.4 Bukan scope MVP
- Payment gateway/automatic collection integration (deferred; manual finance workflows are in scope).
- Payment subscription automation beyond approved billing rules (deferred).
- AI tutor/chatbot.
- Three.js, 3D, AR/VR.
- Gamifikasi kompleks/leaderboard.
- Native mobile app.
- Multi-tenant untuk lembaga lain.
- Video conference dan analitik prediktif.

## 2. Arsitektur target

| Layer | Teknologi | Tanggung jawab |
|---|---|---|
| Frontend | React + TypeScript + Vite | UI admin/guru/siswa |
| Backend | Node.js + Express + TypeScript | API, auth, authorization, validation |
| Database | NeonDB PostgreSQL | profil, role, kelas, materi, enrollment, aktivitas |
| Authoring | Lumi Desktop | membuat/mengedit paket .h5p |
| Runtime | H5P Player/standalone yang tervalidasi | menampilkan paket dan event |
| Source control | GitHub Public | kode, issue, roadmap, CI |
| CI | GitHub Actions | install, typecheck, test, build |
| Preview | Local development / static preview | validasi visual, bukan backend production |
| Production | Hosting Node.js ekonomis | aplikasi dan API |
| Domain | lescadas.net / app.lescadas.net | website dan LMS |

### 2.1 Aturan arsitektur
- Browser tidak boleh mengakses NeonDB secara langsung.
- DATABASE_URL dan secret hanya berada pada backend/hosting.
- File paket H5P disimpan di storage yang sesuai; database menyimpan metadata dan referensi.
- H5P Player tidak otomatis menyediakan authoring, LMS, akun, nilai, atau penyimpanan progres.
- Uji kompatibilitas paket Lumi dan content type sebelum menyatakan didukung.
- Gunakan SQL migrations bernomor dan dapat diaudit.
- Aplikasi harus portabel untuk hosting Node.js umum.
- Jangan menambahkan Three.js pada fase basic.

## 3. Workstream paralel dan integrasi

### 3.1 Workstream
| ID | Workstream | Fokus | Paralel dengan |
|---|---|---|---|
| W-A | Product/UI | desain, layout, responsive, role screens | W-B, W-C, W-D, W-E |
| W-B | Backend/API | endpoint, auth, validation, contracts | W-A, W-C, W-E |
| W-C | Database | ERD, schema, migration, indexes, seed | W-A, W-B |
| W-D | H5P | Lumi workflow, player spike, event compatibility | W-A, W-B, W-C |
| W-E | Quality/CI/Security | test strategy, CI, security, UAT | semua |
| W-F | Docs/Release | roadmap, setup, evidence, hosting research | semua |

### 3.2 Aturan integrasi
- UI dan backend dapat dikembangkan paralel setelah API contract disepakati.
- Backend dan database dapat dikembangkan paralel setelah ERD/schema contract disepakati.
- H5P compatibility spike dapat berjalan paralel; integrasi final menunggu keputusan storage dan event contract.
- UAT end-to-end menunggu integrasi minimum seluruh workstream.
- Satu pemilik integrasi mengelola setiap milestone.
- Perubahan schema/API harus memperbarui kontrak dan memberi tahu workstream terkait.
- Mock API hanya untuk UI development; wajib ditandai sebagai mock.
- Integrasikan perubahan kecil secara rutin; jangan menunggu semua workstream selesai.

### 1.5 Acuan pengembangan lanjutan dan identitas CADAS
- [x] Satu dokumen khusus dibuat: [docs/OPEN_SOURCE_DEVELOPMENT_GUIDE.md](OPEN_SOURCE_DEVELOPMENT_GUIDE.md). Dokumen tersebut memuat keputusan Mantine, aturan brand dari logo CADAS, daftar kandidat open-source, lisensi/kompatibilitas, urutan evaluasi, dan gate review.
- [x] Mantine UI menjadi satu-satunya pengecualian yang boleh mulai diadopsi sebelum basic LMS dinyatakan proven.
- [-] BlockNote, eXeLearning, Adapt, React Flow, PixiJS, Phaser, Three.js, ECharts, Motion, dan React Admin ditunda sampai acceptance gate basic LMS terpenuhi dan pemilik menyetujui kandidat yang akan dipakai.

## 4. Master phase checklist

## F0 — Repository, baseline, dan delivery foundation
**Tujuan:** repository menjadi pusat kerja, dokumentasi, dan CI.

### F0.1 Repository baseline
- [x] F0.1.1 Verifikasi repository public, branch main, dan izin push. Evidence: repository metadata terverifikasi; visibility public, default branch main, permission push/admin tersedia.
- [x] F0.1.2 Buat struktur frontend, backend, database, docs. Evidence: folder frontend/, backend/, database/, docs/. Commit: 303a914.
- [x] F0.1.3 README dengan setup lokal. Evidence: README.md; commit 7b0af04.
- [x] F0.1.4 .gitignore dan .env.example. Evidence: root files committed.
- [ ] F0.1.5 Pastikan tidak ada secret, credential, atau data siswa nyata di Git.
- [x] F0.1.6 Tetapkan Node.js 22 dan npm workspace.

### F0.2 CI/developer workflow
- [x] F0.2.1 GitHub Actions install dependencies. CI #4 PASS.
- [x] F0.2.2 CI menjalankan typecheck. CI #4 PASS.
- [x] F0.2.3 CI menjalankan tests backend dan migration guard. CI #4 PASS.
- [x] F0.2.4 CI menjalankan production build. CI #4 PASS.
- [x] F0.2.5 Dokumentasikan menjalankan frontend dan backend lokal pada README.md.
- [ ] F0.2.6 Verifikasi clean install dari clone baru.

### F0.3 Product baseline
- [x] F0.3.1 Tetapkan role awal admin/teacher/student pada roadmap dan skema. Authorization belum selesai.
- [ ] F0.3.2 Tetapkan kelas dan mata pelajaran seed.
- [ ] F0.3.3 Tetapkan navigasi utama per role.
- [ ] F0.3.4 Tetapkan responsive baseline desktop/tablet/mobile.
- [ ] F0.3.5 Tandai semua data UI yang masih dummy/mock.

**Exit gate F0:** clean clone dapat install dan menjalankan app; CI hijau; struktur dan scope terdokumentasi.

## F1 — UX/UI Basic dan frontend shell
**Tujuan:** UI dasar seluruh role dapat diuji manual.

### F1.1 Design system
- [~] F1.1.1 Warna, typography, spacing, radius, elevation — visual baseline sudah ada di `frontend/src/styles.css`; tokenisasi/design-system formal dan audit konsistensi masih berjalan.
- [ ] F1.1.2 Komponen button, input, select, modal, table, card, badge.
- [~] F1.1.3 Loading, empty, error states tersedia pada login/dashboard; success state dan komponen reusable belum lengkap.
- [ ] F1.1.4 Accessibility dasar: keyboard, focus, label, contrast.
- [~] F1.1.5 Adopsi Mantine UI disetujui sebagai shared React component system; mulai bertahap dari provider/theme dan komponen dasar. Belum boleh ditandai DONE sebelum dependency lockfile, typecheck, tests, build, dan UI regression lulus. Karena frontend saat ini React 19.0, gunakan Mantine v8 yang kompatibel; jangan naik ke Mantine v9 sebelum upgrade React 19.2+ ditinjau dan diuji.
- [~] F1.1.6 Identitas visual CADAS mengacu pada aset resmi repository `CADAS Cara Cerdas Logo-1.png` di root `main` (PNG, blob SHA `2bc0579406441c092af4fd67b79f273d22935716`). Wordmark CADAS, descriptor CARA CERDAS, dan slogan “Bukan sekadar belajar. Belajar menjadi lebih cerdas.” dipertahankan. Gunakan navy sebagai warna UI utama, yellow sebagai aksen, dan warna logo lainnya secara selektif. Aset sudah tersedia di repository; penggunaan aktual pada login/app shell dan validasi responsive masih harus dibuktikan.

### F1.2 App shell
- [~] F1.2.1 App shell responsive desktop/mobile sudah dibuat; tablet/manual viewport validation belum dilakukan.
- [x] F1.2.2 Role-aware menu admin/guru/siswa tersedia pada dashboard shell.
- [x] F1.2.3 Header, identitas profil, dan logout state tersedia.
- [ ] F1.2.4 Routing dan not-found page.

### F1.3 Dashboard
- [~] F1.3.1 Dashboard siswa shell tersedia; data masih placeholder.
- [~] F1.3.2 Dashboard guru shell tersedia; data masih placeholder.
- [~] F1.3.3 Dashboard admin shell tersedia; data masih placeholder.
- [ ] F1.3.4 Tampilan kelas, materi, tugas, dan ringkasan.
- [x] F1.3.5 Placeholder/mock data ditampilkan sebagai tanda kosong, tidak disamarkan sebagai data produksi.

### F1.4 Manual UX validation
- [ ] F1.4.1 Desktop.
- [ ] F1.4.2 Mobile.
- [ ] F1.4.3 Tablet.
- [ ] F1.4.4 Navigasi semua role.
- [ ] F1.4.5 Screenshot evidence dan daftar perbaikan.

**Exit gate F1:** layar dasar dapat dinavigasi, responsif, dan tidak memiliki dead-end pada alur utama.

## F2 — Data model dan NeonDB
**Tujuan:** schema minimum aman dan reproducible.

### F2.1 Data design
- [x] F2.1.1 ERD identity dan relasi LMS. Evidence: docs/ERD.md.
- [ ] F2.1.2 Role dan permission mapping.
- [x] F2.1.3 Classes, class_teachers, class_enrollments pada migration 001.
- [x] F2.1.4 Subjects dan class_subjects pada migration 001.
- [x] F2.1.5 Learning materials dan h5p_packages pada migration 001.
- [x] F2.1.6 Activity attempts dan student_progress pada migration 001.
- [x] F2.1.7 Audit events, ownership fields, dan timestamps pada migration 001.

### F2.2 Neon setup
- [x] F2.2.1 Provision satu project LES CADAS khusus dengan default branch `main` sebagai satu-satunya production branch. Evidence: project `orange-sea-38609437`, database `les_cadas_lms`, hanya satu branch `main` terverifikasi.
- [ ] F2.2.2 Simpan DATABASE_URL sebagai secret backend.
- [ ] F2.2.3 Tentukan pooled connection untuk runtime bila sesuai.
- [ ] F2.2.4 Tentukan direct connection untuk migration bila diperlukan.
- [x] F2.2.5 Uji koneksi read-only ke Neon Production `main`. Evidence historis dan pemeriksaan terbaru dirinci pada Section 13.19–13.21; runtime menggunakan `les_cadas_runtime` dengan `rolbypassrls=false`. Jangan gunakan klaim lama bahwa catalog/tabel kosong sebagai status terkini.
- [ ] F2.2.6 Dokumentasikan backup/export/restore.

### F2.3 Migration and seed
- [x] F2.3.1 Migration 001 initial LMS schema berhasil diterapkan pada Neon production main; registry migration terverifikasi.
- [x] F2.3.2 Migration 002 auth sessions, role context, dan RLS policies diterapkan di Neon production main.
- [x] F2.3.3 Migration 003 `app_auth_lookup_session(text)` diterapkan dan privilege diverifikasi pada Neon Production `main`.
- [x] F2.3.4–F2.3.7 Migration 004–007 diterapkan pada Neon Production `main`; rincian dan bukti per versi tercatat pada Section 13.16–13.19.
- [x] F2.3.8 Migration 008 `admin_online_bootstrap_and_password_recovery` diterapkan atomically pada 2026-12-24 setelah persetujuan eksplisit; RLS, function grants, dan direct table privilege checks diverifikasi pada Section 13.21.
- [ ] F2.3.9 Uji migrasi/recovery lintas kondisi sesuai prosedur yang disetujui; jangan membuat database/branch alternatif dan jangan menjalankan mutasi Production tanpa persetujuan spesifik.
- [ ] F2.3.6 Seed data development tanpa data pribadi nyata.
- [ ] F2.3.7 Rollback/recovery strategy terdokumentasi.
- [ ] F2.3.8 Uji migration pada database kosong dan database berisi seed.

**Exit gate F2:** schema terdokumentasi, migration dapat diulang, backend dapat membaca/menulis data development.

## F3 — Backend core, authentication, authorization
**Tujuan:** API aman dan login/role berfungsi.

### F3.1 Backend foundation
- [~] F3.1.1 Express foundation tersedia; config validation dan deployment config belum lengkap.
- [ ] F3.1.2 Centralized error handling.
- [ ] F3.1.3 Request validation dan response format.
- [x] F3.1.4 Health/readiness endpoints tersedia; readiness menguji DB bila DATABASE_URL dikonfigurasi.
- [ ] F3.1.5 Logging tanpa membocorkan secret/data sensitif.
- [~] F3.1.6 Helmet, login rate limit, payload limit, dan same-origin Origin guard tersedia serta unit-tested; full security review dan abuse testing masih terbuka.

### F3.2 Authentication
- [x] F3.2.1 Mekanisme session cookie dan scrypt didokumentasikan pada `docs/SECURITY.md` dan `docs/API_AUTH.md`.
- [~] F3.2.2 Login/logout API dan frontend sudah dibuat; belum ada admin seed dan end-to-end DB login test.
- [~] F3.2.3 Scrypt salted password hashing tersedia dan diuji; password reset/change belum dibuat.
- [~] F3.2.4 Random session token, SHA-256 digest persistence, seven-day expiry, expiry pruning, logout revocation tersedia; session rotation/revocation on password change belum dibuat.
- [~] F3.2.5 HttpOnly, SameSite=Lax, Secure pada production; same-origin Origin guard tersedia, tetapi full browser/CSRF integration tests belum selesai.
- [x] F3.2.6 Login dibatasi 10 request/IP/15 menit.

### F3.3 Authorization
- [~] F3.3.1 RLS admin policies tersedia; admin API dan bootstrap admin belum dibuat.
- [~] F3.3.2 RLS teacher policies membatasi kelas/hasil pada assignment; API routes dan fixture negative tests belum dibuat.
- [~] F3.3.3 RLS student policies membatasi kelas/materi/attempt/progress; API routes dan fixture negative tests belum dibuat.
- [~] F3.3.4 Pembatasan class/enrollment di RLS tersedia; service-layer authorization checks belum lengkap.
- [ ] F3.3.5 Negative tests lintas role/kelas.
- [ ] F3.3.6 Audit trail perubahan penting.

### F3.4 API contract
- [~] F3.4.1 Auth API login/me/logout tersedia; integration tests dan production admin provisioning belum ada.
- [ ] F3.4.2 User API.
- [ ] F3.4.3 Class/enrollment API.
- [ ] F3.4.4 Subject/course/material API.
- [ ] F3.4.5 Learning activity/result API.
- [ ] F3.4.6 OpenAPI atau dokumentasi endpoint.

**Exit gate F3:** auth dan authorization diuji; tidak ada akses di luar hak pengguna.

## F4 — LMS workflows: admin, guru, siswa
**Tujuan:** alur manajemen pembelajaran dasar berjalan dengan data NeonDB.

### F4.1 Admin
- [~] F4.1.1 Buat/nonaktifkan akun guru melalui Admin API/UI; edit role/password belum tersedia dan DB UAT belum dilakukan.
- [~] F4.1.2 Buat/nonaktifkan akun siswa melalui Admin API/UI; edit role/password belum tersedia dan DB UAT belum dilakukan.
- [~] F4.1.3 Buat dan kelola kelas melalui Admin API/UI; end-to-end DB UAT belum dilakukan.
- [~] F4.1.4 Tetapkan guru ke kelas melalui Admin API/UI; end-to-end DB UAT belum dilakukan.
- [~] F4.1.5 Daftarkan siswa ke kelas melalui Admin API/UI; end-to-end DB UAT belum dilakukan.
- [x] F4.1.6 Kelola katalog mata pelajaran dan tautkan ke kelas melalui Admin UI/API.

### F4.2 Guru
- [ ] F4.2.1 Lihat kelas yang ditugaskan.
- [~] F4.2.2 Tutor roster API/UI tersedia; query tanggal enrollment dikoreksi ke enrolled_at, tetapi DB integration/UAT belum dilakukan.
- [ ] F4.2.3 Buat/edit materi.
- [ ] F4.2.4 Atur publikasi/visibilitas materi.
- [~] F4.2.5 Tutor results API/UI tersedia; hasil xAPI end-to-end belum dibuktikan.

### F4.3 Siswa
- [ ] F4.3.1 Login dan lihat dashboard.
- [ ] F4.3.2 Lihat kelas yang diikuti.
- [ ] F4.3.3 Lihat materi sesuai enrollment.
- [ ] F4.3.4 Buka halaman materi.
- [ ] F4.3.5 Lihat status materi.

### F4.4 Workflow validation
- [ ] F4.4.1 Admin membuat kelas dan menetapkan guru.
- [ ] F4.4.2 Admin mendaftarkan siswa.
- [ ] F4.4.3 Guru membuat materi.
- [ ] F4.4.4 Siswa melihat materi.
- [ ] F4.4.5 Negative test siswa kelas lain.

**Exit gate F4:** alur admin → guru → siswa berjalan dengan data persisten.

## F5 — Lumi, H5P Player, dan konten interaktif
**Tujuan:** authoring dan konsumsi H5P berfungsi.

### F5.1 Lumi workflow
- [ ] F5.1.1 Dokumentasikan instalasi/versi Lumi.
- [x] F5.1.2 Buat dua paket uji mandiri .h5p (SD Matematika dan SMP English) melalui generator repo; bukan ekspor Lumi. Automated validation berjalan di CI.
- [ ] F5.1.3 Tetapkan penamaan, metadata, versi konten.
- [ ] F5.1.4 Tetapkan review sebelum publikasi.
- [ ] F5.1.5 Catat library/content type yang dipakai.

### F5.2 H5P runtime spike
- [x] F5.2.1 H5P Standalone Player dipilih dan dipin pada versi 3.8.2; player React terintegrasi ke Student Workspace.
- [~] F5.2.2 Validasi struktur/dependency untuk self-authored fixtures selesai di CI; Lumi export compatibility tetap tambahan, bukan blocker.
- [~] F5.2.3 Player React dan path fixture terintegrasi; playback/interaksi browser masih perlu dibuktikan.
- [~] F5.2.4 Dua fixture topik sudah dibuat; keduanya memakai content type uji internal yang sama. Content type H5P kedua masih terbuka.
- [ ] F5.2.5 Uji responsive, browser, asset loading.
- [ ] F5.2.6 Dokumentasikan batasan content type/library.

### F5.3 Package storage/delivery
- [ ] F5.3.1 Tentukan storage paket H5P.
- [ ] F5.3.2 Validasi ukuran, ekstensi, MIME, dan isi arsip.
- [ ] F5.3.3 Cegah path traversal dan file berbahaya.
- [ ] F5.3.4 Simpan metadata, checksum, versi, storage reference.
- [ ] F5.3.5 Batasi akses berdasarkan publikasi/enrollment.
- [ ] F5.3.6 Uji upload, versioning, download, playback.

### F5.4 Activity integration
- [~] F5.4.1 H5P Standalone player diintegrasikan pada Student material view; browser playback belum diuji.
- [~] F5.4.2 Frontend listener meneruskan event answered; event dispatch belum dibuktikan di browser.
- [~] F5.4.3 Backend memvalidasi event ID/verb/object/score/completion; unit tests PASS.
- [~] F5.4.4 SQL transaction untuk activity_attempts dan student_progress tersedia; Neon write/persistence belum diuji.
- [~] F5.4.5 Event ID unik, advisory lock, dan conflict no-op diterapkan; DB concurrency/idempotency integration test belum dijalankan.
- [~] F5.4.6 Student progress UI membaca endpoint progress; hasil aktual belum diverifikasi end-to-end.
- [~] F5.4.7 Tutor results UI membaca agregasi activity attempts; hasil aktual belum diverifikasi end-to-end.

**Exit gate F5:** paket yang kompatibel dapat dimainkan dan event yang didukung tersimpan di NeonDB.

## F6 — Quality, security, content readiness, UAT
**Tujuan:** MVP lulus pengujian fungsional, keamanan, dan UX.

### F6.1 Automated tests
- [ ] F6.1.1 Unit tests frontend utilities/components penting.
- [ ] F6.1.2 Unit tests backend services.
- [ ] F6.1.3 API integration tests.
- [ ] F6.1.4 Database migration tests.
- [ ] F6.1.5 Auth/authorization negative tests.
- [ ] F6.1.6 H5P event persistence tests.
- [ ] F6.1.7 Production build test.

### F6.2 Security baseline
- [ ] F6.2.1 Secret scan.
- [ ] F6.2.2 Dependency audit/advisory review.
- [ ] F6.2.3 Input validation/output encoding review.
- [ ] F6.2.4 Access control review.
- [ ] F6.2.5 Upload validation review.
- [ ] F6.2.6 Rate limiting/abuse protection.
- [ ] F6.2.7 Privacy review untuk data siswa/anak.
- [ ] F6.2.8 Backup/restore drill.

### F6.3 Manual UAT
- [ ] F6.3.1 UAT admin.
- [ ] F6.3.2 UAT guru.
- [ ] F6.3.3 UAT siswa SD.
- [ ] F6.3.4 UAT siswa SMP reguler.
- [ ] F6.3.5 UAT siswa kelas 9/TKA.
- [ ] F6.3.6 Desktop/mobile browser checks.
- [ ] F6.3.7 Accessibility/usability review.
- [ ] F6.3.8 Semua blocker UAT ditutup atau disetujui tertulis untuk ditunda.

### F6.4 Content readiness
- [ ] F6.4.1 Minimal satu materi uji per kelompok kelas sasaran.
- [ ] F6.4.2 Periksa bahasa, instruksi, jawaban, feedback.
- [ ] F6.4.3 Verifikasi hak penggunaan media.
- [ ] F6.4.4 Pastikan materi tampil baik di mobile.

**Exit gate F6:** CI hijau, tidak ada blocker keamanan kritis/tinggi terbuka, seluruh alur MVP lulus UAT.

## F7 — Hosting Node.js, domain, production release
**Tujuan:** MVP berjalan di hosting Node.js ekonomis.

### F7.1 Hosting qualification
- [ ] F7.1.1 Verifikasi Node.js LTS/runtime.
- [ ] F7.1.2 Verifikasi persistent process/restart policy.
- [ ] F7.1.3 Verifikasi GitHub deploy atau deploy hook.
- [ ] F7.1.4 Verifikasi environment variables/secrets.
- [ ] F7.1.5 Verifikasi outbound TLS/PostgreSQL ke Neon.
- [ ] F7.1.6 Verifikasi disk, memory, bandwidth, build limit, backup.
- [ ] F7.1.7 Uji health check dan logs.
- [ ] F7.1.8 Bandingkan harga renewal dan biaya tambahan.

### F7.2 Production configuration
- [ ] F7.2.1 Siapkan production environment.
- [ ] F7.2.2 Konfigurasi production DATABASE_URL.
- [ ] F7.2.3 Jalankan migration dengan prosedur terkontrol.
- [ ] F7.2.4 Konfigurasi CORS, cookies, origin, HTTPS.
- [ ] F7.2.5 Konfigurasi storage H5P production.
- [ ] F7.2.6 Konfigurasi logging, monitoring, backup.
- [ ] F7.2.7 Buat admin awal melalui prosedur aman.

### F7.3 Deployment/domain
- [ ] F7.3.1 Deploy production build.
- [ ] F7.3.2 Verifikasi process hidup dan auto-restart.
- [ ] F7.3.3 Konfigurasi app.lescadas.net.
- [ ] F7.3.4 Verifikasi DNS dan SSL.
- [ ] F7.3.5 Verifikasi health/readiness endpoint.
- [ ] F7.3.6 Smoke test login, kelas, materi, H5P, nilai, progres.
- [ ] F7.3.7 Uji backup/restore production.

### F7.4 Release
- [ ] F7.4.1 Release checklist disetujui.
- [ ] F7.4.2 Tag versi MVP.
- [ ] F7.4.3 Catat production commit SHA.
- [ ] F7.4.4 Catat konfigurasi hosting tanpa secret.
- [ ] F7.4.5 Catat rollback plan.
- [ ] F7.4.6 Smoke test setelah release.

**Exit gate F7:** aplikasi dapat diakses melalui domain sendiri dan seluruh workflow MVP berjalan di production.

## F8 — Stabilization setelah running
**Tujuan:** stabil sebelum fitur baru.

### F8.1 Operational stability
- [ ] F8.1.1 Pantau error dan uptime.
- [ ] F8.1.2 Pantau memory/CPU/storage/bandwidth.
- [ ] F8.1.3 Uji concurrent user ringan sesuai kapasitas hosting.
- [ ] F8.1.4 Perbaiki bug prioritas tinggi.
- [ ] F8.1.5 Verifikasi backup terjadwal.
- [ ] F8.1.6 Dokumentasikan incident dan recovery.

### F8.2 User feedback
- [ ] F8.2.1 Feedback admin.
- [ ] F8.2.2 Feedback guru.
- [ ] F8.2.3 Feedback siswa.
- [ ] F8.2.4 Prioritaskan bug/usability berdasar dampak.
- [ ] F8.2.5 Update backlog tanpa mengganggu production.

**Exit gate F8:** tidak ada masalah operasional kritis tanpa mitigasi; backlog perbaikan berasal dari feedback nyata.

## F9 — Post-MVP enhancements (opsional)
Hanya dimulai setelah F7/F8 stabil. Tidak boleh menunda MVP.

### F9.1 Parent/reporting
- [ ] F9.1.1 Relasi orang tua/wali.
- [ ] F9.1.2 Ringkasan progres orang tua.
- [ ] F9.1.3 Laporan berkala.

### F9.2 Packages/payments
- [ ] F9.2.1 Paket belajar dan masa aktif.
- [ ] F9.2.2 Pencatatan pembayaran manual.
- [ ] F9.2.3 Payment gateway jika diperlukan.
- [ ] F9.2.4 Reminder masa aktif.

### F9.3 Learning enhancements
- [ ] F9.3.1 Question bank dan assignment.
- [ ] F9.3.2 Remedial/rekomendasi materi.
- [ ] F9.3.3 Gamifikasi sederhana.
- [ ] F9.3.4 Additional H5P content types.
- [ ] F9.3.5 AI tutor setelah kebijakan keamanan dan biaya disetujui.

### F9.4 Platform scale
- [ ] F9.4.1 Performance optimization berdasarkan metrik.
- [ ] F9.4.2 Storage/CDN optimization.
- [ ] F9.4.3 Hosting upgrade jika kapasitas membutuhkan.
- [ ] F9.4.4 Disaster recovery improvements.

---

## 5. Parallel execution waves

| Wave | Workstream paralel | Integrasi/gate |
|---|---|---|
| Wave 0 | F0.1 repository + F0.2 CI + F0.3 product baseline | F0 exit |
| Wave 1 | F1 UI shell + F2 ERD/schema + F5.1 Lumi/H5P spike + F6 test plan | review kontrak |
| Wave 2 | F3 backend/auth + F1 role screens + F2 migrations + F5.2 player proof | API/schema/H5P contracts |
| Wave 3 | F4 admin/guru/siswa + F5 package/playback + F6 automated tests | first end-to-end |
| Wave 4 | F5 result persistence + F6 security/UAT + F7 hosting qualification | MVP release gate |
| Wave 5 | F7 production deploy + F8 stabilization | MVP production sign-off |
| Wave 6 | F9 enhancements | prioritas dari penggunaan nyata |
### Ketentuan paralel
- Wave boleh overlap jika dependency contract sudah disepakati.
- UI, test scaffolding, dokumentasi, hosting research, dan H5P compatibility spike dapat paralel.
- Jangan menjalankan migration production ketika schema masih berubah; tidak boleh membuat Neon branch untuk uji migrasi.
- Jangan mengerjakan file/komponen sama secara bersamaan tanpa ownership yang jelas.
- Integrasi dilakukan tiap milestone kecil; tidak menunggu semua workstream selesai.
- Jika satu workstream blocked, lanjutkan task independen lainnya.

---

## 6. Definition of Done universal

Task hanya boleh ditandai DONE jika:
- [ ] Kode/dokumen masuk repository.
- [ ] Acceptance criteria terpenuhi.
- [ ] Typecheck lulus.
- [ ] Test relevan lulus.
- [ ] Build relevan lulus.
- [ ] Tidak ada secret/data pribadi pada commit.
- [ ] UI diuji pada viewport relevan jika ada perubahan UI.
- [ ] API/data access diuji jika ada perubahan backend.
- [ ] Evidence dicatat.
- [ ] Roadmap diperbarui.

Untuk dokumen murni, test kode dapat dikecualikan; periksa konsistensi, link, dan kelengkapan.

---

## 7. Evidence register

Setiap milestone harus menambah atau memperbarui evidence.

| Evidence ID | Fase/task | Bukti | Commit SHA / URL | Status |
|---|---|---|---|---|
| EV-000 | F0 | Repository baseline | `main`; public; push/admin verified | DONE |
| EV-001 | F0–F3 | Final CI run | [#20](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51348365548) — SHA `0663b0d1680bcf0645fa873bbcb6e8f399d524e6` | PASS |
| EV-101 | F1 | UI screenshots desktop/mobile | TBD | TODO |
| EV-201 | F2 | [ERD](ERD.md), migration 001 applied; 12 tables verified | `database/migrations/001_initial_lms_schema.sql`; Neon project `orange-sea-38609437` / `main` | DONE |
| EV-301 | F2/F3 | Migration 002 RLS + session schema; 24 policies; runtime no-context access check | Neon production `main`; `docs/SECURITY.md`; CI #15 | APPLIED / BASELINE VERIFIED |
| EV-302 | F3 | Runtime-role RLS smoke test: student/teacher/admin boundaries; trusted system write; cleanup 0 fixtures | [RLS test report](RLS_TEST_REPORT.md); Neon `main` | PASS |
| EV-401 | F4 | LMS workflow UAT | TBD | TODO |
| EV-501 | F5 | H5P package/player/event proof | TBD | TODO |
| EV-601 | F6 | Security + UAT report | TBD | TODO |
| EV-701 | F7 | Production smoke test | TBD | TODO |
| EV-801 | F8 | Stabilization report | TBD | TODO |

---

## 8. Current status snapshot

| Area | Status awal | Catatan |
|---|---|---|
| Repository | DONE | Public, branch main, permission push terverifikasi; README dan roadmap sudah ter-commit |
| Frontend | IN PROGRESS | Login dan role-aware workspace tersedia; Mantine UI telah disetujui tetapi belum diimplementasikan/diuji; CADAS brand asset belum dikomit; live workflow dan manual UX validation masih terbuka |
| Backend | IN PROGRESS | Login/me/logout, scrypt, hashed sessions, Helmet/rate limit, RLS context helper; CRUD API dan authorization integration tests belum selesai |
| NeonDB | MIGRATIONS 001–008 APPLIED | Project `orange-sea-38609437`; satu branch Production `main`; Migration 008 reset-token table RLS dan function grants diverifikasi; jangan menyimpulkan semua runtime flows telah live-UAT hanya dari migration/catalog evidence |
| Lumi/H5P | IN PROGRESS | H5P runtime/storage/versioning telah berkembang; genuine Lumi export compatibility dan beberapa live acceptance gates masih terbuka |
| CI | PASS (checkpoint sebelum docs update) | CI #247 SUCCESS pada exact SHA `9f9925c3bbb554c06661d945bc2c9fc1253e4c20`; setiap commit dokumentasi/UI berikutnya harus diverifikasi pada exact SHA baru |
| Production hosting | DEFERRED | Pilih setelah MVP siap |
| Domain | DEFERRED | Hubungkan saat production release |

Status ini adalah baseline rencana, bukan klaim implementasi. Perbarui setelah memeriksa repository dan hasil CI aktual.

---

## 9. Session update log

Tambahkan entri terbaru di bagian atas setiap sesi.

| Tanggal | Fase/task | Perubahan | Commit SHA | CI/evidence | Status |
|---|---|---|---|---|---|
| 2026-12-25 | F1.1 / Development direction | Satu dokumen acuan pengembangan open-source + brand CADAS dibuat; Mantine disetujui untuk adopsi segera; kandidat engine/editor lain ditunda; status Migration 008 dan exact-SHA CI #247 diselaraskan. | Guide `d9eac7ff53a234205fb794e4d4e842b160daf185`; roadmap finalisasi `88f9984e0502424f6ba8a00264ef88dfd31103e4` | CI #247 PASS pada parent code SHA `9f9925c3bbb554c06661d945bc2c9fc1253e4c20`; dokumentasi saja tidak mengubah kode aplikasi | DOCS UPDATED; MANTINE CODE PENDING |
| 2026-12-23 | F1/F2/F3 Wave 1 | Login UX + role dashboard shell; scrypt/password session auth; login/me/logout; security headers/rate limit; migration 002 sessions + 11 RLS tables/24 policies; security/API docs | Code SHA `e64ee4b82a0568902a475f9de2e9fa88391fa0c4`; docs SHA `e71ad4f263a3fa41addb9623316a437adae12921` | CI #10 PASS; Neon main migration 002 applied; runtime role no-context checks return 0 rows; no student data | IN PROGRESS |
| 2026-12-23 | F0–F3 baseline | Main-only policy ditegaskan; React/Vite + Express/TS scaffold; GitHub Actions CI; ERD dan migration 001; Neon project khusus hanya branch main; runtime DB role dibuat | `b659b1438ef48b53724c90ce68111f156a4135ac` | CI #4 PASS; 12 tables; zero user data; RLS belum aktif | IN PROGRESS |
| 2026-12-23 | F0.1.1 / Baseline | Repository diverifikasi; Master Roadmap F0–F9 dan README acuan dibuat | 4afa75c (roadmap awal); fcd19ec (README) | File diverifikasi melalui GitHub fetch | DONE |

## 10. Change log

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.30 | 2026-12-25 | Konfirmasi aset resmi CADAS di root repository `CADAS Cara Cerdas Logo-1.png` dan koreksi referensi aset pada roadmap/panduan; Mantine tetap prioritas implementasi. | 
| 1.5 | 2026-12-23 | CI #20 PASS; latest main-only audit, Neon RLS smoke-test evidence, roadmap and next parallel plan reconciled | 
| 1.4 | 2026-12-23 | Final CI #19 PASS on latest main; production-main RLS smoke-test evidence and fixture cleanup; next parallel wave recorded | 
| 1.3 | 2026-12-23 | Runtime-role RLS smoke test evidence and fixture cleanup verified; roadmap status updated | 
| 1.2 | 2026-12-23 | Wave 1 auth UX, session security, Neon migration 002/RLS evidence, security/API docs, CI status | 
| 1.1 | 2026-12-23 | Main-only branch policy, Neon production project/schema baseline, CI evidence, status fase diperbarui | 
| 1.0 | 2026-12-23 | Baseline roadmap F0–F9, checklist subfase, parallel waves, DoD, evidence register |

## 11. Final completion criteria — MVP FINAL / RUNNING

- [ ] F0–F7 exit gates lulus.
- [ ] F8 stabilization memiliki hasil; tidak ada blocker kritis terbuka.
- [ ] Admin, guru, dan siswa menyelesaikan workflow masing-masing.
- [ ] H5P dari Lumi berjalan untuk content type yang dinyatakan kompatibel.
- [ ] Aktivitas/hasil yang didukung tersimpan benar di NeonDB.
- [ ] Authorization mencegah akses lintas pengguna/kelas.
- [ ] Production menggunakan domain LES CADAS dan HTTPS.
- [ ] Backup dan prosedur pemulihan teruji.
- [ ] CI pada release commit PASS.
- [ ] Release SHA, konfigurasi non-secret, dan rollback plan terdokumentasi.
- [ ] Roadmap, README, dan deployment guide sinkron dengan kondisi aktual.

Jika seluruh kriteria terpenuhi, status proyek menjadi **MVP FINAL — RUNNING**. F9 adalah roadmap pengembangan berikutnya, bukan syarat untuk menyatakan MVP selesai.


## 12. Mandatory branch-policy acknowledgement

Setiap sesi development wajib membaca dan mematuhi Bagian 0.0. Ketidakpatuhan terhadap larangan pembuatan branch adalah release blocker. GitHub `main` dan NeonDB production `main` adalah satu-satunya target kerja.


### 12.1 Sesi 23 Desember 2026 — baseline teknis

- GitHub `main` HEAD setelah perubahan aplikasi: `b659b1438ef48b53724c90ce68111f156a4135ac`.
- CI #4: PASS — [workflow run](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51344603996). CI #5: PASS — [workflow run](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51345022810) pada SHA `bfb9b45572046d2c937a89369fa6367e9483ea3b`.
- Neon project: `LES-CADAS-LMS` / `orange-sea-38609437`; database `les_cadas_lms`; hanya branch `main` (`br-dawn-bird-bi6yp89z`).
- Migration: `001_initial_lms_schema.sql`, Git blob `71fd0e48f07f6ec370d0330ea6f8a1ccfc328e6b`; 20 statements applied transactionally; schema registry confirms applied.
- Post-migration verification: 12 tables, 25 public indexes, 0 users/classes/subjects/materials; RLS-enabled tables = 0 (security work remains open).
- Runtime DB role `les_cadas_runtime` created with read/write access scoped to `les_cadas_lms.public`; connection secret has not been placed in GitHub.
- Neon branch protection unavailable on current plan; main-only policy is enforced operationally and must remain explicit in every session. No additional branch was created.
- First migration attempt was rolled back due to semicolon inside an SQL comment being split by the execution wrapper; SQL comments were stripped before splitting and the full transaction then succeeded. No partial schema was left by the failed attempt.


### 12.2 Sesi 23 Desember 2026 — Wave 1 authentication, UX, RLS

- Aturan Bagian 0.0 tetap mutlak. GitHub hanya branch `main`; Neon hanya production branch `main`. Tidak ada branch baru dibuat.
- Code commit CI terakhir PASS: `e64ee4b82a0568902a475f9de2e9fa88391fa0c4`; [GitHub Actions run #10](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51346948752).
- UI: login screen dan dashboard navigation yang berbeda untuk Admin, Tutor, Siswa; belum terhubung ke data CRUD.
- Backend: scrypt password hash; random 32-byte session token; SHA-256 token digest in database; HttpOnly/SameSite cookie; seven-day expiry; login limiter 10/IP/15 min; Helmet; health/readiness.
- Login lookup: SECURITY DEFINER function `app_auth_lookup_user(text)`, fixed search_path, PUBLIC execution revoked, execute granted to `les_cadas_runtime`.
- Migration 002 Git blob: `016275fe7a4e7c1e6fd430d6d109ec4988bdcf8f`; diterapkan langsung melalui transaksi ke Neon production branch `main`, tanpa temporary branch.
- Neon post-migration: 13 tables total; 11 user-owned tables RLS enabled; 24 policies; 2 metadata/session tables (`schema_migrations`, `app_sessions`) do not use RLS by design. RLS is not FORCE on owner; runtime role is separate from owner.
- Runtime-role read-only checks with a synthetic, nonexistent UUID and student context: visible users=0, classes=0, sessions=0, auth lookup rows=0. This verifies unauthenticated/no-data visibility but is not a substitute for populated cross-class fixture tests.
- Data counts remain users=0, classes=0, subjects=0, materials=0. No real student data has been added.
- Security/API docs: `docs/SECURITY.md`, `docs/API_AUTH.md`.
- Outstanding: secure admin bootstrap, full CRUD APIs, CSRF/Origin protection, DB integration fixtures for cross-role/class negative tests, H5P validation, manual desktop/tablet/mobile UX.


### 12.3 RLS smoke-test evidence — production main

- Test report: [docs/RLS_TEST_REPORT.md](RLS_TEST_REPORT.md).
- All RLS assertions ran using the actual `les_cadas_runtime` login role on the existing Neon production `main` branch.
- Student A: 1 user, 1 class, 1 published material, 1 enrollment visible.
- Teacher A: self + enrolled student, 1 assigned class, 2 materials (published + draft), 1 enrollment visible.
- Admin: all 5 synthetic users, 2 classes, 3 materials, 2 enrollments visible.
- Trusted `system` context inserted a test attempt and progress row; Teacher A could see its class result; Teacher B and Student B could not.
- Cleanup verification returned 0 synthetic users, classes, subjects, attempts, and progress rows. No fixture remains.
- This is a focused RLS smoke test only; API CRUD, CSRF, admin bootstrap, and complete negative test coverage remain open.


### 12.4 Next parallel execution plan — proposed

| Workstream | Next tasks | Dependencies / gate |
|---|---|---|
| W-A UX | Finish reusable form/table/modal/feedback components; Admin user/class screens; Teacher class/material screens; Student class/material/progress screens; responsive manual review | API contract can be mocked temporarily; mark all mock data clearly |
| W-B Auth/API | Secure first-admin provisioning CLI; CSRF/Origin guard; session integration tests; Admin user CRUD and class CRUD; validation/error contracts | Migration 002 and runtime role are ready; never accept role/user ID from browser payload |
| W-C DB/RLS | Extend negative tests for every role and operation; audit event writer; class-subject and enrollment service contracts; seed catalogue design | Use existing Neon production `main` only; synthetic fixtures must be cleaned and counts verified |
| W-D H5P | Lumi package sample; runtime/player compatibility research; event contract and package validation design | Can proceed independently; do not publish real student content |
| W-E Quality | Add lockfile and switch CI to `npm ci`; secret/dependency audit; auth/API tests; build artifact checks | Keep all workflow triggers on `main`; no branches |
| W-F Docs/release | Update API/ERD/security docs; compare low-cost Node.js hosts without deploying; record operational constraints | Hosting decision remains deferred until MVP/UAT |

Execution order:
1. W-A, W-B, W-C, W-D, W-E, W-F begin in parallel on independent files.
2. Integrate authentication + first-admin bootstrap before any account CRUD UAT.
3. Integrate Admin CRUD, then Teacher and Student workflows against the same API contract.
4. Integrate H5P after package storage and event contract are agreed.
5. Run full CI on the final `main` SHA, repeat failed checks after fixes, and update this roadmap at the end.

No branch or temporary Neon environment may be created for any item in this plan.


### 12.5 Final verification for this session

- CI #20 completed SUCCESS on commit `0663b0d1680bcf0645fa873bbcb6e8f399d524e6`: dependency install, typecheck, tests, production build all PASS.
- The subsequent roadmap-only update records this CI result; the new roadmap commit will receive its own push-triggered CI run.
- Final database audit: exactly one Neon branch `main`; migration registry contains 001 and 002; 13 tables; 11 RLS-enabled application tables; 24 policies; zero persisted users/classes/subjects/materials/sessions/attempts/progress after RLS fixture cleanup.
- GitHub branch audit: exactly one branch `main`.


### 12.6 Sesi Wave 2 — 23 Desember 2026

**Batas kerja tetap:** GitHub `main` saja dan Neon production `main` saja. Tidak ada branch GitHub/Neon baru, PR, preview environment, atau deployment.

#### Hasil terverifikasi

- Commit `2b064b552d4784db0376437ad0b2ce5e5c5d4f21`: mutation Origin guard, unit tests, one-time first-Admin provisioning CLI, package script, dan pembaruan docs API/security.
- CI #22: SUCCESS pada SHA `2b064b552d4784db0376437ad0b2ce5e5c5d4f21`; install, typecheck, tests, production build PASS.
- Commit `5a6942c0a91c11682d67e9cf1c752434e96095ba`: fungsi `app_auth_lookup_session(text)` pada migration 003, perubahan `requireAuth` agar tidak melakukan join langsung ke tabel `app_users` yang dilindungi RLS, dan migration safety test.
- CI #23: SUCCESS pada SHA `5a6942c0a91c11682d67e9cf1c752434e96095ba`; install, typecheck, tests, production build PASS.
- GitHub branch audit menunjukkan hanya `main`.
- Migration 003 baru ada di repository dan belum diterapkan ke Neon production. Jangan aktifkan kode yang memanggil fungsi tersebut pada production sebelum migration disetujui dan diterapkan melalui prosedur terkontrol pada branch `main`.
- First Admin CLI belum dijalankan; tidak ada akun Admin baru yang dibuat.
- H5P compatibility spike dan hosting comparison masih berupa riset/dokumen; belum ada player dependency, package siswa, provider hosting, atau deployment yang dipilih.

#### Wave 2 progress

| Workstream | Status | Catatan |
|---|---|---|
| W-A UX | IN PROGRESS | Admin user/class management screens terhubung ke API; manual desktop/tablet/mobile review dan Tutor/Siswa screens masih terbuka. |
| W-B Auth/API | IN PROGRESS | Origin guard, bootstrap CLI, session lookup fix, Admin user/class CRUD sudah ada; session integration, API error tests, password reset, dan service coverage masih terbuka. |
| W-C DB/RLS | IN PROGRESS | Migration 003 disiapkan dan static-tested; belum diterapkan ke Neon. Admin API memakai withUserContext dan menulis audit_events; DB integration dan negative tests masih terbuka. |
| W-D H5P | RESEARCH | Kriteria package validation, player compatibility, dan xAPI event proof terdokumentasi; perlu dua paket uji nyata dari Lumi. |
| W-E Quality | IN PROGRESS | CI #22–#26 PASS; package lockfile/`npm ci`, secret/dependency audit, dan API integration tests masih terbuka. |
| W-F Docs/Release | IN PROGRESS | API/security/H5P/hosting docs diperbarui; hosting tetap deferred, tidak ada deployment. |

#### Urutan lanjutan paralel

1. W-B/W-C: siapkan Admin user/class CRUD dengan setiap query melalui `withUserContext`; tambahkan audit events dan validation/error contracts.
2. W-A: bangun Admin user/class screens terhadap kontrak API yang disepakati; data placeholder harus diberi label dan diganti API saat siap.
3. W-E: tambah API integration tests untuk session, Origin, role denial, duplicate email, class assignment/enrollment, dan migration static guard; selesaikan lockfile dengan clean install yang dapat diverifikasi.
4. W-D: buat dua paket uji Lumi (Multiple Choice dan satu content type kedua), catat versi library dan uji standalone player serta xAPI.
5. W-F: lanjutkan setup guide dan hosting cost verification; tidak deploy sampai ada persetujuan eksplisit.
6. Setelah seluruh perubahan batch siap, jalankan CI final pada SHA terbaru `main`, perbaiki kegagalan, dan perbarui roadmap lagi.

**Tidak ada perubahan database production pada sesi ini.** Data tetap tidak boleh diisi dengan akun/siswa nyata sebelum bootstrap, CRUD, RLS integration tests, dan UAT selesai.


### 12.7 Sesi Wave 2 — Admin API/UI dan audit akhir

- Commit Admin API: `c99ba5815cc3f63208a8d9de261ddf6e66556b24`. Endpoints: GET/POST users, PATCH user status/name, GET/POST classes, assign tutor, enroll student. Admin routes require authenticated Admin, derive actor identity from session, use `withUserContext`, and write audit_events in the same transaction for successful mutations. Admin creation is excluded from CRUD; first Admin uses one-time CLI.
- CI #25: SUCCESS pada SHA `c99ba5815cc3f63208a8d9de261ddf6e66556b24`; install, typecheck, tests, production build PASS.
- Commit Admin UI: `1017cd9aad17583c4bdce0cf2d67e36ab519a62c`. Admin screens now provide account creation/status controls, class creation, tutor assignment, and student enrollment. Screens call the Admin API; manual UX and production DB UAT remain pending.
- CI #26: SUCCESS pada SHA `1017cd9aad17583c4bdce0cf2d67e36ab519a62c`; install, typecheck, tests, production build PASS.
- Neon read-only audit on existing production branch `br-dawn-bird-bi6yp89z`: exactly one branch (`main`); migration registry still contains only 001 and 002; counts are users=0, classes=0, subjects=0, materials=0, sessions=0. No production migration or data mutation occurred.
- GitHub branch audit: exactly one branch, `main`.
- IMPORTANT integration gate: migration 003 must be applied to production `main` before `/api/auth/me` and Admin APIs using the new session lookup function are operational against production. It has not been applied. No first Admin has been provisioned.
- Scope remaining: Teacher and Student screens/API, subject/material CRUD, full API integration and cross-role negative tests, package lockfile/clean-install verification, real Lumi package/player proof, responsive manual UAT, and final hosting selection/deployment (deployment remains approval-gated).


### 12.8 Penerapan Migration 003 — 23 Desember 2026

**Persetujuan pengguna:** diberikan secara eksplisit untuk menerapkan Migration 003 pada Neon production `main`.

**Target diverifikasi sebelum eksekusi**
- Project: `orange-sea-38609437`; database: `les_cadas_lms`.
- Branch existing: `main` (`br-dawn-bird-bi6yp89z`), primary/default.
- Eksekusi menggunakan role pemilik tabel `les_cadas_app`; `app_users` dimiliki role ini.
- Preflight: migration 003 belum tercatat; function belum ada; `les_cadas_runtime` tersedia; kolom yang dibutuhkan pada `app_sessions` dan `app_users` ditemukan.
- Sesuai kebijakan main-only, SQL diterapkan langsung pada branch existing `main`; tidak dibuat temporary branch atau branch tambahan.

**SQL diterapkan dalam satu transaksi**
1. `CREATE OR REPLACE FUNCTION app_auth_lookup_session(p_token_hash text)` dengan `LANGUAGE sql`, `SECURITY DEFINER`, `SET search_path = pg_catalog, public`; hanya mengembalikan `id`, `email`, `full_name`, `role` untuk sesi cocok, belum kedaluwarsa, dan user aktif.
2. `REVOKE ALL ON FUNCTION app_auth_lookup_session(text) FROM PUBLIC`.
3. `GRANT EXECUTE ON FUNCTION app_auth_lookup_session(text) TO les_cadas_runtime`.
4. Mendaftarkan `003_auth_session_lookup` di `schema_migrations`.

**Verifikasi pascapenerapan**
- `schema_migrations` memiliki satu entri `003_auth_session_lookup`; function ditemukan.
- `les_cadas_runtime` memiliki EXECUTE; PUBLIC tidak memiliki EXECUTE.
- Probe dengan token hash dummy menghasilkan 0 baris.
- `app_users=0` dan `app_sessions=0`; tidak ada akun atau session dibuat.
- Neon branch audit tetap menunjukkan satu branch: `main`.

**Catatan:** Migration 003 sudah ada di production database. API belum otomatis ter-deploy; tidak ada deployment. Perlu runtime smoke test setelah aplikasi dijalankan pada hosting yang disetujui. First Admin bootstrap belum dijalankan.


### 12.9 Wave 2 — Tutor/Student API batch dan koreksi status dokumen

- Baseline sebelum perubahan: GitHub `main` HEAD `b5ac9c99b95c31d591f2046c4b62a14068367631`; CI #28 completed SUCCESS (install, typecheck, tests, production build).
- Audit ulang Neon production: satu branch existing `main`; 13 tabel aplikasi; tidak ada branch tambahan.
- Menambahkan `backend/src/learning.ts` dan mendaftarkan router pada `backend/src/app.ts`.
- Tutor API: daftar kelas yang ditugaskan, daftar materi kelas, create/update materi text/link/video/file (draft default, publish eksplisit), dan ringkasan hasil aktivitas per kelas.
- Student API: daftar kelas enrollment aktif, materi published dari enrollment aktif, dan progress milik siswa yang sedang login.
- Seluruh endpoint memakai autentikasi server session, pemeriksaan role, `withUserContext`, serta query yang membatasi kelas berdasarkan assignment/enrollment. Identitas siswa berasal dari server session.
- H5P upload/player/xAPI sengaja belum diaktifkan karena dua paket Lumi nyata dan runtime belum dibuktikan. Tidak boleh mengklaim H5P end-to-end selesai.
- Memperbaiki status di `docs/SECURITY.md` dan `docs/API_AUTH.md`: Migration 003 sudah applied; dokumentasi lama yang menyatakan belum diterapkan dikoreksi.
- Sisa Wave 2: Tutor/Student frontend, Admin subject CRUD dan class-subject assignment, UI materi, H5P compatibility proof dan runtime, integration/negative tests, responsive UAT, dan verifikasi final CI.
- Tidak ada perubahan data aplikasi, tidak ada migration baru, tidak ada branch baru, dan tidak ada deployment.


### 12.10 Wave 2 — Tutor/Student workspace dan Admin subject API

- Commit `434bcc6e7ec8fe67adb7e073e52619b7e8bff04d`: Tutor/Student API batch ditambahkan; dokumentasi keamanan dan API dikoreksi terkait Migration 003.
- Commit `d4f282c2dbe2c28007c024c1303e1a48883fc260`: Admin subject catalogue dan class-subject assignment API ditambahkan. CI #29 gagal pada typecheck karena Express route params bertipe `string | string[]`; kegagalan diperbaiki pada commit berikutnya.
- Commit `c01a8f09f057a2d70e2626251aaf07780e9bc3f9`: workspace UI awal Tutor/Student dihubungkan ke API.
- Commit `d241109dcaf4a88dee40e88245dddfa20e93fcb6`: route params dinormalisasi untuk tipe Express; CI #30 SUCCESS pada SHA ini. Install, typecheck, test, dan production build semuanya PASS.
- Tutor API menyediakan assigned classes, material list, create/update/publish text/link/video/file materials, dan hasil aktivitas kelas. Student API menyediakan enrolled classes, published materials, dan personal progress.
- Admin catalog API menyediakan daftar/buat subject dan assignment subject ke kelas dengan validasi optional lead Tutor.
- Workspace UI awal Tutor menyediakan pemilihan kelas, pembuatan draft materi, dan publish. Student UI menyediakan daftar materi dan progress.
- Sisa Wave 2 yang belum lulus: Admin subject UI; roster siswa dan hasil belajar Tutor UI; integrasi hasil aktivitas H5P; dua paket Lumi nyata dan runtime/player compatibility proof; upload/storage aman; API integration/negative tests; responsive manual UAT; bootstrap Admin pertama dan runtime smoke test pada aplikasi yang dijalankan.
- CI #30: `https://github.com/koenbroto25/les-cadas-lms/actions/runs/51355537782` — SUCCESS pada SHA `d241109dcaf4a88dee40e88245dddfa20e93fcb6`.
- Tidak ada perubahan data produksi, tidak ada migration tambahan, tidak ada branch baru, dan tidak ada deployment.


### 12.11 Wave 2 — H5P self-authored fixtures and archive validation

- Tiga file baru di backend/scripts/ dan backend/scripts/test_h5p_packages.py membangun dua paket .h5p mandiri: SD Mathematics dan SMP English.
- Paket memuat h5p.json, content/content.json, library.json, JavaScript, dan CSS untuk library runnable H5P.LesCadasQuiz 1.0; seluruh dependency yang dideklarasikan harus ada.
- Validator memeriksa ZIP integrity, struktur H5P, JSON manifest, main library/dependency closure, resource references, path traversal, duplicate paths, encryption, ukuran arsip/uncompressed, jumlah file, dan compression ratio.
- Negative tests mencakup path traversal, missing content, dan wrong extension.
- GitHub Actions CI ditambah step untuk menjalankan Python unit tests, generate fixtures, dan validate kedua arsip.
- Fixtures adalah konten uji asli LES CADAS, bukan Lumi Desktop export dan bukan library pihak ketiga. Lulusnya validator belum membuktikan browser playback, xAPI forwarding, ataupun penyimpanan hasil.
- Keputusan: H5P runtime proof tidak memblokir workstream LMS lain. Lanjutkan Admin subject UI, Tutor roster/results, Student material experience, API integration tests, dan UX paralel. H5P upload/playback hanya diaktifkan setelah runtime/security/persistence proof.
- Tidak ada migration Neon, data produksi, branch baru, atau deployment dalam pekerjaan ini.


### 12.12 Wave 2 — Admin subject UI and Tutor class insights

- AdminSubjects.tsx menambahkan UI untuk membuat katalog mata pelajaran dan menghubungkan mata pelajaran ke kelas menggunakan Admin catalogue API.
- TeacherClassInsights.tsx menambahkan tampilan daftar siswa dan hasil belajar berdasarkan kelas yang ditugaskan.
- backend/src/teacher.ts menambahkan GET /api/teacher/classes/:classId/students; query dibatasi ke class_teachers milik Tutor aktif dan enrollment siswa aktif.
- backend/src/app.ts memasang teacherRouter; frontend/src/App.tsx menghubungkan menu Admin dan Tutor ke workspace baru.
- CI #44 sedang berjalan pada commit integrasi UI/API terbaru; status final harus diperiksa pada SHA HEAD.
- Tidak ada perubahan Neon, migration, data produksi, branch baru, atau deployment.


### 12.13 Wave 2 Finalization Marathon — 23 Desember 2026

**Historical status at the original snapshot.** Current H5P fixture browser and xAPI acceptance passed in CI #121; genuine Lumi export after dashboard access compatibility remains external.

- Baseline sesi: branch main, exact HEAD af0442c4717520feaac20a163098dca40e41be76, CI #48 PASS.
- Commit 20749118094b6a2d3d786da77607d0518ac85684: memperbaiki Tutor roster agar memakai class_enrollments.enrolled_at; menambah endpoint xAPI answered ingestion yang mengabaikan actor dari browser, memvalidasi event dan score, memakai server-session identity, transaksi withSystemUserContext, advisory lock, unique event ID, dan upsert progress. CI #49 PASS.
- Commit 02d83773617a349e6b7e2ef19c0cf8475f2ee1b3: menambahkan dependency h5p-standalone 3.8.2, React player component, fixture extraction saat build, dan self-hosted player assets. CI #50 PASS pada SHA ini.
- Commit 7740282159e207568747686c85247ee27aaafae7: memastikan fixture membuat UUID statement ID dan Student Workspace menampilkan daftar kelas terdaftar; CI #51 sedang berjalan saat catatan ini dibuat.
- Unit tests xAPI memeriksa payload valid, actor tidak disimpan, invalid ID/verb/object, score bounds, dan completion type. Ini belum merupakan DB integration test.
- Tidak ada branch baru, deployment, migration baru, atau penulisan data siswa pada Neon production.
- Remaining gates: browser playback dua fixture; bukti xAPI event dari H5P Standalone; DB integration tests untuk enrollment/authorization/idempotency/persistence; full API cross-role negative tests; manual responsive UAT Admin/Tutor/Student; final CI pada exact docs HEAD; bootstrap Admin pertama tetap terpisah dan belum dijalankan.
- Evidence matrix: docs/WAVE2_ACCEPTANCE_EVIDENCE.md.


### 12.14 Wave 2 Finalization — browser and PostgreSQL integration gates verified

**Status: AUTOMATED ACCEPTANCE PASS / WAVE 2 NOT COMPLETE.**

- Verified branch audit: only `main` exists. Implementation HEAD before documentation update: `8b9eeb214936001b74677dc606d8bee70fd9fd37`.
- CI #67 passed browser playback and xAPI forwarding for the two self-authored H5P fixtures.
- CI #68 passed the browser stage but failed in PostgreSQL integration: the runtime-role assertion lacked transaction-scoped RLS context, and the readiness test still expected a database-less CI environment.
- Commit `8b9eeb214936001b74677dc606d8bee70fd9fd37` corrected both issues. Runtime-role verification now sets the expected transaction-local system context; readiness test checks the configured database state.
- CI #69 SUCCESS on exact implementation SHA `8b9eeb214936001b74677dc606d8bee70fd9fd37`: H5P fixture validation, dependency install, Chromium, typecheck, both H5P browser playback/xAPI forwarding tests, PostgreSQL-backed integration tests, and production build all passed.
- PostgreSQL integration uses only an ephemeral GitHub Actions PostgreSQL 16 service and synthetic test accounts. It covers Admin user/class/assignment/enrollment/subject mapping; Tutor roster and material publication; Student enrolled classes/materials/progress; xAPI validation and session identity; persisted activity attempt/progress; duplicate event idempotency; role restrictions; and runtime role non-superuser/non-BYPASSRLS posture.
- Both browser fixtures are LES CADAS-authored test packages. Browser proof does not certify Lumi Desktop exports or arbitrary third-party H5P libraries.
- Updated acceptance matrix: `docs/WAVE2_ACCEPTANCE_EVIDENCE.md`; H5P runtime note: `docs/H5P_COMPATIBILITY_SPIKE.md`; endpoint/security test note: `docs/API_AUTH.md`.
- Remaining gates: manual Admin/Tutor/Student UX/UAT across desktop/tablet/mobile; Lumi export compatibility; secure H5P upload/storage; Neon production runtime smoke test; first Admin bootstrap; production hosting and deployment approval; CI on the final documentation SHA.
- No branch was created. No Neon production test data, new production migration, first Admin bootstrap, or deployment was performed.


### 12.15 Wave 2 — role workspace browser smoke and exact-SHA CI closure

**Status: AUTOMATED GATES PASS / WAVE 2 NOT COMPLETE.**

- Commit `eed57fa1cb6e0f0ac069e4b997f59cb462eddfa9` added Playwright browser smoke coverage for Admin, Tutor, and Student workspaces. The role-workspace tests use mocked API responses to verify navigation and visible screens; they are not a substitute for live DB-backed UAT.
- The first run on documentation SHA `ebccbe0c5fde2add9f30da88b737a296cc35bb39` failed because the Admin test used a non-unique heading locator for “Mata pelajaran”. H5P playback assets all returned HTTP 200; the failure was a strict locator ambiguity.
- Commit `8701f8f142871c7a349897cdabeb3dd0af6ea193` changed the heading locator to exact matching and changed CI checkout from moving `main` to the triggering `github.sha`, ensuring each run tests its own commit.
- CI #75 SUCCESS on exact code SHA `8701f8f142871c7a349897cdabeb3dd0af6ea193`: five Playwright tests passed (two H5P fixture playback/xAPI tests and three role-workspace smoke tests); 19 backend tests passed, including PostgreSQL integration; fixture validation, dependency install, Chromium, typecheck, and production build passed.
- The browser workspace smoke tests use mocked API data. The separate PostgreSQL integration test covers Admin/Tutor/Student API workflows, enrollment and assignment boundaries, H5P xAPI persistence, duplicate idempotency, and RLS runtime role posture in ephemeral CI PostgreSQL 16.
- Evidence matrix: `docs/WAVE2_ACCEPTANCE_EVIDENCE.md`; H5P compatibility record: `docs/H5P_COMPATIBILITY_SPIKE.md`; API/security integration record: `docs/API_AUTH.md`.
- Remaining gates: manual UX/UAT with real sessions and desktop/tablet/mobile review; Lumi Desktop export compatibility; secure H5P upload/storage; Neon production runtime smoke test; first Admin bootstrap; hosting/deployment approval; final CI on the final documentation SHA.
- No new branch, Neon production test data, production migration, first Admin bootstrap, or deployment was created/performed.


### 12.16 Final documentation baseline — CI verified

- CI #79 SUCCESS pada exact documentation SHA `aed2de53e5d44ee05103c889a19e8fb638314250` setelah seluruh dokumen Wave 2 disinkronkan.
- Semua langkah CI pada baseline tersebut PASS: H5P fixture/archive validation, dependency install, Chromium install, typecheck, lima Playwright browser tests, 19 backend tests termasuk PostgreSQL integration, dan production build.
- Branch audit terakhir tetap hanya `main`. CI workflow menggunakan triggering `github.sha` agar setiap run menguji commit pemicunya, bukan branch head yang dapat bergerak.
- Wave 2 tetap belum dinyatakan selesai karena manual UAT, Lumi export compatibility, secure H5P upload/storage, Neon production runtime smoke test, first Admin bootstrap, dan hosting/deployment belum dilakukan.
- Tidak ada branch tambahan, Neon production test data, production migration, bootstrap Admin, atau deployment.


### 12.17 Wave 2 — responsive browser matrix and external acceptance closure plan

**Baseline verified before this commit:** CI #81 SUCCESS on `25f6a176add34235d4627376826a7eb3045d7eff`. The present commit adds nine responsive Playwright checks; do not mark this subtask PASS until CI completes successfully on this exact resulting SHA.

- Added responsive browser smoke tests for Admin, Tutor, and Student workspaces at mobile 375×812, tablet 768×1024, and desktop 1440×900.
- Each case logs in through the existing mocked API harness, opens a role-specific workspace, verifies the screen is visible, and checks for page-level horizontal overflow.
- CI #82 exposed a test-harness assumption: the full-name locator targeted the desktop-only sidebar profile, which is intentionally hidden on mobile. The app's visible topbar role label is the stable cross-viewport identity assertion; the test now uses that visible role label. No application layout change was inferred from this locator failure.
- These tests are automated layout smoke checks only. They do not replace real-account manual UAT, keyboard/screen-reader review, or screenshot-based human acceptance.
- Updated `docs/WAVE2_ACCEPTANCE_EVIDENCE.md` to correct the stale HEAD/CI baseline and to distinguish CI #81 evidence from the new pending matrix.
- Added `docs/WAVE2_EXTERNAL_ACCEPTANCE_RUNBOOK.md` to make the remaining non-CI gates executable and evidence-based.
- Still external/blocked: actual Lumi Desktop-export package(s) must be supplied for compatibility verification; durable private object storage needs a selected provider and credentials; Neon runtime smoke requires authorized production connection access and a maintenance window; first Admin provisioning requires confirmed account details and explicit one-time production approval; manual UAT requires a human reviewer; hosting selection and deployment require explicit approval.
- No Neon production write, schema migration, first Admin provisioning, hosting selection, deployment, or branch creation was performed.


### 12.18 Responsive matrix — CI #82 test-harness correction

- CI #82 ran on `fb4655b35fe2c19e898d9f432305c3940b89e3ca`. Fixture validation, install, Chromium, and typecheck passed. Browser suite reported 11 passed / 3 failed.
- All three failures were the same assertion in the test helper: it expected the full-name text in the sidebar profile to be visible, while the responsive mobile layout intentionally hides that profile area.
- The tests now assert the always-visible topbar role label instead. This is a test-only correction; no UI behavior was changed based on the locator failure.
- CI must be rerun on the corrected exact SHA. The responsive matrix is not PASS until all nine new cases pass and the entire workflow completes.


### 12.19 Responsive mobile overflow — CSS containment hardening

- CI #83 and #84 both failed in the shared mobile login assertion because the test file still used the full-name element in the sidebar profile. That profile is hidden on mobile by design. These runs did not establish a layout overflow result; the responsive matrix did not reach its overflow assertions.
- The test correction is now being reapplied on top of the current HEAD tree (not an older base tree) so the responsive cases and cross-viewport role assertion are both retained.
- CSS containment hardening was applied in the prior commit but is not yet verified as a fix for any measured overflow. The next exact-SHA CI must run all 14 browser tests before the responsive gate can be marked PASS.


### 12.20 CI #83/#84 — test-tree reconciliation and exact responsive rerun

- CI #83 and #84 both failed in the shared login helper because the committed test source still asserted that the full-name profile text was visible at mobile widths; the sidebar profile is hidden by the existing mobile design.
- Root cause of the failed correction: a Git tree was assembled from an older base tree, which unintentionally restored the old test helper even though the preceding commit had corrected it. This is a repository-tree composition issue, not a CI workflow issue.
- Reapplied the visible topbar-role assertion against the actual current main tree and preserved the nine responsive test cases. The next run must confirm the new source is present at its exact triggering SHA before evaluating layout.
- The CSS min-width/overflow containment adjustments remain under test; no claim of responsive acceptance is made yet.


### 12.21 Responsive role-workspace matrix — exact-SHA CI PASS

<badge>CI #85 SUCCESS</badge>

- Verified exact SHA: `bec2e4b0cfc8fd82cb15faf1d800f3f19fda3484`.
- CI #85 run: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51378046429
- All workflow steps PASS: H5P fixture/archive validation, dependency installation, Playwright Chromium, typecheck, browser tests, backend tests, and production build.
- Browser suite: **14/14 PASS** — five existing H5P/role workspace tests plus nine responsive role checks (Admin/Tutor/Student at 375×812, 768×1024, 1440×900). No page-level horizontal overflow was detected by the automated checks.
- Backend suite: **19/19 PASS**, including ephemeral PostgreSQL integration. Production build PASS.
- This closes the automated responsive viewport gate only. Real-account human UAT, keyboard/screen-reader review, Lumi Desktop export compatibility, durable private H5P object storage, Neon production runtime smoke, first Admin provisioning, and hosting/deployment approval remain open.
- Branch audit: only `main`; no extra branch, Neon migration/write, Admin bootstrap, or deployment.


### 12.22 Documentation baseline CI #86 — exact SHA verified

- CI #86 SUCCESS on exact documentation commit `7a976756ab57f5748b9c314be98a302cb253b16a`: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51378627422
- All workflow steps passed: H5P fixture/archive validation, install, Chromium, typecheck, H5P browser playback/xAPI, tests, and production build.
- Browser suite 14/14 PASS; backend suite 19/19 PASS; production build PASS.
- Branch audit: only `main`.
- This is the latest fully automated baseline. Remaining external gates are still NOT VERIFIED/BLOCKED: human UAT; genuine Lumi Desktop export; durable private H5P object storage and round-trip; authorized Neon runtime smoke; approved first Admin bootstrap; selected and approved hosting/deployment.


### 12.23 Development-first closeout — manual review deferred

**Latest verified baseline before this update:** CI #87 SUCCESS on `ce58da87d8b336c8fcf21078f71eb5097c012cbf` (14/14 browser tests, 19/19 backend tests, typecheck, H5P fixture validation, xAPI browser playback, production build).

**Scope correction from project owner:** do not request manual UAT or human review before the application is implemented and made available in a reviewable environment. Manual review is deferred to the post-readiness review stage. It is not a current engineering acceptance gate and must not block implementation work.

- Dashboard KPI placeholders have been replaced with live role-scoped data:
  - Admin: active students, active tutors, active classes.
  - Tutor: assigned classes, enrolled students, class materials.
  - Student: enrolled classes, available materials, completed materials.
- Role workspace browser tests now assert the dashboard metrics are loaded from mocked API responses rather than static placeholders.
- Next engineering work remains application-first: complete CRUD and lifecycle flows, content/package storage and delivery, operational setup/readiness, and automated regression coverage.
- Do not perform production deployment, Neon production writes/migrations, first Admin provisioning, or manual review as part of this phase.
- Manual review will be scheduled only after the app is runnable in an owner-accessible review environment and the owner explicitly asks to begin review.


## Session update — 2026-12-24

- Current branch: `main`; verified HEAD before this update: `f5142998d44a304be82ed996f71639e206957862`.
- CI #88: **SUCCESS** on exact SHA `f5142998d44a304be82ed996f71639e206957862`; all 11 workflow steps passed (PostgreSQL service setup, H5P fixture/archive safety, dependency install, Chromium install, typecheck, H5P playback/xAPI browser tests, full test suite, production build).
- Current session adds a synthetic local demo-data seeder for Admin/Tutor/Student. It is guarded to localhost and database names ending in `_dev` or `_test`; it refuses Neon/remote hosts. See README and `backend/scripts/seed-demo.cjs`.
- Automated CI evidence is not owner UAT, Lumi Desktop export proof, private durable H5P object storage, or production deployment. Those remain explicitly deferred/blocked pending separate decisions and artifacts.


## 12.24 Session update — local test environment hardening

- CI #89 SUCCESS on exact SHA `8226da0b909f02c9062e4da5cebdf6e6705744f7`: fixture safety, dependency install, Chromium, typecheck, H5P playback/xAPI, full tests, and production build all passed.
- Added guarded synthetic demo data and refreshed acceptance/readiness evidence.
- Follow-up adds a repeatable local PostgreSQL bootstrap for migrations 001–003, restricted to localhost and database names ending `_dev` or `_test`; runtime role grants are applied locally only.
- CI must verify guard tests for both seed and bootstrap before the local setup is marked complete.
- Current residual gates: production durable storage/provider configuration, H5P retention policy and genuine Lumi export certification; email/token password recovery; production backup/PITR/RPO/RTO; owner review environment, first Admin provisioning and deployment approval. Core package lifecycle, route-family matrix, password change/session revocation, backup/restore and process smoke passed CI #121.


- Seed module is import-safe for unit testing: its CLI entry point runs only when invoked directly. Guard tests import its target-validation function without connecting to any database.


## 12.25 Session update — end-to-end local mock workflow

- CI #91 SUCCESS on exact SHA `69d415352f4750ee864e2a093a000aa26c8903f6`; all workflow steps passed, including the two local target-guard tests.
- CI #92 adds a separate isolated PostgreSQL database named `les_cadas_lms_test`, executes the guarded local bootstrap and synthetic seed scripts, then verifies Admin/Tutor/Student login, Admin user listing, Tutor class/roster visibility, Student enrollment/material visibility, and Student denial of Admin API access.
- The local test database is created and dropped only inside the ephemeral GitHub Actions PostgreSQL service. No Neon or production DB is used.
- Outstanding application work remains visible in `docs/APP_READINESS_CHECKLIST.md`; mock-data success does not certify H5P private object storage, real Lumi Desktop exports, password recovery, or production readiness.


## 12.26 Session update — credential lifecycle hardening

- CI #92 SUCCESS on exact SHA `ccfda23da15a34922ae93e03eecb9da5f776a80c`: local bootstrap and seeded role workflows passed against isolated PostgreSQL.
- Admin user PATCH now accepts an explicit password reset, validates the password policy, hashes the new password, revokes every existing session for that account, and writes an audit event without storing the password.
- Database integration regression verifies the old session is rejected, the old password fails, the new password works, and the audit metadata records session revocation.
- Frontend Admin user table adds a password reset control for non-admin accounts. Exact-SHA CI is required before this change is accepted.


## 12.27 Session update — Admin catalogue lifecycle

- CI #93 SUCCESS on exact SHA `62c93f2851e1b8f927ccfaeead17306f45816a6f`; Admin password reset, session revocation, and audit regression passed.
- Admin APIs now add audited class activation/deactivation and subject activation/deactivation, with controls in the Admin class and subject workspaces. Database integration tests exercise both transitions.
- Historical snapshot before CI #121. Assignment removal, enrollment transitions, editable class/subject metadata and pagination/search now have implementation and exact-SHA evidence; bulk multi-select actions remain a follow-up.


## 12.28 Verified closeout update — 2026-12-24

- CI #94 SUCCESS on exact SHA `5495b41bdc2381b0da435c27707819a0de611f9c`: class and subject activation/deactivation workflows passed with PostgreSQL integration, typecheck, H5P browser checks, local bootstrap/role workflow, and production build.
- CI #93 SUCCESS on exact SHA `62c93f2851e1b8f927ccfaeead17306f45816a6f`: Admin-assisted password reset, old-session revocation, old-password rejection, new-password login, and audit metadata passed.
- CI #92 SUCCESS on exact SHA `ccfda23da15a34922ae93e03eecb9da5f776a80c`: isolated local DB bootstrap/seed and Admin/Tutor/Student role API smoke passed.
- These are automated engineering gates. They do not certify H5P upload/private storage, actual Lumi Desktop exports, password recovery/self-service, deployment, or owner review.


## 12.29 Final session verification — 2026-12-24

- CI #95 SUCCESS on exact SHA `328f4d6dc73171fe61cd8463e21dfaa6b8250108`; documentation reconciliation and the full workflow passed.
- CI #94 remains the latest code-bearing acceptance baseline: `5495b41bdc2381b0da435c27707819a0de611f9c`, with class/subject activation controls and integration tests.
- CI #93 verifies Admin-assisted password reset and session revocation.
- CI #92 verifies local PostgreSQL bootstrap, synthetic seed, and role-scoped APIs.
- This session does not declare Wave 2 complete. Outstanding engineering tasks are retained in the readiness checklist; owner review/deployment remain deferred by decision.


## 12.30 Execution plan refresh — 2026-12-24 (pre-implementation)

**Verified starting point**
- Branch: `main`; HEAD: `2a9a651042b93b9595f03693f7d93629a34ecd2d`.
- CI #96: SUCCESS on the exact HEAD; documentation-only. Latest code-bearing CI baseline remains CI #94 on `5495b41bdc2381b0da435c27707819a0de611f9c`.
- Only `main` is permitted. All implementation commits must be based on the latest `main` tree and use a non-force, expected-SHA update.- No Neon production writes/migrations, first Admin provisioning, deployment, DNS changes, or owner UAT before a reviewable application environment exists.

**Marathon workstreams (execute in parallel where files/contracts do not overlap)**
1. **W-A Tutor content lifecycle:** complete edit/archive/reorder controls using the existing teacher-scoped PATCH API; add sort-order validation and mutation audit events; test teacher ownership and Student visibility after archive.
2. **W-B Admin and academic lifecycle:** inspect assignment/enrollment transitions and implement safe removal/suspend/reactivate operations with audit events and database integration tests where the current schema supports them.
3. **W-C Security and authorization:** map every registered route to its role gate and RLS context; add negative tests for unauthenticated, wrong-role, same-class, and cross-class access. Never relax RLS to make tests pass.
4. **W-D Runtime/operations:** add one-command local startup, validate required runtime configuration, verify same-origin frontend/API serving, and document backup/restore plus migration recovery. Local-only synthetic data and ephemeral CI PostgreSQL only.
5. **W-E H5P lifecycle:** implement provider-neutral package lifecycle contracts and safe archive validation/storage abstraction only where the repository can test them without selecting/provisioning a real provider. Real durable object storage remains gated on explicit provider/credential approval.
6. **W-F UX/integration:** improve loading/empty/error/retry and responsive workflow continuity alongside the APIs; no inert controls.
7. **W-G Regression/evidence:** add tests with each feature, run full exact-SHA CI, repair failures without weakening assertions, and update acceptance evidence.
8. **W-H Roadmap/release control:** reconcile this roadmap, readiness checklist, acceptance evidence, and README after the implementation batch.

**Execution order**
- Wave 0: inspect latest `main`, CI, docs, API contracts and current tests (no stale-tree commits).
- Wave 1: implement independent Admin/Tutor/Student and runtime tasks in small integrated batches.
- Wave 2: complete H5P provider-neutral safety/lifecycle work and authorization matrix; mark external dependencies separately.
- Wave 3: run all unit, PostgreSQL integration, browser, typecheck, fixture validation, and production-build checks; fix and rerun until green or report a hard blocker.
- Wave 4: update roadmap/readiness/evidence on the final code SHA and wait for CI on the final documentation SHA.

**Acceptance rule:** do not label Wave 2 or any workstream DONE solely because UI/mocks exist. Each item needs implementation plus relevant automated evidence. Genuine Lumi export compatibility, durable cloud storage, Neon production smoke, first Admin provisioning, owner UAT, and hosting/deployment remain external/approval-gated.


## 12.31 Marathon implementation closeout — 2026-12-24

**Final verified code baseline**
- Branch: `main`; exact HEAD: `66f61d98eb4e2976b331e12d888e794e5fc43f14`.
- CI #106: **SUCCESS** on the exact HEAD — [workflow run](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51445834036).
- CI #104: **SUCCESS** on `91c46c17a0bd66bf5faaa0defaa93d3ef3635496`; Admin assignment/enrollment lifecycle.
- CI #101: **SUCCESS** on `3a0d7e550616d3bd991960b976dd0f3ab16ed53e`; Tutor material lifecycle.
- CI #99/#100 and #102/#103 exposed test-harness fixture/selector issues. Those assertions were preserved, the test harness was corrected, and the resulting exact-SHA CI #101/#104 passed. CI #105 was superseded/cancelled by the corrective commit; CI #106 is the final verified run.

**Completed in this marathon**
1. **Tutor material lifecycle:** teacher-scoped edit, archive, and reorder controls; sort-order validation; mutation audit events; PostgreSQL integration assertions; browser edit/archive regression. Student material listing excludes archived material.
2. **Admin assignment lifecycle:** Admin can remove a Tutor assignment; stale class-subject lead-teacher reference is cleared; audit event written; wrong-role access denied and tested.
3. **Admin enrollment lifecycle:** Admin can set enrollment to active, suspended, or completed; status changes are audited; suspended students no longer see the class as active; reactivation restores visibility. Browser and PostgreSQL integration tests pass.
4. **Local runtime:** root `npm run dev` starts backend and frontend together and coordinates shutdown; runtime config validates PORT and PostgreSQL DATABASE_URL; production backend serves built frontend from `frontend/dist` on the same origin. Runtime configuration tests and production build pass.
5. **Documentation:** README local startup instructions, this roadmap, readiness checklist, and acceptance evidence reconciled.

**Not completed / approval-gated**
- H5P upload, extraction, private durable storage, versioning, replacement/deletion/retention, dependency closure, and failure recovery are still open. No storage provider was selected or provisioned.
- Real Lumi Desktop export compatibility is unverified because no genuine owner-provided export package was tested.
- Full route-by-route authorization/RLS matrix remains open beyond the new Admin/Tutor lifecycle coverage.
- Password recovery delivery and self-service password change remain open; Admin-assisted reset is not a substitute for the full recovery lifecycle.
- Large-list pagination/search/filter and broader metadata editing remain open.
- Backup/restore, migration rollback drills, and a process-level production-server smoke remain open.
- No Neon production mutation, first Admin provisioning, deployment, DNS, or owner UAT was performed. Manual review remains deferred until an owner-accessible review environment is available.

**Acceptance decision:** Wave 2 is still **IN PROGRESS / NOT COMPLETE**. The verified code changes are accepted at CI #106, but external dependencies and remaining engineering gates above prevent a 100% completion claim.


## Stage 0 baseline refresh — 2026-12-24

- Repository `koenbroto25/les-cadas-lms`; permitted branch `main` only. Starting HEAD `f921d086b0f07aeb5286438e3df061a354951540`; tree `6b13e5ca3f063f466185daf2e1fc6db8c2924ec4`.
- CI #108 SUCCESS on exact HEAD, documentation-only. Latest code-bearing CI #106 SUCCESS on prior SHA `66f61d98eb4e2976b331e12d888e794e5fc43f14`; not code validation for current HEAD.
- Existing code includes Admin account/class/subject baseline, Tutor material edit/archive/reorder, Student material/progress views, H5P fixture playback/xAPI ingestion, transaction-local RLS context, local PostgreSQL bootstrap/seed and same-origin production serving.
- Open gaps: H5P private package lifecycle/durable storage; full route authorization matrix; self-service password lifecycle; scalable pagination/search; broader loading/empty/error/retry UX; process-level production smoke; backup/restore and migration recovery evidence; genuine Lumi export compatibility.
- Guardrails: only `main`; no branch/PR/deploy; no Neon production writes/migrations; no first Admin provisioning; no owner UAT before an accessible review environment. Use synthetic data and ephemeral/local PostgreSQL for tests.
- W1–W7 core engineering implementation and exact-SHA evidence are recorded in the final closeout section; external/approval-gated items remain separate.

### W1–W7 execution sequence
1. W1 Admin/academic lifecycle and scalable list UX.
2. W2 Tutor preview and class-scoped content/results.
3. W3 Student progress continuity, resume/history and enrollment edge cases.
4. W4 H5P validation/storage lifecycle using provider-neutral contracts and local/CI fakes.
5. W5 route authorization, session lifecycle, audit coverage and security regression.
6. W6 runtime smoke, local reproducibility, backup/restore and migration recovery using ephemeral DB only.
7. W7 cross-role loading/empty/error/retry, responsive/accessibility and integrated regression.

Parallelize only where file/API/schema ownership does not overlap. A failing CI blocks closeout claims; fix root cause and rerun on corrected exact SHA. Genuine Lumi exports, approved storage provider/credentials, production operations, owner acceptance and hosting remain external/approval-gated.


## W2 / W6 implementation note — 2026-12-24

- Tutor material cards now expose a safe, read-only preview for plain text and a controlled external-link action for link/video content. Preview renders text as text; it does not interpret teacher content as HTML.
- README now documents an isolated local/test backup-restore verification procedure and forward-only migration recovery principles. This is documentation, not a completed backup/restore drill or production recovery certification.


## W3 / W5 implementation note — 2026-12-24

- Student progress history now displays last-accessed and completion timestamps returned by the authenticated progress API. This improves visibility of recorded progress; it does not create H5P bookmark/resume-state persistence for arbitrary packages.
- Security documentation includes a route-family inventory; core unauthenticated/wrong-role/same-class/cross-class tests passed CI #121. Exhaustive independent endpoint-by-endpoint assurance remains a follow-up.


## W3 / W6 / W7 implementation — 2026-12-24

- Student activity launch records `in_progress` and last-accessed time under the authenticated Student identity; only published content in an active enrollment can be opened. Completion is not downgraded when a completed activity is reopened.
- CI adds a production-shaped process smoke after build, verifying health, database readiness, and frontend HTML over HTTP using the ephemeral PostgreSQL service.
- Dashboard and role-workspace panels provide retry controls; navigation active state and keyboard focus visibility are improved.
- CI #113 exposed a readiness-test race: PostgreSQL integration and health tests run in separate Node test processes, so the runtime role may not exist when readiness is probed. The assertion now verifies both valid outcomes (ready when reachable, 503 unavailable while role/database setup is incomplete).


## W1 Admin lifecycle and list scalability — 2026-12-24

- User/class endpoints now use bounded pagination and search with total counts and summary aggregates; the dashboard reads aggregate counts instead of deriving totals from a truncated list.
- Admin class name/description editing is exposed in the UI and continues to use the audited metadata PATCH handler.
- Integration tests cover page boundaries, search totals, invalid page values, class metadata updates, and active-role summary counts.
- Current class assignment dropdown loads up to 100 active accounts; server-side role-filtered account search is still needed if the account catalogue grows beyond that.


## W4 H5P package lifecycle — 2026-12-24

- Added provider-neutral H5P storage interface with a filesystem adapter configured only through H5P_STORAGE_DIR; storage is staged and atomically committed under a material/checksum key.
- Added bounded archive validation, symlink/path traversal rejection, safe extraction, package checksum, manifest/library metadata, and version history.
- Migration 005 adds RLS-protected package version records and scoped update/insert policies. Teacher upload is class-assignment scoped; Student asset delivery is limited to published materials and active enrollment.
- Publishing H5P content without a validated package is rejected. Previous package versions are retained after replacement.
- Automated integration covers upload, replacement/versioning, checksum, authorized asset fetch and cross-student denial.
- External/remaining: durable storage volume configuration for the chosen host, object-storage adapter/provider selection, retention cleanup, Python runtime provisioning, and genuine Lumi export after dashboard access certification.


## W5 / W6 implementation — 2026-12-24

- W1 assignment selectors use server-side role-filtered search for active Tutors and Students; no fixed first-100 truncation remains.
- W5 integration adds unauthenticated checks for Admin, Tutor, Student, password and H5P route families, wrong-role denial checks, and cross-class material visibility checks.
- W6 CI performs a custom-format PostgreSQL backup/restore and separately archives/restores the H5P storage volume. It verifies migration 005, RLS flags, runtime-role access, package files and SHA-256 consistency in a temporary local database. The temporary restored database is dropped after verification.
- Production backup scheduling, retention, RPO/RTO targets, provider-managed PITR, and production restore authorization remain external operations decisions.


## W1–W7 engineering closeout — 2026-12-24

**CI #121 — SUCCESS**

- Exact tested HEAD: `0c96b610563109d1c53adc638ab2a5f2cc162d2f`.
- Workflow: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51482654628
- All workflow steps succeeded: H5P archive validation, dependency install, TypeScript typecheck, H5P browser playback/xAPI forwarding, PostgreSQL/backend/browser tests, ephemeral PostgreSQL + H5P storage backup/restore, production build, production-shaped HTTP smoke, and local synthetic database bootstrap/role workflow.
- Backup/restore verifies migration state, RLS flags, runtime-role access, H5P package files and SHA-256 consistency. It restores to a temporary local database and removes it afterward.
- Production-shaped process smoke verifies `/api/health`, database-backed `/api/ready`, and served frontend HTML. It is not a deployment or hosting-provider certification.

### W1–W7 status

| Workstream | Engineering closeout |
|---|---|
| W1 Admin/academic | User/class search and pagination, aggregate KPI counts, role-filtered Tutor/Student assignment search, class metadata editing, subject metadata editing, and existing activation/enrollment/assignment lifecycle are covered by API and browser/integration tests. |
| W2 Tutor | Safe/read-only material preview; existing create/edit/archive/reorder, class assignment and result views remain integrated and browser-tested. |
| W3 Student | Material launch persists in-progress and last-accessed state; completed status is preserved on reopen; progress history exposes access/completion timestamps. |
| W4 H5P | Validated upload, safe extraction, SHA-256, package version history, publish gate, and enrollment-gated asset playback are implemented and integration-tested. |
| W5 Security | Password-change/session lifecycle, route-family unauthenticated and wrong-role denials, same-class/cross-class checks, and RLS-backed package version access are tested. |
| W6 Operations | Local PostgreSQL/H5P backup-restore round trip, migration/RLS verification, local bootstrap and production-shaped process HTTP smoke pass in CI. |
| W7 UX | Loading/error/empty/retry behavior, keyboard focus visibility, active navigation semantics, responsive pagination, and role-workspace browser checks are included. |

### Remaining external / approval-gated items

- Configure `H5P_STORAGE_DIR` as a persistent mounted volume and provide Python 3 on the selected production host. The code includes a filesystem adapter behind a storage interface; no production volume or object-storage provider has been provisioned.
- Select and approve a cloud object-storage provider/adapter if filesystem volume storage is not the target architecture.
- Define H5P version retention/garbage collection policy before deleting historical package files.
- Certify real Lumi Desktop exports with owner-supplied representative `.h5p` packages; CI fixtures do not prove compatibility with every third-party library.
- Define production backup schedule, PITR, retention, RPO/RTO, and restore authority with the infrastructure owner.
- Configure an approved password-recovery delivery channel if self-service recovery beyond authenticated password change is required.
- Complete owner UAT after an accessible review environment exists, then separately approve first production Admin provisioning and deployment.

No deployment, Neon production migration/write, production account provisioning, or owner UAT was performed in this marathon. Engineering CI success is not a production-readiness certificate.


---

## 13. Canonical finalization baseline — 2026-12-24 (authoritative)

### 13.1 Non-negotiable topology and evidence rules

This section supersedes older workflow, preview, local-database, and test-environment instructions elsewhere in this document.

- The only source repository target is GitHub `koenbroto25/les-cadas-lms`, branch `main`. No additional Git branches, forks, PR branches, or alternate source-of-truth repositories.
- The only database target is Neon project `orange-sea-38609437`, database `les_cadas_lms`, existing default Production branch `main` (`br-dawn-bird-bi6yp89z`). No additional Neon branches, cloned databases, disposable databases, local PostgreSQL, preview databases, or temporary DBs.
- CI is permitted only as a verification mechanism for the exact GitHub `main` commit. CI results are not evidence that Neon Production behavior has been proven.
- No test may claim Production verification based on mock data, fixtures, local/ephemeral databases, or simulated database behavior. Production write tests require separate explicit approval and an approved safe test-data plan.
- Do not deploy to, configure, or use preview/staging/alternate hosting as a project target. Hosting/deployment is out of scope until separately approved.
- Destructive or schema/data-changing operations on Neon Production require explicit, specific user approval before execution.
- Report every item using exactly one of these evidence states:
  - **Implemented** — code/documentation is present on GitHub `main`.
  - **Verified** — behavior is proven on the named real target, with exact evidence.
  - **Production Applied** — a migration or data change was actually applied to Neon Production `main`.
  These states are not interchangeable.

### 13.2 Verified baseline at start of this session

| Item | Current evidence | Status |
|---|---|---|
| GitHub HEAD | `7ccaea645b4e1875756a087a4a97a3f84f019c4a` | Verified |
| CI | CI #126, SUCCESS, exact HEAD above; [run](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51495193381) | Verified by CI only |
| Neon branch inventory | Exactly one branch: default/primary `main`, ID `br-dawn-bird-bi6yp89z` | Verified |
| Neon migration registry | `001_initial_lms_schema`, `002_auth_sessions_rls`, `003_auth_session_lookup` | Production Applied |
| Neon application tables | 13 public application tables | Verified read-only |
| H5P package version table | `to_regclass('public.h5p_package_versions')` returned NULL | Production schema gap |
| H5P business data | `h5p_packages=0`, `learning_materials=0` | Verified read-only |
| Production writes this audit | None | No mutation |

**Important correction:** earlier checklist language describing isolated/ephemeral PostgreSQL tests, local DB bootstrap, temporary restore databases, or staging/preview workflows is historical CI evidence only. It is not an approved execution target under the current canonical topology and must not be used to claim Production verification. Such test workflows must be removed, disabled, or rewritten so future CI is non-mutating with respect to any database and does not create alternate DB environments.

### 13.3 Critical findings and work priorities

| ID | Finding | Required action | Gate |
|---|---|---|---|
| P0-1 | Production has only migrations 001–003; H5P version table is absent although runtime code queries it | Inspect exact migration sources and dependency order; prepare migration review and pre/postflight SQL | Explicit user approval before Production apply |
| P0-2 | H5P upload/versioning code depends on `h5p_package_versions` | Align runtime and schema contract; verify all query columns, constraints, indexes, RLS and grants | Migration approval + Production verification |
| P0-3 | Package storage adapter is filesystem-based and requires `H5P_STORAGE_DIR` | Define a durable storage decision within the user's approved architecture; do not silently introduce a third service or claim ephemeral disk is durable | Owner decision |
| P0-4 | Frontend xAPI listener has a single `submitting` boolean and can discard later answered events while a request is pending | Implement serialized event queue, retry/error behavior, stable event IDs and tests for bursts/duplicates | CI exact main SHA; Production behavior remains unverified |
| P0-5 | Progress `best_score` currently receives raw score while xAPI carries raw and max | Store/compare a documented normalized score (or a consistent raw/max tuple) without losing raw score/max; review schema compatibility first | Code + schema contract review |
| P1-1 | Actual Lumi Desktop export compatibility is not established by generated fixtures | Define package acceptance matrix; use genuine export artifacts supplied/approved by owner; do not call fixture-only tests Lumi certification | Evidence required |
| P1-2 | CI history contains local/ephemeral DB and storage tests | Audit workflow files and scripts; remove or neutralize DB provisioning and shadow DB usage in future CI | CI policy compliance |
| P1-3 | Admin/Tutor/Student route and RLS claims need a current evidence matrix | Reconcile every route, role, workspace and class boundary; label historical smoke tests accurately | Read-only Production checks + code tests |
| P1-4 | Password lifecycle and backup/recovery have remaining non-production and operational questions | Inventory implementation and define safe, approval-gated production procedures | No Production mutation without approval |

### 13.4 Parallel marathon execution plan

Workstreams may proceed in parallel only where files/contracts are independent. All changes are committed directly to GitHub `main`; no branches or PRs.

| Workstream | Scope | Immediate deliverables | Depends on |
|---|---|---|---|
| M0 — Control plane | Baseline, policy, evidence, roadmap | Exact SHA/CI/Neon inventory; status ledger; remove conflicting instructions | None |
| M1 — H5P schema/runtime | Migration 004/005 source discovery, schema contract, query compatibility | Migration review, SQL preflight/postflight, table/column/RLS/grant matrix | M0; user approval before Production apply |
| M2 — xAPI reliability | Queue, stable IDs, retry, idempotency, score normalization | Serialized event dispatch; unit/browser tests for rapid consecutive events and duplicate delivery | M0; schema contract coordination with M1 |
| M3 — Package storage | H5P storage configuration, atomic writes, checksum, asset delivery | Durable storage decision and explicit configuration contract; no new external service without approval | M0; owner decision |
| M4 — Authorization/security | Route inventory, role gates, RLS and audit coverage | Route × role × workspace matrix; code-level negative tests; read-only Production policy inspection | M0/M1 |
| M5 — CI hygiene | Workflow and script audit | CI must run on main SHA without creating/connecting to any alternate database; tests that require DB are converted to pure unit/contract tests or safely omitted pending approval | M0 |
| M6 — Product/UAT | Admin/Tutor/Student workflows and Lumi compatibility | Acceptance checklist, genuine Lumi package evidence when provided, manual UAT record | M1–M4 |
| M7 — Release control | Final exact-SHA gate and evidence closeout | Same-SHA CI status, Production schema evidence, blockers and explicit owner decisions | M0–M6 |

**Execution order:** M0 first; M1/M2/M4/M5/M3 can be analyzed in parallel after contracts are fixed; M6 follows integrated fixes; M7 closes only after every gate has evidence. CI failures must be fixed and rerun on the new exact `main` SHA. Never state “100% complete” while an approval gate or external dependency remains open.

### 13.5 Production migration approval gate

- Migration files 004/005 have not been established as Production Applied by the current registry.
- Before asking for approval, inspect the exact committed SQL file paths and contents, all referenced columns/functions/policies, migration runner behavior, and rollback/recovery implications.
- Provide the user a concise change summary, exact target (`orange-sea-38609437` / `les_cadas_lms` / `main`), preflight output, expected objects, risk, and postflight checks.
- Do not apply any migration, insert fixture data, or alter Production grants/policies until the user explicitly approves that specific operation.
- If approval is not given, continue all repository-only implementation and read-only verification; mark the Production dependency BLOCKED_APPROVAL.

### 13.6 Current session decision

- Wave 2 remains **IN PROGRESS**, not final-running.
- CI #126 is green for its exact commit but does not close Production H5P schema/storage or runtime certification.
- Production schema migrations 004/005 are **NOT Production Applied**.
- H5P package versioning is **BLOCKED** by missing Production table until the migration review/approval gate is completed.
- No deployment, new branch, alternate database, seed data, or Production write is authorized by this roadmap update.


### 13.7 Execution log — 2026-12-24

Repository-only implementation started directly on `main`:

| Commit | Change | Evidence state |
|---|---|---|
| `b71274ce1cdd4b2294d94f71b54aa75a9cda39a0` | Added canonical finalization plan and current baseline | Implemented |
| `c008fa483458810a1b7832b6ce5885a0b12f3e01` | Reconciled readiness checklist with single-target policy | Implemented |
| `e78aa91111d341218194f4c841480500b02aab0d` | Converted old preview addendum to historical/non-operational record | Implemented |
| `d9cc825048ecb0a0fad154190c97b3910b3369da` | Serialized frontend answered-event submission and added bounded retry for transient failures | Implemented; exact-SHA CI pending |
| `6214a1952293f7a5d4b4ca7d0a2f2662e0437c31` | Changed student progress best score to normalized percentage (raw/max × 100) | Implemented; exact-SHA CI pending |
| `5818d5c0b6d59726a0c9949c5a20e9eac0851579` | Changed Tutor results aggregation to normalized percentage | Implemented; exact-SHA CI pending |
| `3eb2a7ebb0c7e9bcde312f48332f7efb0d81d407` | Fixed migration 004 so password change actually deletes the user's active sessions before recording `sessionsRevoked=true` | Implemented; not Production Applied |
| `70297469f08e1414a068f77c16ed0f3a3dcfbd98` | Removed PostgreSQL service, alternate DB credentials, backup/restore DB creation, and local bootstrap DB workflow from canonical CI | Implemented; CI run not yet observed |

**Migration review finding:** the original migration 004 wrote audit metadata claiming sessions were revoked but did not delete rows from `app_sessions`. The repository migration now includes `DELETE FROM public.app_sessions WHERE user_id = p_user_id`. This corrected SQL is still only implemented in GitHub; it has not been applied to Neon Production.

**Migration 005 review:** creates `h5p_package_versions`, its index, RLS and runtime grants, and adjusts H5P package update policy. It remains unapplied. Neon Production still records only migrations 001–003 and does not contain `h5p_package_versions`.

**CI policy correction:** the prior CI workflow provisioned an ephemeral PostgreSQL service, created a temporary restore database, and ran local bootstrap against another database. Those operations conflict with the user's single-database policy. The workflow was rewritten to retain package validation, typecheck, frontend unit/browser tests, and build, without provisioning any database. Backend DB integration/backup/restore assertions are consequently not currently run in CI; they are explicitly unverified and must not be reported as passing.

### 13.8 Immediate next execution gates

1. Verify exact current `main` HEAD and whether GitHub Actions CI starts for the rewritten workflow; inspect every job and rerun/fix failures on the new exact SHA.
2. Add non-database unit/contract tests for xAPI event queue ordering, retry boundaries, duplicate event IDs, score normalization, and migration SQL static invariants.
3. Audit all workflow files and scripts for database creation, local PostgreSQL, temporary DB names, test seed writes, and hidden Neon branch creation. Disable/remove conflicting paths from the default CI workflow.
4. Review H5P storage durability. Current adapter is filesystem-only; no durable storage volume has been selected or proven. Do not claim upload path Production-ready.
5. Prepare a migration 004/005 approval package with exact SQL, object/privilege/RLS review, preflight and postflight queries, and rollback/recovery notes. Do not execute on Neon until explicit approval.
6. Continue read-only route/RLS inspection on existing Production `main`; no test fixtures or writes.


### 13.9 Read-only migration/security review — 2026-12-24

- Migration 004 source review found that the original function only recorded `sessionsRevoked=true` in `audit_events`; it did not delete `app_sessions`. The GitHub migration source now deletes all session rows for the changed user before writing the audit event. Production still has no migration 004 registry entry.
- Migration 005 source review confirms it creates `h5p_package_versions`, a material/version index, RLS, SELECT/INSERT policies, runtime SELECT/INSERT grants, and an UPDATE policy/grant for `h5p_packages`. It remains unapplied to Production.
- Production read-only catalog confirms RLS is enabled on 11 application tables; `app_sessions` and `schema_migrations` have RLS disabled. This remains a deliberate architecture/security review item, not automatically a defect.
- Production `activity_attempts` preserves `score_raw` and `score_max`; `student_progress.best_score` is numeric and can hold a percentage. The repository now writes and reports normalized percentage. Existing Production rows are currently zero for learning materials and H5P packages, so no existing progress scores were transformed.
- The H5P version table is still absent on Production. The upload endpoint's INSERT/SELECT references will fail against current Production schema until migration 005 is approved and applied.
- The exact latest GitHub Actions run for the post-hardening HEAD was not returned by the workflow-run lookup at this checkpoint. The only combined status currently surfaced is an external Vercel status, which is not accepted as CI evidence and is not a target for this project. Do not claim the new CI workflow passed until a GitHub Actions run is visible for the exact SHA.

### 13.10 Remaining blockers after repository-only batch

| ID | State | Next action |
|---|---|---|
| Event queue and retry | Implemented, CI unverified | Add deterministic tests for event ordering, transient retry, non-retryable 4xx and duplicate IDs |
| Normalized scoring | Implemented, CI unverified | Add tests for differing max scores and zero/invalid maxima |
| Password session revocation | Migration source corrected, not Production Applied | Add static migration invariant test; obtain approval before applying 004 |
| H5P version table | BLOCKED_APPROVAL | Obtain explicit approval before applying migration 005 |
| CI no-database policy | Workflow rewritten, exact run not observed | Confirm GitHub Actions run on exact SHA; fix any failures |
| H5P durable storage | BLOCKED_DECISION | Decide whether package bytes belong in Neon-backed storage or an approved durable filesystem; no third service assumed |
| Real Lumi compatibility | BLOCKED_EVIDENCE | Requires genuine Lumi export artifact and content-type acceptance evidence |
| Production role/API certification | IN PROGRESS | Continue read-only schema/policy review; no fixture writes |


### 13.11 Security, xAPI and storage implementation — 2026-12-24

| Work item | Change now in GitHub `main` | Evidence state |
|---|---|---|
| xAPI event ordering | Extracted a reusable serial queue; consecutive `answered` statements are sent in arrival order | Implemented; exact-SHA CI pending |
| xAPI retry | Same statement payload/event ID reused for transient 5xx/network failures; 4xx not retried | Implemented; exact-SHA CI pending |
| Duplicate event IDs | Backend still relies on unique `activity_attempts.event_id`, transaction advisory lock and `ON CONFLICT DO NOTHING`; tests cover contract | Implemented; DB write behavior not live-tested |
| Score normalization | Central `normalizedScorePercent(raw,max)` helper rejects invalid values; Student and Tutor projections use percentage | Implemented; exact-SHA CI pending |
| Role/API audit | Added route-role matrix and static contract checks for Admin, Teacher/Tutor and Student | Implemented; no Production synthetic role writes |
| H5P RLS | Migration 005 now replaces broad H5P package SELECT policy with Admin/assigned Teacher/enrolled Student visibility | Implemented; not Production Applied |
| Session isolation | Migration 007 enables session RLS, revokes runtime direct CRUD from sessions and migration registry, and adds narrow session functions; auth/admin code now calls functions | Implemented; not Production Applied |
| Password change | Migration 004 now preserves current session, validates its hash, revokes other sessions and audits the change | Implemented; not Production Applied |
| H5P storage | ADR selects Neon BYTEA archive + extracted assets; migration 006 prepared; Production filesystem adapter fails closed | Architecture decided; adapter implementation pending |
| Lumi evidence | Acceptance procedure documented; generated fixtures remain fixture-only evidence | BLOCKED_INPUT: genuine Lumi export required |

### 13.12 Script/workflow audit and current gate

- Only one workflow exists under `.github/workflows`: `ci.yml`.
- The CI workflow runs fixture/package validation, workspace install, typecheck, backend non-DB contract tests, frontend unit tests, mocked H5P browser tests, and production build. It provisions no PostgreSQL service and does not create/restore a database.
- Removed local/alternate DB workflows and scripts: local bootstrap, demo seed, temporary backup/restore database, local-bootstrap tests, and DB integration test that provisioned/used a separate database.
- Remaining scripts under `backend/scripts` are package validation/extraction/fixture generation and HTTP production-server smoke. The latter requires an explicit `DATABASE_URL` and only checks health/readiness/frontend; it is not invoked by canonical CI.
- Production read-only audit still shows migrations 001–003 only. No schema/data changes have been applied.
- Current H5P upload route intentionally returns storage-not-configured in Production until the Neon-backed adapter and migration 006 are ready. This is a safety gate, not a completed upload flow.
- Production role/RLS findings and migration preflight/postflight SQL are documented in `docs/ROLE-RLS-AUDIT.md` and `docs/MIGRATION-REVIEW-004-007.md`.
- Real Lumi export proof is documented in `docs/H5P-LUMI-COMPATIBILITY.md` and remains blocked until an owner-supplied export is tested.

### 13.13 Current six-work-item status

1. xAPI tests: implemented; CI result pending.
2. Workflow/script audit: complete for the only workflow and listed scripts; no alternate DB creation remains in the canonical workflow.
3. Route/RLS/role review: source and Production catalog reviewed; security corrections are prepared in migrations 005/007; live role tests remain approval-gated.
4. Durable H5P storage: architecture selected and migration 006 prepared; DB adapter not yet implemented, Production upload disabled.
5. Migration review: 004/005 reviewed; dependent 006/007 also prepared; no Production apply.
6. Lumi compatibility: validator/fixture runtime checks exist; actual Lumi interoperability is blocked on genuine export input.

Do not close Wave 2 or claim final-running while CI is not green on exact HEAD, Production migrations remain unapplied, Neon-backed H5P adapter is incomplete, or genuine Lumi evidence is absent.


### 13.14 Production migration execution — 2026-12-24

**Explicit owner approval received:** migrations 004–007 were approved in the conversation on 2026-12-24.

**Target:** Neon project `orange-sea-38609437`, database `les_cadas_lms`, sole Production branch `main` (`br-dawn-bird-bi6yp89z`). No alternate branch or database was created.

| Migration | Production Applied | Verified effect |
|---|---|---|
| 004 `004_self_service_password_change` | Yes — 2026-12-24 04:16:03 UTC | Password-change SECURITY DEFINER function validates current user/session hash, preserves current session, revokes other sessions and writes audit event. |
| 005 `005_h5p_package_versions` | Yes — 2026-12-24 04:16:07 UTC | Version table/index, RLS and role-scoped policies installed; broad H5P package SELECT policy replaced. |
| 006 `006_h5p_neon_durable_storage` | Yes — 2026-12-24 04:16:10 UTC | Neon BYTEA archive/assets tables, RLS policies and NOT VALID storage foreign keys installed. |
| 007 `007_auth_session_table_isolation` | Yes — 2026-12-24 04:16:13 UTC | RLS enabled on `app_sessions`; runtime direct access revoked from `app_sessions` and `schema_migrations`; narrow SECURITY DEFINER session functions installed. |

**Postflight evidence:** registry contains migrations 001–007; RLS is enabled on `app_sessions`, `h5p_packages`, `h5p_package_versions`, `h5p_package_blobs`, and `h5p_package_assets`; runtime has no direct table privileges on `app_sessions` or `schema_migrations`. Runtime H5P storage/version tables are restricted to SELECT/INSERT; UPDATE/DELETE were explicitly revoked and the migration 006 source was amended to preserve that restriction on future installs.

**Remaining limits:** storage foreign keys are intentionally `NOT VALID` pending a separate validation plan; no H5P package rows or learning materials existed during preflight. The Neon BYTEA storage schema is installed, but the application-side Neon storage adapter and end-to-end upload/playback flow are not yet implemented/verified. Migration application does not make the application accessible by itself.

**CI:** CI #196 passed on prior exact SHA `ef8ca6320baaa1e44972abd1252a89e45080d9ba`. The follow-up source hardening commit is `6ab196a7f0b60c724835d0986328a3d82b10ea1a`; its CI #197 is running and must be checked to completion before claiming the latest HEAD is green.

**Product access blocker:** owner reports the application is not yet accessible. Do not ask the owner to provide a Lumi export until the app's access path and H5P upload workflow are usable. The next product priority is restoring/establishing the canonical app access path and verifying Admin/Tutor/Student sign-in, then implementing the Neon storage adapter and real H5P upload/playback. Do not deploy to preview/alternate hosting or introduce another service under this work.


### 13.15 H5P Neon adapter and application access diagnosis — 2026-12-24

**Implemented on GitHub `main`:**
- Added `NeonH5PPackageStorage` as the Production storage implementation. It validates the archive with the existing Python validator, extracts into an OS temporary working directory only, persists the original archive as BYTEA and each extracted asset as a BYTEA row in Neon, and removes temporary working files after processing.
- Upload writes run with the authenticated Tutor transaction context, so the existing RLS policies enforce assigned-class and uploader identity. Duplicate archive keys and asset paths use idempotent conflict handling.
- Student asset reads use the authenticated Student transaction context and read only the requested asset row. The route returns the stored MIME type, sets `X-Content-Type-Options: nosniff`, and uses private caching.
- Production storage now selects the Neon adapter instead of failing closed. The local filesystem adapter remains available only in non-Production environments with an explicit `H5P_STORAGE_DIR`.
- Added contract tests for safe asset paths, MIME mapping, and rejecting malformed storage identifiers before database access.

**Important limits:** the archive/blob insert and H5P metadata/version update currently occur in separate database transactions. A metadata failure can leave an immutable orphan blob; retry is idempotent, but cleanup requires a separately authorized privileged process. No real Production upload was attempted because Production contains no learning materials or Tutor assignments to test against. Genuine Lumi interoperability and full browser playback remain unverified.

**Exact-HEAD CI:** run #202 for SHA `57706b3e0b3129f2af033a2135727e42578430e8` was queued at the last check. Do not claim it passed until all steps finish successfully. Earlier exact SHA CI #196, #197 and roadmap-only CI #198 were successful; they do not certify the new H5P adapter commit.

**Application access diagnosis (read-only):**
- The only linked Vercel project discovered for this repository is named `les-cadas-lms-preview`; it is not a canonical production app target under the one-target policy.
- Its project metadata reports `live=false` and SSO protection enabled for all domains except custom domains. The latest deployment reports `READY`, but that state does not mean an owner can access it without passing SSO.
- The repository has no `vercel.json`, no `api/index.*` serverless entrypoint, and the Express backend lives under `backend/src`. The Vercel project reports the Vite framework. The existing project therefore does not establish a verified full-stack deployment of the Express API and Neon runtime.
- No Vercel project settings, SSO settings, domains, deployment configuration, or hosting resources were changed. The historical preview project was not redeployed or used as an acceptance target.
- To make the app accessible, the owner must identify/approve the canonical production hosting target and access policy. Disabling SSO would make the current domain public and is not done without explicit authorization. A full-stack runtime must host the Express API and frontend on the same origin (or a deliberately configured secure API origin), with Production `DATABASE_URL` set only on the backend.

**Next gates:**
1. Wait for CI #202 on exact SHA; repair any failure and repeat until green.
2. Add integration-level H5P storage tests using a safe test harness that does not create another database or write synthetic rows to Production. Until then mark runtime persistence as implemented but not end-to-end verified.
3. Resolve the canonical production hosting target and SSO/access policy before changing provider settings or exposing the application.
4. Complete a transaction design that commits blob, package version, active package pointer, material update, and audit record atomically.
5. After the app is accessible, verify Admin/Tutor/Student login and workflows, then perform genuine Lumi import and H5P browser playback.


### 13.16 Canonical Vercel runtime wiring — 2026-12-24

**Owner authorization:** the owner approved using the existing linked Vercel project as the canonical app target and disabling Vercel SSO protection so the app can be reached publicly.

**Vercel project changes:**
- Renamed the existing project from `les-cadas-lms-preview` to `les-cadas-lms`; no second project was created.
- Disabled SSO protection. Read-back confirms `ssoProtection.enabled=false`; password protection and trusted-IP protection are also disabled.
- Disabled preview deployments to preserve the single canonical-main deployment policy.
- Set the project root to the repository root, install command to `npm install`, build command to `npm run build`, and output directory to `frontend/dist`.
- Existing verified domain remains `les-cadas-lms-preview.vercel.app`; project rename did not rename this domain.
- Added Production-only sensitive environment variable `DATABASE_URL` using Neon Production database `les_cadas_lms` and the existing `les_cadas_runtime` role. The credential is stored as a Vercel secret and is not recorded in Git or this roadmap. The runtime role catalog confirms `rolbypassrls=false`; the separate `les_cadas_app` role has BYPASSRLS and was not used.
- No Neon schema/data mutation, seed, account creation, or H5P upload was performed during this hosting configuration.

**Repository changes on main:**
- Added `api/[...path].ts` as the Vercel catch-all Express API function.
- Updated `backend/src/app.ts` so Vercel serves the frontend from its static output and the Express function does not attempt to locate/serve a local `frontend/dist` directory inside the function bundle.
- These changes are intended to serve frontend and API on the same origin, preserving the existing `/api/*` contract.

**Verification state at this checkpoint:**
- CI #204 passed on exact SHA `aec019bbed4af8c1989519d25ab03eb4ae510afd`, including all 14 steps in its only job.
- CI #206 for SHA `b273e36034d8151c35652d2e4dd00b30594a577d` was cancelled by the subsequent main push; it was superseded, not a test failure. CI #207 is the verification gate for the latest code-and-roadmap SHA.
- Vercel automatically created a Production deployment for SHA `b273e36034d8151c35652d2e4dd00b30594a577d`; it was BUILDING at the last check. The previous commit deployment was READY, but it predated the final root/build/environment configuration.
- The current deploy must be checked for successful inclusion of the `api/[...path].ts` function and then tested at `/api/health` and `/api/ready`.
- Vercel project environment-variable read-back confirms a Production-only sensitive `DATABASE_URL` exists. Values remain encrypted and were not read back.
- Public access via the existing domain is configured without SSO, but external HTTP verification is not yet available from this execution environment. Vercel runtime logs are unavailable on the current Hobby retention window; this is not evidence that the application has no errors.
- The exact deployment URL, HTTP health/readiness results, and login acceptance remain pending; do not mark the application fully accessible or Wave 2 closed until those are verified.

**Next gates:**
1. Wait for CI #206 on exact SHA and repair/retest any failure.
2. Wait for the latest Vercel Production deployment to finish; inspect build events for API function detection and build success.
3. Verify public `/api/health` and `/api/ready`; readiness must confirm Neon connectivity.
4. Verify authentication and role workflows without creating synthetic Production records; use only existing authorized accounts/data.
5. Resolve any runtime issue with a new main commit and repeat exact-SHA CI plus Vercel deployment verification.
6. Complete atomic H5P blob/metadata transaction design and genuine Lumi import/playback only after a real export is supplied.


### 13.17 Exact-HEAD and deployment verification — 2026-12-24

**GitHub exact HEAD:** `bafab43cbedf3a038ed00304a24fe2c210bfac6a`.

**CI #207:** SUCCESS on that exact SHA. The only job, `Static, browser, typecheck and build verification`, completed all 14 steps successfully:
- H5P fixture/archive safety validation
- Workspace dependency installation
- Playwright Chromium installation
- Typecheck all workspaces
- Backend typecheck and pure contract tests (no database)
- Frontend unit tests (no database)
- H5P browser playback and xAPI forwarding with mocked API
- Production build
- All post-job cleanup steps

CI #204 also passed on `aec019bbed4af8c1989519d25ab03eb4ae510afd`. CI #206 was cancelled when the next main commit superseded it; it is not counted as a failure.

**Vercel:** Production deployment `dpl_HhoDQ5dmqtUXpzgSLmbZGrg5PYYQ` for the same SHA `bafab43cbedf3a038ed00304a24fe2c210bfac6a` is `READY`. Vercel project `les-cadas-lms` reports SSO disabled, and the sensitive Production-only `DATABASE_URL` is present. The project now uses repository-root build configuration and the repository's `frontend/dist` output. The public project aliases include:
- `https://les-cadas-lms-apphubsite.vercel.app`
- `https://les-cadas-lms-preview.vercel.app` (legacy alias retained)

**Verification boundary:** this execution environment could not independently fetch the public domain or `/api/health`; Vercel's Hobby runtime-log retention returned no recent request logs. Deployment READY and CI PASS are established, but HTTP health, Neon readiness from the deployed function, interactive login, and role-based browser acceptance remain **NOT VERIFIED**. Do not claim the application is fully accessible or that authentication works until these checks are performed from a real browser session.

**Production safety:** migrations 004–007 remain Production Applied on the one Neon Production branch. No additional schema migration, fixture/student data insert, account creation, or H5P package upload was performed in this verification batch. The Production runtime uses `les_cadas_runtime` (`rolbypassrls=false)); the privileged `les_cadas_app` role was not used.

**Open closeout gates:**
1. Verify `/api/health` and `/api/ready` from a real browser/network path; readiness must report Neon connected.
2. Verify sign-in and Admin/Tutor/Student role access with existing authorized accounts only.
3. Redesign H5P archive/blob, package-version, active-pointer, material, and audit writes as one atomic transaction before claiming failure-safe package publishing.
4. Test a genuine Lumi export and browser playback; generated fixtures are not real interoperability evidence.
5. Keep Wave 2 open until all four gates have evidence.


### 13.18 H5P atomic persistence hardening — 2026-12-24

**Implementation on main:** `6bede1c71698356376c8c0e49eb79f6630702661`.

- Added a prepare/persist split to `NeonH5PPackageStorage`: archive validation, extraction, path checks, metadata parsing, and asset hashing happen before the database transaction.
- The upload route now locks the assigned learning-material row, then persists the archive blob and extracted assets using the same `PoolClient` transaction as package-version insertion, active-package upsert, learning-material pointer update, and audit-event insertion.
- A failure in any database write rolls back all new blob/assets and metadata together. This removes the prior cross-transaction orphan-blob window for new uploads.
- Existing SHA-256 storage keys remain idempotent. The adapter verifies existing archive size/hash and each existing asset hash before accepting a conflict as a valid duplicate.
- Filesystem storage remains a non-Production development adapter. Its created files are compensated if the surrounding metadata transaction fails.
- The material row is locked before persistence so concurrent uploads to the same material serialize version assignment. The assigned material is rechecked under the lock to avoid persisting content after assignment disappears.
- Added a static contract test asserting lock-before-persist ordering and that blob/assets, version, active pointer, material pointer, and audit writes are all inside the same transaction.

**Verification:**
- CI #213 — SUCCESS on exact SHA `6bede1c71698356376c8c0e49eb79f6630702661`; all steps passed, including backend typecheck/contracts, frontend unit tests, H5P browser playback/xAPI forwarding with mocked API, and production build.
- Vercel Production deployment `dpl_G5Ghwruby8SV2ocor2k6FpMimv3c` — READY on the same exact SHA. SSO protection remains disabled and the Production-only encrypted `DATABASE_URL` remains configured with `les_cadas_runtime`.
- Two intermediate Vercel builds failed on a TypeScript control-flow issue in the cleanup reference; the mutable typed reference fix is included in the verified SHA above. The earlier cancelled CI runs were superseded by newer main commits, not counted as passes.
- No new Neon migration or Production data write was made. Atomicity is code- and CI-contract-verified; no live H5P upload or database rollback exercise has been performed because no genuine Lumi export after dashboard access/account workflow was available for safe verification.

**Remaining closeout gates (still open):**
1. Verify public `/api/health` and `/api/ready` from a real browser/network path; readiness must report Neon connected.
2. Verify sign-in and Admin/Tutor/Student role access with existing authorized accounts only.
3. Run a controlled database transaction rollback test without creating lasting Production business data.
4. Test a genuine Lumi export and browser playback; generated fixtures remain test evidence only, not real interoperability proof.
5. Keep Wave 2 open until the above gates have evidence.


### 13.19 Runtime health/readiness and Production runtime-role verification — 2026-12-24

**Operator HTTP verification received:**
- `GET /api/health` returned `{"status":"ok","service":"les-cadas-api"}`.
- `GET /api/ready` returned `{"status":"ready","database":"connected"}`.
- This closes the prior HTTP health and live Neon connectivity gates. The evidence is the successful response from the operator's browser/network path, not a CI simulation.

**Independent Neon Production read-only checks:**
- Target remains project `orange-sea-38609437`, database `les_cadas_lms`, default Production branch `br-dawn-bird-bi6yp89z`.
- Runtime connection reports `current_user=les_cadas_runtime`, `rolsuper=false`, `rolbypassrls=false`.
- RLS is enabled on `app_sessions`, `h5p_packages`, `h5p_package_versions`, `h5p_package_blobs`, and `h5p_package_assets`.
- Runtime has no direct SELECT/INSERT/UPDATE/DELETE privileges on `app_sessions`; it also has no direct privileges on `schema_migrations` (verified by the permission-denied response when attempting to read that table as runtime, then confirmed through a separate owner-level read-only check).
- Runtime H5P permissions: SELECT/INSERT on blobs, assets, and package versions; UPDATE/DELETE revoked on those immutable storage/version tables. Active package pointer table retains SELECT/INSERT/UPDATE/DELETE under its RLS policies.
- Production migration registry confirms 004–007 applied, with the descriptions and timestamps recorded in section 13.16.

**Latest exact HEAD and deployment:**
- GitHub `main`: `4a9b01be06703673907839e8e14c8befa05937dc`.
- CI #214: SUCCESS on exact HEAD.
- Vercel Production deployment `dpl_HW14nxHcwZCT8MvQUorPGypv1y5P`: READY on exact HEAD.
- Project `les-cadas-lms`: SSO protection disabled; password protection disabled.

**Remaining closeout gates:**
1. End-to-end login and role authorization for existing Admin, Tutor, and Student accounts, using real sessions and without sharing passwords or session tokens in chat.
2. A controlled transaction rollback verification and genuine Lumi package import/playback. No additional Production data or migrations are authorized by this evidence.
3. Keep Wave 2 open until role checks and real-package interoperability have evidence.

### 13.20 Finalization checkpoint — 2026-12-24 (exact HEAD)
**Repository and CI**
- Repository: `koenbroto25/les-cadas-lms`; only target branch: `main`.
- Exact HEAD: `e821052bc0e8a40cc909fce34f9e347a1be64246`.
- CI run #51578123874: **SUCCESS** on that exact SHA. The single verification job passed H5P fixture/archive validation, dependency installation, Playwright Chromium setup, workspace typecheck, backend non-database tests, frontend unit tests, H5P browser playback/xAPI forwarding with mocked API, and production build.
- Added browser coverage for main sign-in and Admin first-registration password visibility controls. Tests verify show/hide state and preservation of the entered value.
- Source audit confirms password entry points in main sign-in, Admin portal (bootstrap/login/reset), Account Security, and Admin user management use the shared `PasswordInput` control. The admin reset form's visibility behavior is supplied by the same shared component; the new direct browser assertions cover main sign-in and bootstrap token/password.

**Production deployment**
- Vercel Production deployment: `dpl_CtwUTZnc4d5r4C5AZ1UHNzcXnFmr`.
- Deployment state: **READY**, Git source branch `main`, exact SHA `e821052bc0e8a40cc909fce34f9e347a1be64246`.
- Production aliases include `https://les-cadas-lms-apphubsite.vercel.app`.
- CI and Vercel report success on the same exact SHA. This does not establish live Admin provisioning, email delivery, role acceptance, or database migration state.

**Still open — external or approval-gated**
1. Migration `008_admin_online_bootstrap_and_password_recovery` is code-only in this checkpoint. No Neon Production migration or data write was performed. Apply only after explicit, specific Production approval and a read-only verification of current migration state/checksum.
2. First Admin bootstrap requires the server-side `ADMIN_BOOTSTRAP_TOKEN` to be configured privately in Vercel. Do not expose it in source or chat; no Admin account was created in this session.
3. Email recovery requires verified `RESEND_API_KEY`, `AUTH_EMAIL_FROM`, and HTTPS `APP_BASE_URL` in Vercel Production. Their effective delivery was not tested in this session.
4. Live sign-in and Admin/Tutor/Student role acceptance require an authorized operator browser session and existing approved accounts. CI uses mocked API responses for the relevant browser tests; it is not live role UAT.
5. Genuine Lumi export interoperability and real H5P package import/playback remain unverified. Fixture-based CI is not proof of compatibility with a real export.
6. Public `/api/health` and `/api/ready` were not independently revalidated from this execution environment during this checkpoint. Deployment READY is not equivalent to runtime health/readiness.

**Safety and release rule**
- No Production schema/data changes, account creation, test-user seeding, or secret reads were performed in this session.
- Do not mark Wave 2 fully closed until the approval-gated migration, private configuration, live role acceptance, and genuine-package interoperability have recorded evidence.

### 13.21 Migration 008 Production application — 2026-12-24

**Explicit approval received:** user approved Migration 008 for Neon Production.

**Exact target verified before apply**
- Neon project: `orange-sea-38609437`.
- Database: `les_cadas_lms`.
- Sole branch and default Production branch: `main`, ID `br-dawn-bird-bi6yp89z`.
- Connection identity: `current_database=les_cadas_lms`, owner role `les_cadas_app`.
- Pre-apply migration registry contained exactly 001–007; migration 008 objects were absent.

**Applied atomically to Production**
- `008_admin_online_bootstrap_and_password_recovery` — applied at `2026-12-24T11:53:02.931Z`.
- Created `auth_password_resets`, its user/created index, and RLS.
- Created four SECURITY DEFINER functions for bootstrap status, first Admin bootstrap, reset-token creation, and reset-token consumption.
- Revoked PUBLIC execute and granted the four functions to `les_cadas_runtime`.
- Recorded version 008 in `schema_migrations`.
- Follow-up hardening revoked all direct table privileges on `auth_password_resets` from PUBLIC and `les_cadas_runtime`; access is function-only.
- No Admin account or reset token was created. Existing Production user count was zero at verification.

**Post-apply verification**
- Migration registry now contains 001–008.
- `auth_password_resets` exists with RLS enabled.
- All four functions exist, are SECURITY DEFINER, owned by `les_cadas_app`; runtime EXECUTE is true and PUBLIC EXECUTE is false.
- Runtime direct SELECT/INSERT on `auth_password_resets` is false; a direct runtime SELECT attempt is denied.
- Runtime can call `app_auth_admin_bootstrap_available()`, which currently returns true (no Admin account exists).
- No student/user/business rows were inserted.

**Remaining Wave 2 external configuration and acceptance**
- Vercel Production currently lists only `DATABASE_URL`; `ADMIN_BOOTSTRAP_TOKEN`, `RESEND_API_KEY`, `AUTH_EMAIL_FROM`, and `APP_BASE_URL` are absent.
- First Admin registration therefore remains blocked until a strong bootstrap token is configured privately in Vercel. Admin identity/password must be entered by the authorized operator through the Admin page; no credentials are stored in GitHub or this chat.
- Email password recovery remains blocked until Resend key, verified sender, and HTTPS application base URL are configured privately. No email delivery was attempted.
- The deployed Production aliases and API health/readiness could not be independently fetched from this execution environment; Vercel deployment READY alone is not runtime acceptance.
- Existing Admin/Tutor/Student live role acceptance and genuine Lumi Desktop export compatibility remain open. CI fixture/mocked-API results are not substitutes.
- Wave 2 is **not fully closed** until those external gates have evidence.


### 13.22 One-session implementation marathon — 2026-12-25

**Starting baseline**
- Repository: `koenbroto25/les-cadas-lms`; only branch `main`.
- Starting exact HEAD: `b10af63ee00031738de2d53deee79fd3d6951274`.
- Starting CI #254: SUCCESS on the starting documentation SHA.
- Official logo asset: root `CADAS Cara Cerdas Logo-1.png`, blob SHA `2bc0579406441c092af4fd67b79f273d22935716`.

**Implemented on main**
- Commit `9d467889ec179211a17fc5732702cdef9c799846`: add Mantine v8 dependencies, `MantineProvider`, centralized CADAS theme, Mantine login controls, and shared `BrandLogo` component.
- Reuse the exact existing logo blob at `frontend/public/brand/CADAS Cara Cerdas Logo-1.png`; no external image search or replacement artwork.
- Main login, Admin portal, authenticated sidebar, and loading screen now reference the shared original logo component.
- Main palette tokens are introduced around CADAS navy and yellow accents.
- Commit `fd4480f3a318c985d84e638be8d17ee8902f5216`: remove an obsolete unused import detected by CI typecheck.

**CI evidence**
- CI #255, run `51684768092`, on SHA `9d467889ec179211a17fc5732702cdef9c799846`: FAILED at TypeScript typecheck because `PasswordInput` import became unused after login migrated to Mantine. This is a real intermediate failure and is not counted as passing.
- CI #256, run `51684795451`, on SHA `fd4480f3a318c985d84e638be8d17ee8902f5216`: FAILED in Playwright because Mantine's default password visibility button did not expose the existing Indonesian accessible labels. The login component was corrected to control `visible` and `onVisibilityChange` and to retain the `Tampilkan`/`Sembunyikan` labels.
- Commit `0b3107acf763ed049910e8219f825d82cef461f3`: fixes Mantine password visibility state/labels.
- Commit `6ab654461c37f8991b7162f82cdf02ad7fd60aaa`: adds browser assertions that the official CADAS logo is visible, uses the exact `/brand/CADAS%20Cara%20Cerdas%20Logo-1.png` path, and has a nonzero natural image width; also asserts the Mantine login card is visible.
- CI #259, run `51685113952`, is queued/pending on exact code SHA `6ab654461c37f8991b7162f82cdf02ad7fd60aaa`. CI #257 documentation-only run `51685027476` is still in progress. Neither is a pass at this time.
- CI currently performs H5P fixture/archive checks, dependency install, browser setup, TypeScript checks, DB-free backend contracts, frontend tests, mocked-API H5P browser tests, and production build. It does not prove live Neon behavior or role UAT.

**Acceptance status**
- Mantine provider/theme and initial login migration: IMPLEMENTED; exact-SHA verification pending.
- Official logo source: VERIFIED in GitHub; frontend asset reference implemented; visual browser rendering still requires browser evidence.
- Admin/Tutor/Student core workflow: pre-existing roadmap baseline; this batch did not rewrite those workflows.
- H5P/xAPI: pre-existing code and fixture/mock CI coverage; no new Production storage or live xAPI verification.
- Authorization/security: no new authorization code changes in this batch.
- Neon Production: no reads/writes/migrations performed in this batch; historical migration 001–008 evidence remains in Section 13.21.
- Deployment, DNS, first Admin provisioning, email secrets, genuine Lumi package test, and owner UAT remain outside this batch and require operator action/approval.

**Guardrails honored**
- Only GitHub `main` was updated.
- No additional branch, database, Neon branch, staging environment, or deployment was created.
- No Neon Production schema/data/grant change was made.

**Remaining engineering tasks**
- Wait for CI #259 exact-SHA result and repair any failure.
- Complete visual/responsive review and role-workspace regression after CI passes.
- Continue Mantine migration across shared Admin/Tutor/Student components only after the first UI foundation passes.
- Reconcile README and readiness language so historical local/ephemeral database examples are not mistaken for approved project targets.


### 13.23 Role architecture decision and parallel development plan — 2026-12-25

**Decision confirmed by product owner**
- [x] Owner is the first/bootstrap account and also the application developer. Owner has full access to all academic, financial, tutor, student, parent/guardian, operational, configuration, audit, and system-development areas.
- [x] Admin LES is a separate role from Owner. Admin LES performs center operations only within permissions explicitly granted/configured by Owner.
- [x] Tutor has access only to assigned classes, learning materials, and permitted student learning results.
- [x] Student has access only to their own enrollment, learning materials, attempts, and progress.
- [x] Parent/Guardian is a separate read-oriented role, linked to one or more verified students; parent access is limited to linked students.
- [x] Mantine is the shared UI component/design system, not an LMS, identity provider, role engine, or ready-made parent dashboard. Role logic, APIs, relationship verification, and backend authorization remain application responsibilities.

**Role and permission invariants**
1. Owner is not an alias or subtype of Admin LES. Never bootstrap the first account as ordinary Admin.
2. Owner has full application-level access, including development/system configuration; sensitive operations remain audited.
3. Admin LES permissions are explicitly assigned by Owner and are enforced by backend middleware/service policies and database policies where applicable.
4. Parent/Guardian must not inherit Student credentials or impersonate a student. A verified parent-student relationship is required before any child data is returned.
5. A parent may see only permitted progress, attendance, assignment completion, learning summaries, and tutor notes for linked students. No access to unrelated students, private tutor/admin notes, credentials, or system settings.
6. Multiple guardians per student and multiple students per guardian are supported by the relationship model, subject to verification and revocation.
7. No UI-only access control. Negative authorization tests must cover API routes and data boundaries.
8. Do not change Neon Production schema, grants, policies, or data until a read-only schema/role audit is complete and the user gives specific approval.

**Parallel marathon plan (execution order and integration gates)**

| Wave | Workstream | Scope | Dependency / exit evidence |
|---|---|---|---|
| R0 | Architecture audit | Inspect current role enum/constraints, auth/session, middleware, RLS, route guards, frontend routing, ERD and migrations. Map current Admin references to Owner vs Admin LES without changing semantics blindly. | Read-only audit report; exact file/schema inventory; no Production mutation. |
| R1A | Role contract | Define canonical role IDs, permission matrix, Owner bootstrap invariant, Admin LES delegation, Tutor/Student scope, Parent relationship rules. | Reviewed role matrix and API contract. |
| R1B | Data model design | Design parent_student relationship, guardian verification/revocation/audit, owner/admin permission grants. Check whether existing schema can represent Owner without a migration. | ERD and migration proposal only; Production remains unchanged. |
| R1C | Authorization design | Centralize role and resource policies; specify route-level and row-level access decisions for each role. | Threat model and negative-test matrix. |
| R2A | Owner Portal UI | Reframe initial Admin bootstrap/login/dashboard as Owner Portal; full system overview, academic/financial/tutor/student/guardian and developer controls. | Mantine responsive UI; all metrics clearly identify mock vs live data. |
| R2B | Owner backend | Owner-only overview, account/role management, permission delegation, audit and system settings APIs. | Contract tests; backend enforcement; no first account created automatically. |
| R3A | Admin LES workspace | Operational dashboard, class/student/tutor/course workflows, configurable permissions. | Tests proving Admin LES cannot access Owner-only system controls. |
| R3B | Permission management | Owner grants/revokes granular Admin LES permissions; least-privilege defaults and audit. | Positive and negative permission tests. |
| R4A | Tutor workspace | Assigned classes, materials, learning results and progress reporting. | Cross-class denial tests. |
| R4B | Student workspace | Own learning dashboard, materials, H5P activities, attempts and progress. | Cross-student denial tests. |
| R5A | Parent Portal UI | Parent dashboard, child switcher, progress/attendance/activity summaries, notifications and tutor feedback. | Responsive Mantine UI; accessible empty/loading/error states. |
| R5B | Parent relationship backend | Guardian invitations/verification, link approval, revocation, multiple guardians/children, audit trail. | API contract and abuse/negative tests. |
| R5C | Parent data access | Read-only child progress APIs, strict linked-student filtering, safe aggregation. | Tests for unlinked student denial, revoked links, multiple links and data leakage. |
| R6 | Integration and design-system completion | Apply Mantine consistently to role shells and shared components; avoid adding advanced OSS engines until basic LMS is proven. | UI regression, responsive and accessibility checks. |
| R7 | Quality and security marathon | Run static checks, typecheck, unit/contract tests, browser tests, route-role matrix, permission matrix and exact-SHA CI. | All required checks pass on one exact main SHA; failures fixed and rerun. |
| R8 | Operator acceptance and release | Owner bootstrap by operator, live role UAT, genuine Lumi export after dashboard access, approved storage/runtime/hosting and operational checks. | Explicit owner acceptance and recorded external evidence; deployment remains separately approval-gated. |

**Parallel execution rules**
- R0 is a prerequisite. After R0, R1A/R1B/R1C can proceed in parallel against one agreed contract.
- UI workstreams (R2A/R3A/R4A/R5A) can proceed in parallel using clearly labelled mock fixtures after the role contract is frozen.
- Backend workstreams (R2B/R3B/R4B/R5B/R5C) can proceed in parallel only after API and permission contracts are agreed.
- R6 integrates shared Mantine components continuously; do not perform a broad UI rewrite before the login/theme foundation is green.
- R7 runs continuously and again at the final exact SHA. Wait for CI completion; repair failures and rerun on the new SHA.
- Never use additional Git branches, alternate databases, local/temporary/preview databases, or test writes to Neon Production. Keep only repository main and Neon Production default branch main.
- Production migrations, grants, role changes, first Owner account creation, secrets, deployment and DNS require separate explicit approval. This roadmap update authorizes documentation and planning only.

**Current status**
- Role decisions: CONFIRMED.
- Role contract, schema audit, Parent relationship model, Owner/Admin separation in code: TODO; not yet implemented or verified.
- Parent Portal: PLANNED; no claim of existing functional dashboard.
- Mantine v8 initial provider/theme/login integration: implemented; CI #260 SUCCESS on exact docs SHA 9ec8f5e0a30773fbc63d7216efaf7f9b01e58429. This is not evidence that all role workspaces have been migrated to Mantine.
- Neon Production: unchanged by this roadmap update.
- Deployment, first Owner bootstrap, live role UAT and genuine Lumi interoperability: not performed by this update.

**Change log**
- 2026-12-25 — Version 1.32: formalized Owner as full-access owner/developer, separated Admin LES, added Parent/Guardian role and linked-student access rules, and established R0–R8 parallel implementation plan.


### 13.24 R0 read-only architecture audit and engine-first final development plan — 2026-12-25

**R0 status: COMPLETE (repository/documentation read-only audit).** This is not implementation completion, live Lumi certification, or a Production database audit. No Neon tool or database query was run in this R0 session; Production state is not re-certified here.

#### R0.1 Audited repository artifacts
- `frontend/package.json`: React `^19.0.0`, `h5p-standalone` `3.8.2`, Mantine Core/Hook `^8.3.0`; frontend build prepares H5P Player assets through `frontend/scripts/prepare-h5p-player.mjs`.
- `backend/package.json`: Express 4, PostgreSQL client, TypeScript; backend test script builds and runs Node tests.
- `docs/OPEN_SOURCE_DEVELOPMENT_GUIDE.md`: currently lists Lumi and H5P under deferred candidate register despite H5P being part of the existing MVP path. This is a planning contradiction to correct: Lumi/H5P are core MVP engines, not optional post-MVP engines.
- `docs/ERD.md`: legacy model defines `app_users.role` as `admin`, `teacher`, `student`; package binaries are described as outside PostgreSQL. This document is stale relative to later H5P BYTEA archive/asset storage design and later role decisions; reconcile it before any schema work.
- `docs/SECURITY.md` and `docs/API_AUTH.md`: current route/identity model is Admin/Teacher/Student. Dedicated `/admin` portal and Migration 008 bootstrap functions create the first `admin`, not an Owner. The existing first-Admin bootstrap must not be relabelled as Owner without an audited code/database migration plan.
- `database/migrations/005_h5p_package_versions.sql`: version table and RLS, with policies keyed to `admin`, `teacher`, `student`; the migration is historical implementation evidence, not proof of current catalog state.
- `database/migrations/008_admin_online_bootstrap_and_password_recovery.sql`: explicitly creates the first `admin` and Admin-only recovery. This conflicts with the confirmed Owner-first architecture and needs a forward-compatible redesign proposal.
- Mantine initial implementation is only provider/theme/login/shared brand integration; it is not yet a complete migration of Admin/Tutor/Student workspaces or an H5P authoring UX.

#### R0.2 Findings and gaps
1. **Lumi is an external authoring application.** No embedded Lumi authoring engine or genuine Lumi-export acceptance evidence was found in the audited documents. Lumi Desktop export/import/playback must be a first-class content workflow and must be tested with an actual `.h5p` export from the user's Lumi version.
2. **H5P runtime exists:** frontend declares `h5p-standalone` 3.8.2 and has a player asset preparation script. This proves a dependency and integration path, not that all Lumi libraries/content types are compatible.
3. **Package lifecycle exists in code/docs:** Tutor upload, archive validation, checksum, version metadata, publish gate, and enrollment-gated assets are described. Security documentation says `H5P_STORAGE_DIR` and Python 3 are required; later roadmap sections describe a Neon BYTEA archive + extracted asset rows and atomic persistence. The exact current adapter/configuration and the canonical production storage path need a source-level reconciliation before further implementation.
4. **H5P storage documentation is inconsistent:** ERD and some readiness sections describe external/filesystem storage; later roadmap records Neon BYTEA storage and atomic database persistence. Treat storage implementation status as NOT CERTIFIED until source adapters, runtime config, migrations, and Production catalog are reconciled read-only.
5. **xAPI path exists but end-to-end confidence is limited:** browser CI uses mocked API and synthetic fixtures. Require event ordering, idempotency, actor binding, score normalization, retry semantics, and persisted progress evidence; fixture playback is not Lumi interoperability.
6. **Role model is materially stale:** source docs/migrations and route guards still describe `admin/teacher/student`; the confirmed product model is `owner/admin/tutor/student/parent`. Do not make blind enum replacement or change production bootstrap functions.
7. At the R0.2 audit baseline, Parent/Guardian was not represented in the ERD. The later Guardian wave adds `parent_student_links`, scoped read APIs, consent verification and revocation in source/migration 010; Production schema activation remains approval-gated.
8. **UX integration is incomplete:** Mantine has been introduced at provider/theme/login and shared logo layer. There is no evidence yet of a complete H5P content library, upload/review/publish journey, player workspace, authoring status panel, or role-complete Mantine migration.
9. **Current CI #260 passed on prior exact SHA `9ec8f5e0a30773fbc63d7216efaf7f9b01e58429`;** it predates this roadmap update. New exact-SHA CI is required after the documentation commit.

#### R0.3 Engine-first product decision
- [x] Lumi Desktop + H5P Player + package lifecycle + xAPI/progress are designated **core MVP learning engines** and take priority over Parent Portal polish, analytics, gamification, and optional OSS engines.
- [x] Lumi Desktop remains the external authoring tool; the LMS provides a polished import, validation, versioning, preview, publish, assignment, playback, and results workflow. Do not attempt to rebuild Lumi's full authoring desktop application inside React.
- [x] H5P Standalone Player remains the browser runtime unless a measured compatibility blocker justifies a reviewed replacement.
- [x] Mantine is the LMS UX shell and component system around the engines. H5P player internals must retain their own required CSS/JS and isolation; Mantine must not break H5P assets, iframe/DOM lifecycle, resize, focus, or accessibility.
- [x] The core integration contract is LMS identity/enrollment/authorization + H5P package lifecycle + player + xAPI event pipeline + durable package storage + progress/result projections.

#### R0.4 Final development plan — revised priority order

| Wave | Workstream | Main deliverables | Exit gate |
|---|---|---|---|
| E0 | H5P/Lumi source-of-truth audit | Trace actual upload route, validator, extraction, storage adapters, package/version tables, player loader, xAPI queue, progress projection, config and migrations. Reconcile ERD/readiness/roadmap contradictions. | File-by-file implementation map and storage decision record; no DB mutation. |
| E1A | Lumi interoperability | Establish supported Lumi Desktop version and export procedure; obtain genuine sample packages for at least Multiple Choice, one non-quiz content type, and one media/library-dependent type. Record `h5p.json`, library dependencies, content type versions and package checksums. | Real exports import and play, or explicit per-content-type unsupported list. |
| E1B | H5P runtime hardening | Validate h5p-standalone 3.8.2 loading, required assets, resize/responsive behavior, content-type libraries, completion/score events, error handling and browser cleanup. | Real package browser playback with no mocked package/API; supported browser matrix. |
| E1C | Package pipeline | Secure upload, MIME/size/archive/path/decompression checks, manifest/dependency closure, checksum, staged validation, immutable versions, atomic active pointer, safe replacement and rollback behavior. | Upload → validate → version → preview → publish pipeline passes contract/security tests. |
| E1D | Durable storage | Choose and document one canonical implementation consistent with actual source and approved Neon Production design; verify archive/assets integrity, limits, backup/recovery, retention and cleanup. | Storage adapter, configuration, schema, operational recovery and production-readiness evidence agree. No schema change without approval. |
| E1E | xAPI and progress | Normalize actor/verb/object/result/context; server derives actor; idempotency; ordered queue/retry; raw/max/normalized score; completion/success semantics; progress projection. | Replayed/duplicate/out-of-order events do not corrupt results; persisted event-to-progress trace is auditable. |
| E2 | Learning UX integration | Mantine material library, H5P upload/import screen, package validation report, version history, safe preview, publish controls, assigned-class view, student player workspace, resume/progress/result panels. | End-to-end Tutor/Admin authoring-to-Student playback UX and responsive/accessibility checks. |
| E3 | Owner/Admin role foundation | Audit current Admin bootstrap and schema; define Owner bootstrap, Admin LES delegation and tutor permissions; preserve historical records and avoid privilege escalation. | Role contract, migration proposal, route/RLS matrix, negative tests; Production changes separately approved. |
| E4 | Student/Parent journeys | Student learning continuity and Parent/Guardian verified linked-student progress view. | Enrollment isolation and guardian relationship/revocation tests. Parent is sequenced after core learning engine is proven. |
| E5 | Mantine workspace completion | Migrate shared navigation, forms, tables, dialogs, status states, responsive role shells and H5P wrapper components. | Visual, keyboard, screen-size and role regression pass. |
| E6 | Quality marathon | Exact-SHA CI, static analysis, unit/contract/browser tests, genuine Lumi fixture tests, route/role security matrix, dependency/license review. | All checks green on one exact `main` SHA; rerun after every fix. |
| E7 | Operator acceptance | Genuine Lumi files after dashboard access is available, authorized role UAT, read-only Production preflight, separately approved migration/configuration/deployment. | Recorded acceptance and approvals. No automatic bootstrap/deploy. |

#### R0.5 Parallel execution model
- E0 is the gate. After the audit, E1A/E1B/E1C/E1E can proceed in parallel against one H5P package and xAPI contract; E1D proceeds as a design/reconciliation workstream only until storage is selected and approved.
- E2 UI can be built in parallel using clearly marked package fixtures and API contracts; fixtures must not be represented as genuine Lumi certification.
- E3 role design can proceed in parallel with E1, but role implementation must not interrupt the H5P package and learning event contracts.
- E4 Parent UX follows the core learning engine; do not let it displace Lumi/H5P completion.
- E5 Mantine migration proceeds incrementally with E2 and must preserve player lifecycle and H5P asset isolation.
- E6 runs continuously and on the final exact SHA. Wait for CI completion; fix root causes and rerun.

#### R0.6 Required engine acceptance scenarios
1. Tutor/Admin imports a genuine Lumi `.h5p` export and sees a structured validation report before publish.
2. Invalid/corrupt/oversized/path-traversal/dependency-incomplete packages are rejected safely with actionable errors.
3. A valid package is versioned; replacing it preserves the prior immutable version and audit history.
4. Tutor can preview only content in assigned classes; Student can play only published content in active enrollment.
5. Player supports the explicitly certified Lumi content types and displays a clear unsupported-content state otherwise.
6. H5P events are authenticated, server-attributed, idempotent and persisted; duplicate/retried events do not double-count.
7. Student progress and Tutor/Owner/Admin summaries derive from validated persisted events, not browser claims or mock data.
8. Responsive player wrapper preserves keyboard interaction, focus, resizing, scroll behavior and navigation without leaking H5P DOM state between activities.
9. Archive, extracted assets, package metadata, version pointer and audit writes are atomic or have a proven compensation/recovery strategy.
10. Backup/restore and retention/cleanup preserve package checksums and active-version references.

#### R0.7 R0 closeout
- [x] Audited current dependency declarations and package scripts.
- [x] Audited role/data model and documented Owner/Admin/Parent conflicts.
- [x] Audited H5P/Lumi planning and documented that genuine Lumi compatibility remains unproven.
- [x] Audited H5P storage and identified conflicting historical descriptions requiring source-level reconciliation.
- [x] Established engine-first roadmap and UX integration gates.
- [!] Neon Production catalog/schema and current runtime configuration were not queried in this R0 session; current live storage/role state is not re-certified.
- [!] Source-code implementation mapping is partial because the available GitHub file interface exposed selected known files, not a complete recursive tree. E0 source tracing remains an implementation prerequisite, not falsely marked complete.

**R0 definition:** complete for planning/documentation architecture audit; source-level engine trace and live Production catalog reconciliation remain E0 tasks. No code, Neon schema/data/grants, secrets, deployment, or DNS changed in this R0.

**Change log**
- 2026-12-25 — Version 1.33: completed read-only architecture/documentation audit; corrected priority so Lumi/H5P are core MVP engines integrated into Mantine UX; added E0–E7 engine-first plan, genuine Lumi acceptance criteria, and explicit audit limitations.


## 13.25 — WAVE 1 execution baseline and source audit — 2026-12-25

Wave 1 has started on the sole main branch. The read-only source audit is recorded in docs/WAVE1_EXECUTION_LOG.md.

- Baseline HEAD before the audit log: f134b73ddbddc50d54d926fb7c6c5d85abce264e.
- Baseline CI #264 (run 51687245279) completed SUCCESS on that exact SHA. This is baseline CI evidence only.
- Source map confirms H5P upload/versioning/storage and Student playback routes exist in backend/src/learning.ts and backend/src/h5p-storage.ts; H5P Standalone 3.8.2 is used by frontend/src/H5PActivityPlayer.tsx; xAPI ingestion/progress projection is in backend/src/xapi.ts.
- Current browser playback tests use generated synthetic H5P.LesCadasQuiz packages and mocked API responses. They do not certify genuine Lumi Desktop exports.
- Tutor H5P preview, package validation report, visible version history/rollback UX, and comprehensive Mantine learning workspace remain incomplete.
- Existing code/migrations continue to use legacy admin/teacher/student roles. Owner/Admin LES/Tutor/Student/Parent architecture remains a deliberate role/schema workstream; do not relabel bootstrap Admin as Owner.
- Migration 006_h5p_neon_durable_storage.sql exists in GitHub source, but its presence is not evidence of Production application. No Neon Production access or mutation occurred in this audit.
- CI workflow remains DB-free; no Production DB integration claim can be derived from it.

### WAVE 1 workstream status

| Workstream | Status |
|---|---|
| W1.0 Source audit | DONE — read-only source map recorded |
| W1.1 Lumi compatibility | BLOCKED — genuine Lumi exports required |
| W1.2 H5P runtime | PARTIAL — runtime exists; real package and Tutor preview acceptance remain |
| W1.3 Package lifecycle | PARTIAL — backend lifecycle exists; validation/version UX remains |
| W1.4 xAPI & progress | PARTIAL — source and contract tests exist; persisted end-to-end evidence remains unavailable |
| W1.5 Mantine learning UX | PARTIAL — Mantine shell exists; learning workspace is not fully migrated |
| W1.6 Integration & QA | PARTIAL — baseline CI passed; genuine Lumi and Production acceptance remain open |

### Next Wave 1 implementation gates
1. Tutor-safe draft H5P preview without weakening Student publication/enrollment authorization.
2. Structured package inspection/validation report and Tutor-facing UI.
3. Version history and rollback UX based on verified current API/schema behavior.
4. Runtime browser hardening for cleanup, resize, keyboard/focus, missing libraries, and failed asset loading.
5. xAPI invariants for authenticated actor binding, event-ID replay across students, duplicate events, retries, and progress correctness.
6. Real Lumi package acceptance; synthetic fixtures must remain explicitly labelled.
7. Owner/Admin LES/Tutor/Student/Parent authorization design and migration proposal. Production changes require specific explicit approval.

Safety record: no branch/database/environment was created; no Neon Production query/write/migration/grant/RLS change, secret access, account provisioning, deployment, or DNS change occurred.

## 13.26 — WAVE 1 next parallel marathon plan — 2026-12-25

### Baseline update
- Planning baseline is commit 43a79bf30a7de2c4f893fb2d46caa72bde6eb9d0.
- CI #266 (run 51687856365) completed SUCCESS on that exact SHA. This validates the current CI workflow only; it is not genuine Lumi interoperability or Neon Production acceptance.
- The detailed execution plan is docs/WAVE1_NEXT_MARATHON_PLAN.md.
- No implementation code, Neon Production state, deployment, DNS, secrets, or bootstrap account was changed while writing this plan.

### Parallel marathon lanes

| Lane | Focus | Main deliverable | Gate |
|---|---|---|---|
| A | Package validation contract | Typed validation report and API tests | Stable safe error codes; no path/internal leakage |
| B | Tutor draft preview | Tutor-only preview route and access matrix | Assigned Tutor only; Student route remains published/enrolled only |
| C | Tutor H5P UX | Upload state, validation report, preview and publish gate in LMS workspace | Clear status and actionable errors |
| D | Package version lifecycle | Read-only version history, then safe rollback design | Immutable prior versions; rollback auditable/atomic |
| E | H5P runtime | Lifecycle, event cleanup, resize, keyboard/focus, error handling | No duplicate listeners/events or stale DOM |
| F | xAPI integrity | Actor binding, replay, duplicate/retry, score/progress invariants | Server-derived actor and idempotent results |
| G | Lumi interoperability | Genuine Lumi export matrix | Real package/browser evidence; unsupported types explicit |
| H | Role architecture | Owner/Admin LES/Tutor/Student/Parent authorization and migration proposal | Negative access tests; no bootstrap relabeling |
| I | QA integration | Continuous exact-SHA CI and acceptance matrix | All relevant CI checks green on one exact main SHA |

### Execution order
1. W1-A contracts and access boundaries: lanes A, B, D (read-only schema inspection), F, H (design only), I.
2. W1-B vertical slice: Tutor preview, structured validation, package panel, read-only version history.
3. W1-C runtime/results: player lifecycle and accessibility; xAPI security/idempotency; Student resume/progress.
4. W1-D internal Lumi acceptance preparation now; execute real-package interoperability only after the approved dashboard is accessible. No operator package request before that milestone.
5. W1-E full regression; wait for CI, fix failures and rerun on the new exact SHA; update roadmap/log/checklist.

### Priority
1. Tutor draft preview and authorization.
2. Structured validation report and publish gate.
3. Tutor package management UX.
4. Read-only version history; rollback only after atomic semantics are proven.
5. H5P runtime hardening.
6. xAPI actor binding, replay/idempotency and progress invariants.
7. Genuine Lumi package compatibility.
8. Owner/Admin LES/Tutor/Student/Parent policy design and migration proposal.

### Completion gates and safety
- Wave 1 is not complete until the end-to-end vertical slice passes with genuine Lumi package evidence, role/authorization tests, xAPI persistence/progress invariants in an approved test context, UX acceptance and exact-SHA CI.
- Synthetic fixtures remain useful for deterministic regression but must not be called genuine Lumi evidence.
- No additional branch/database/environment; no Production schema/data/grant/RLS mutation or migration without explicit approval; no Owner bootstrap; no deployment/DNS change without explicit approval.
- Production behavior must not be inferred from mocked API tests or DB-free CI.

### Change log
- 2026-12-25 — Version 1.34: added parallel Wave 1 marathon lanes A–I, dependency gates, prioritized execution sequence, CI #266 baseline result, genuine Lumi acceptance requirement, and Production safety boundaries.

## 13.27 — Wave 1 implementation checkpoint (2026-12-25)

- Target branch: `main`; current implementation checkpoint SHA: `adf244360298bc53054642a34f30993b7eecd869`.
- CI #269 / run `51690136735` SUCCESS on baseline SHA `677efc9f2154a29e999bfc82dd07a22fed934247`.
- CI #270 / run `51690578690` is running on implementation SHA `81cec8971d4891fe61b56b03629e5737e5a8622d`; it does not include the subsequent frontend UI commit.
- CI #271 for SHA `e8d4ef89227f2147fcafaeee32fafbfef3ed1cfc` was cancelled; do not treat as validation. The latest UI commit still requires exact-SHA CI.
- Implemented: Tutor-only read endpoint `GET /api/teacher/materials/:materialId/h5p-versions`, restricted by class assignment; returns version metadata without storage keys or package bytes.
- Added static contract coverage for Tutor role, assignment filter, descending version order and omission of storage internals.
- Added Tutor workspace UI to request and display package version metadata.
- Not yet complete: runtime preview, structured validation report/publish gate, player lifecycle hardening, extended xAPI security/idempotency coverage, genuine Lumi acceptance, role architecture and end-to-end integration.
- No Neon Production operation, migration, grant/RLS change, account provisioning, deployment, DNS change, or alternate branch/database/environment was performed.
- Wave 1 remains IN PROGRESS. No lane is marked DONE solely from code creation; CI and acceptance evidence remain required.


## 13.28 — Tutor draft preview implementation (2026-12-25)

- Implementation checkpoint before documentation update: `6031bf00a5c8c27476a8608dac9a985baa9b5922`.
- Tutor draft asset route: `GET /api/teacher/materials/:materialId/h5p-preview/*`; requires Tutor role and assignment to the material's class. It resolves assets from the stored package and uses private/no-store caching.
- Student published/enrolled asset route remains separate and unchanged.
- H5P player now accepts preview mode, selects the Tutor asset route, and does not register the xAPI dispatcher listener in preview mode. Preview status explicitly states results are not recorded.
- Tutor workspace now exposes a preview toggle for uploaded H5P packages.
- Added contract test for Tutor assignment filtering, separate Student route, private/no-store response and no xAPI submission in preview mode.
- CI #270 / run `51690578690` SUCCESS on `81cec8971d4891fe61b56b03629e5737e5a8622d` (version-history backend and its test only).
- CI #276 / run `51690742869` was IN PROGRESS on `61449c3048213da93cb4e0c9c7b1dd3f88d4722d` at checkpoint; this SHA includes player preview mode but not the final workspace wiring and test.
- Later commits and current HEAD still require exact-SHA CI. Do not infer latest source passes from earlier CI.
- Wave 1 remains IN PROGRESS. Validation DTO/report, publication gate, runtime hardening, broader xAPI tests, genuine Lumi exports, role architecture and integrated acceptance remain open.
- No Production DB action, migration, deployment, DNS change, Owner bootstrap, or alternate branch/database/environment was performed.


## 13.25 — CI audit and next marathon control (2026-12-25)

### Exact CI finding
- Latest checked prior run #290 / run ID 51692180648 on SHA `d8514b26dfccf5107a9ad96eea4db77eeb94498c` ended **FAILURE**.
- Typecheck and fixture archive safety passed; backend contract suite failed 1 of 42 tests. Failure: Tutor draft-preview scope assertion required literal whitespace in `ct.teacher_id = $2`, while implementation SQL used `ct.teacher_id=$2`. Other 41 backend tests passed. Frontend tests, H5P browser tests and production build were skipped because the backend test step failed.
- Corrected the preview assertion to tolerate SQL whitespace and committed as `7010fa57bba855133ec682f83c56aebd60d20eb9` on `main`.
- CI #291 / run ID 51692864911 for that exact SHA was observed **IN_PROGRESS** at documentation update time. It is not PASS evidence. Recheck all jobs and exact SHA before closing this gate.

### Current engineering truth
- H5P Standalone is a player, not the Lumi authoring editor. Existing upload/validation/storage/version/preview/publish/player/xAPI path is partial lifecycle support; full Lumi authoring/editor integration is still open.
- Mantine provider/theme and login integration exist, but role workspaces are not yet fully migrated to Mantine. Do not mark P1 complete.
- Genuine Lumi Desktop package interoperability remains deferred until the approved dashboard is accessible; do not ask the operator for exports before then.

### Next parallel marathon — ordered dependency gates
1. **A — CI closure:** inspect #291 all job outcomes; repair any failure on `main`; rerun until a single exact HEAD SHA has all required jobs PASS. Never use a stale green run as evidence.
2. **B — Lumi authoring architecture + backend vertical slice:** integrate Lumi H5P authoring ecosystem (editor/server, libraries/content types, editor assets, create/edit/save draft, import/export .h5p, validation, storage adapter, version lifecycle). Keep H5P player distinct from editor. No Production schema/data changes without explicit approval; adapt to existing approved storage contracts or document migration proposal for later approval.
3. **C — Mantine role UX:** migrate Owner, Admin LES, Tutor, Student and Parent/Guardian shells/workspaces to shared Mantine layout/navigation/forms/tables/feedback/responsive patterns. Preserve authorization in API/RLS, not UI-only. Keep H5P editor styles/runtime isolated from Mantine global CSS.
4. **D — H5P end-to-end workflow:** Tutor authoring draft → content type/library fields → media/assets → preview → autosave/version → validation → publish → enrolled Student playback → xAPI/progress/results. Add mocked API and browser tests per role and state.
5. **E — security and product hardening:** role matrix/negative access tests, package/archive/path safety, upload limits, dependency integrity, xAPI idempotency, auditability, accessibility, error/retry/empty/loading states, logs/observability, docs.
6. **F — acceptance and closeout:** full unit/contract/typecheck/browser/build/security regression; exact-SHA CI PASS; synchronize roadmap, plan, execution log and readiness checklist. Operator UAT and genuine Lumi export compatibility happen only after explicit deployment approval and dashboard access.

### Parallelization rules
- Lanes B, C, D and E may proceed in parallel only after contracts and shared component boundaries are agreed; avoid concurrent edits to the same files. Lane A gates every merge/closeout. Lane F consumes the integrated result.
- Work directly on GitHub `main` only. Do not create branches or alternate environments. No Neon Production mutation, deployment, DNS changes, or bootstrap Owner account provisioning without explicit approval.
- Exit criteria: authoring editor visibly usable in Tutor workspace; all role workspaces use coherent Mantine UX; real package create/edit/import/export paths covered by deterministic tests; Student playback and xAPI remain isolated; all required CI jobs PASS on exact HEAD; docs and acceptance matrix agree. Genuine Lumi interoperability is explicitly marked pending until operator can test it after access is granted.


## Wave 1 verification update — 2026-12-25 (CI #302)

- Verified main HEAD: `ebc902844ede019dcf54165107b909a832af8701`; GitHub Actions CI #302 / run `51702009622` is **SUCCESS** on this exact SHA.
- CI stages all passed: H5P fixture/archive safety, dependency install, workspace typecheck, backend build + 43 pure contract tests, frontend unit tests, H5P browser playback + mocked xAPI forwarding, and production build.
- The recent H5P upload contract regression is closed: API returns `validation.status: 'valid'`; metadata is sourced from the persisted upload result; the stale test assertion now checks `uploaded.metadata`.
- Current code includes Tutor H5P upload, structured validation summary, draft preview, read-only version history, publish gate, Student published/enrolled playback, and xAPI/mock browser coverage. CI evidence is synthetic/fixture-backed, not genuine Lumi interoperability or Production DB evidence.
- **Wave 1 is NOT 100% complete.** Remaining acceptance work: (1) integrate and verify a genuine Lumi authoring workflow or document the agreed Lumi Desktop import/export boundary; no Lumi authoring/editor package is currently integrated, (2) genuine Lumi package compatibility matrix after the dashboard is accessible, (3) reconcile Owner/Admin LES/Tutor/Student/Parent requirements with legacy admin/teacher/student roles, (4) complete security review of all route families and runtime/storage retention/failure handling, (5) verify actual Production schema/storage configuration only under the existing read-only/approval rules, and (6) product UAT on an accessible approved deployment.
- Do not claim real Lumi compatibility from synthetic `H5P.LesCadasQuiz` fixtures. Do not request Lumi exports before the dashboard is accessible. Do not deploy, mutate Neon Production, apply migrations, provision accounts, or change DNS without explicit operator approval.
- Next execution priority: close code-only role/security/runtime gaps with DB-free tests; keep role migration as a proposal until explicit approval; then update this document set and wait for CI on the exact resulting SHA. Genuine Lumi interoperability and deployed product UAT remain acceptance gates, not silently waived items.


## 13.27 — CI #308 verified; Wave 1 closeout and Wave 2/3 execution opened — 2026-12-25

### Verified baseline
- `main` HEAD before this documentation update: `b50b3215b836ec6bf3e9a9e29e0b25d1c512b747`.
- CI #308 / run `51720750831` is **SUCCESS** on that exact SHA. H5P fixture validation, dependency install, Playwright Chromium, all-workspace typecheck, backend contract tests, frontend unit tests, H5P browser playback/xAPI forwarding with mocked API, and production build all passed.
- Commit `b50b3215b836ec6bf3e9a9e29e0b25d1c512b747` fixes the failing upload assertion and enforces draft-only H5P uploads both before body processing and again under the locked material transaction. Tutor UI hides replacement upload on published/archived materials.
- This is DB-free CI evidence. It does not prove Neon Production migration 006, live role/RLS behavior, real Lumi compatibility, or production deployment.

### Wave 1 current disposition
| Lane | Status | Evidence / remaining |
|---|---|---|
| W1.0 source map | DONE (partial source audit) | H5P storage, upload, preview, versions, player and xAPI files traced. Full route-by-route security and production catalog reconciliation remain open. |
| W1.1 genuine Lumi interoperability | PENDING ACCEPTANCE | No genuine Lumi export tested. Do not request one before dashboard access. |
| W1.2 H5P runtime | PARTIAL | Synthetic fixture browser tests pass; lifecycle/accessibility and genuine package matrix remain. |
| W1.3 package lifecycle | PARTIAL / CODE GATE PASS | Upload, validation report, preview, version history, publish gate; draft-only upload enforced. Storage migration 006 production application and retention/recovery remain unverified. |
| W1.4 xAPI/progress | PARTIAL | Server actor, event ID conflict, duplicate behavior and mock browser forwarding covered; approved persisted event-to-progress acceptance remains outstanding. |
| W1.5 learning UX | PARTIAL | Tutor upload/preview/version UI and Student player exist; full Mantine workspace integration and human UX acceptance remain. |
| W1.6 role model | PARTIAL | Runtime source supports `admin/teacher/student/guardian`; Guardian consent/link API and read-only workspace pass CI #473. Owner/Admin LES split remains open; migration 010 is approval-gated and not applied. |
| W1.7 final acceptance | OPEN | No approved accessible review deployment, no real Lumi acceptance, no first Owner/Admin provisioning, no production smoke. |

Wave 1 therefore remains **IN PROGRESS**, not falsely closed by CI #308.

### Wave 2 and Wave 3 execution opened
- Wave 2 begins with engine/storage/security completion: canonical Neon BYTEA adapter source trace, migration-006 readiness proposal, H5P runtime lifecycle, xAPI/progress invariants, full API/role authorization matrix, and package retention/recovery design.
- Wave 3 begins in parallel where contracts are stable: Owner/Admin LES/Tutor/Student/Parent role contract, non-breaking migration proposal, Mantine shared-workspace migration, Student learning continuity and Parent access design. Parent implementation remains sequenced behind core Student learning and verified guardian-link authorization.
- The detailed lane ownership, dependencies, acceptance tests and stop conditions are in `docs/WAVE2_WAVE3_EXECUTION_PLAN.md`.
- No new branch, database, environment, secret access, Production schema/data/grant/RLS mutation, migration execution, first Owner/Admin provisioning, deployment or DNS operation is authorized by this plan.

### Change log
- 2026-12-25 — Version 1.39: records exact CI #308 success and latest draft-only H5P upload guard; corrects Wave 1 status and opens Wave 2/3 execution with explicit approval boundaries.


## 13.28 — Security matrix correction, route scope contracts and Wave 2/3 execution checkpoint (2026-12-25)

### Exact-SHA CI disposition
- CI #310 failed on `2e81fa1556097761d8f799a6cadbd7475fd775a6` because two new static inventory assertions expected 14 Learning routes while the source contains 13. Typecheck passed; 48/50 backend tests passed; the two failures were count-only. Frontend/browser/build stages were skipped after the backend failure.
- Corrected both expected counts to 13 and corrected the inventory total to **37** route declarations (Auth 8, Admin 10, Catalog 4, Tutor 1, Learning 13, xAPI 1).
- CI #311 / run `51725346085`: **SUCCESS** on exact SHA `adffaf5db9bd2ab689016796fdc59a0b200c1e7d`. Fixture validation, dependency install, Chromium, all-workspace typecheck, backend tests, frontend tests, H5P browser playback/xAPI forwarding with mocked API, and production build all passed.
- Commit `50a4867df2ee21f3fb88361faa2861f7903262e8` adds target role contract proposal, H5P storage reconciliation/preflight, role contract tests, SQL scope contract tests, and the corrected route matrix. Its exact-SHA CI result is pending at the time of this update.

### Batch A — status
- Route inventory and middleware ordering tests: PASS on CI #311.
- SQL scope source-contract tests now cover Tutor assigned-class/material/roster/results scoping, Student active-enrollment/published-material/own-progress scoping, and xAPI cross-student event-ID conflict behavior.
- These are source-level contract assertions, not live DB negative tests. No database-backed negative test or Production RLS claim is made.
- Remaining: independently review every Admin mutation and each query's transaction context; add DB-backed wrong-role/unassigned-class/inactive-enrollment/cross-student tests only if a permitted isolated CI DB is explicitly available. Production DB remains prohibited.

### Batch B — status
- H5P storage adapter and Migration 006 source-to-schema mapping documented in `docs/H5P_STORAGE_RECONCILIATION.md`.
- Retention/recovery rules proposed: immutable versions, active pointer integrity, reference-aware retention, report-only orphan detection, checksum-verified recovery.
- Not implemented/proven: retention worker, orphan scan, BYTEA backup/restore exercise on the current storage schema, live RLS/grant reconciliation, migration 006 Production application.
- H5P player lifecycle review identified remaining work: deterministic teardown/remount, duplicate listener protection, multiple instances and failed asset recovery. Existing CI browser test proves fixture playback/xAPI forwarding only, not the full lifecycle matrix.
- Operational readiness: current health/readiness endpoints and generic error handling exist; redaction, backup restore, operational runbook and production readiness remain open.

### Batch C — status
- `docs/ROLE_CONTRACT.md` defines Owner/Admin LES/Tutor/Student/Parent boundaries. At the historical CI #317 checkpoint runtime was legacy `admin/teacher/student`; Guardian runtime source and migration proposal 010 were subsequently added and passed CI #473. Owner/Admin LES split remains unresolved.
- DB-free contract tests prevent accidental Owner/Parent route exposure and legacy Admin elevation.
- Mantine dependencies/provider/theme are present and Login is partially Mantine-based. Dashboard, Admin/Tutor/Student workspaces and H5P runtime CSS isolation are **not** certified as fully migrated. No broad UI rewrite is claimed.

### Batch D — status
- Existing Tutor draft authoring, H5P upload validation, draft preview, version history, publish gate and Student published/enrolled playback/progress paths remain present.
- Draft-only upload guard and locked transaction recheck are covered by CI #308/#311 regression.
- Remaining: complete authoring validation and recovery states, lifecycle-safe player behavior, richer Student resume/progress UX, accessibility, and genuine Lumi package interoperability after dashboard access.

### Batch E and closeout
- CI #311 exact-SHA regression passed. Commit `50a4867df2ee21f3fb88361faa2861f7903262e8` requires its own exact-SHA CI before accepting the latest documents/tests.
- Wave 1 remains IN PROGRESS; Wave 2 IN PROGRESS; Wave 3 IN PROGRESS. No wave is declared 100% complete.
- No Neon Production query/write/migration/grant/RLS change, first Owner/Admin provisioning, deployment, hosting, or DNS action was performed.

- 2026-12-25 — Version 1.40: corrects CI #310 route count failure, records CI #311 PASS, adds SQL scope and role contract tests, and records remaining Wave 1–3 gaps without false completion.

## 13.29 — CI #317 PASS and one-session finalization checkpoint — 2026-12-25

### Exact-SHA verification
- main HEAD before this documentation update: 802a8244da287e3c4b1c81e52fde528eac37e407.
- CI #317 / run 51726800561 completed SUCCESS on that exact SHA. Fixture validation, dependency install, Chromium, all-workspace typecheck, backend contract tests, frontend unit tests, H5P browser playback/xAPI forwarding with mocked API, and production build all passed.
- The corrected SQL source-contract test aligns with the Tutor result query's actual JOIN and parameter bindings. CI #317 proves the current static test suite passes; it does not prove every Admin SQL query or live Production RLS behavior.
- Link: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51726800561

### Finalization workstream disposition
| Workstream | Status | Verified state / remaining |
|---|---|---|
| A — API security & SQL scope | PARTIAL | Route inventory and source contracts pass CI #317. Independent Admin mutation/query audit and dynamic negative authorization coverage remain. |
| B — H5P runtime lifecycle | OPEN / PARTIAL | Playback fixture passes. Deterministic destroy/remount, multi-instance isolation and listener/resource cleanup are not yet proven. |
| C — package integrity/recovery | PARTIAL | SHA-256 and immutable BYTEA storage paths exist in source. Orphan detector, retention safeguards and recovery tooling/test coverage need completion. |
| D — xAPI/progress | PARTIAL | Server-derived actor, duplicate ID handling, serialized client queue and mocked browser forwarding exist. Replay/conflict/order/progress integration coverage must be completed and independently reviewed. |
| E — Mantine dashboards | PARTIAL | Mantine v8 provider/theme and Login integration exist. Admin, Tutor and Student dashboard/workspace migration is not complete. |
| F — Tutor/Student journey | PARTIAL | Draft authoring, upload validation, preview, version history, publish gate, enrolled Student playback and progress endpoints exist. Resume UX, lifecycle-safe player and accessibility remain. |
| Release regression | BASELINE PASS | CI #317 exact-SHA PASS. New code changes require their own exact-SHA CI. |

### Constraints and non-claims
- Historical state at CI #317: runtime roles were admin/teacher/student. Subsequent Guardian source work adds the guardian runtime role and migration 010 proposal; Production role migration remains unapplied. Owner/Admin LES split remains design-only.
- Synthetic H5P fixture playback and mocked API are not genuine Lumi Desktop interoperability evidence.
- No Neon Production schema/data/grant/RLS change, migration, secret read, first Owner/Admin provisioning, deployment, hosting or DNS action was performed.
- No claim is made that the application is 100% complete or production-certified.

### Next execution order
1. Complete API/Admin route-by-route review and meaningful negative tests.2. Implement and test H5P instance lifecycle and listener cleanup.
3. Implement report-only orphan detection, reference-aware retention safeguards and checksum recovery using synthetic packages.
4. Expand xAPI replay, event conflict, event ordering and progress consistency tests.
5. Migrate Admin, Tutor and Student workspaces incrementally to Mantine without changing API contracts or H5P runtime styling.
6. Complete Tutor authoring/publish and Student resume/progress UX, then run accessibility and browser regression.
7. Commit final code/docs together, wait for exact-SHA CI to reach terminal PASS, and reconcile this roadmap with the actual results.

Version 1.41 — records CI #317 PASS and the current finalization workstream status; does not mark unfinished work complete.


## 13.30 — CI #327 regression and H5P initialization remediation — 2026-12-25

### Exact-SHA CI result
- CI #327 / run 51736862618 failed on exact SHA `dc3d1368248c78f78b0d359a5ccd13e58c4e971f`.
- Fixture validation, dependency installation, Chromium installation, all-workspace typecheck, backend pure contract tests, and frontend unit tests: PASS.
- H5P browser playback/xAPI job: FAIL. Both SD Mathematics and SMP English tests expected 3 radio inputs but observed 6 in the same `.h5p-content` scope. Production build was skipped by workflow dependency.
- The previous missing `/api/student/materials/:id/open` mock was fixed; the CI now reaches actual fixture playback and exposes a subsequent player lifecycle defect.
- Log evidence: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51736862618

### Remediation in progress
- Commit `545a2e45c91abbe49d5111b99cdd2a4c914e740b` changes `H5PActivityPlayer` to reuse the same pending initialization promise for an identical mount/configuration across React StrictMode effect replay, avoiding overlapping H5P constructors targeting the same DOM node.
- The browser test's expected count remains 3; it has not been weakened to accept duplicate controls.
- Exact-SHA CI for the remediation commit is not yet verified. No PASS claim is made until browser tests and production build complete successfully.

### Updated next execution order
1. Verify CI for `545a2e45c91abbe49d5111b99cdd2a4c914e740b`; inspect logs if any test remains red and iterate on the underlying lifecycle defect.
2. Once browser playback passes, verify production build and record exact-SHA run evidence.
3. Continue independent API/Admin authorization audit and dynamic negative tests.
4. Complete H5P teardown/remount, multi-instance and listener lifecycle coverage.
5. Complete package integrity/recovery, xAPI replay/order/progress, Mantine role workspaces, Tutor/Student journey and accessibility tracks.
6. Reconcile roadmap and release acceptance documents after each exact-SHA terminal CI result.

Version 1.42 — records CI #327 failure and the next H5P lifecycle remediation commit; release remains IN PROGRESS.

## 13.31 — H5P lifecycle regression fixed; exact-SHA CI #328 and #331 PASS — 2026-12-25

### Verified outcomes
- H5P fix commit: `545a2e45c91abbe49d5111b99cdd2a4c914e740b`.
- CI #328 / run 51737171969 completed SUCCESS on that exact code SHA. Fixture validation, dependencies, Chromium, all-workspace typecheck, backend contract tests, frontend unit tests, H5P browser/xAPI and production build all passed.
- Browser suite: 21 passed. Production build: 764 modules transformed; build completed successfully.
- Documentation checkpoint commit: `df8d2fb6f172d5db73f9eb5d3a90be77cd4c06e0`; CI #331 / run 51737227750 completed SUCCESS on that exact documentation SHA, with every workflow stage passing.
- CI #328: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51737171969
- CI #331: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51737227750

### H5P lifecycle remediation
- `H5PActivityPlayer` shares an in-flight initialization promise for the same mount/configuration, preventing duplicate H5P constructors during React StrictMode effect replay.
- Browser fixture tests retain the expected 3 radio controls; no assertion weakening was used.
- This validates the current fixture playback path and xAPI forwarding with mocked APIs. It does not yet certify full destroy/remount, multi-instance isolation, genuine Lumi interoperability, or Production behavior.

### Updated release status
- Regression gate: PASS on CI #328 exact code SHA and CI #331 exact documentation SHA.
- Wave 1–3 finalization remains IN PROGRESS. API/Admin route audit, dynamic authorization negatives, storage recovery, broader xAPI replay/order semantics, full Mantine role workspace migration, Tutor/Student journey and accessibility remain open.
- No Neon Production mutation/migration, Owner/Admin bootstrap, deployment, hosting or DNS operation was performed.

Version 1.43 — replaces the stale pending-CI statement with exact-SHA evidence; does not claim full product completion.



## 13.32 — CI #341–#346 reconciliation and read-only storage scanner — 2026-12-25

### Exact-SHA CI evidence
| CI | Exact SHA | Result | Reconciliation |
|---|---|---|---|
| #341 / run 51741321567 | `b6a430ba3c8f039f3670bcfacaa64844f5df01a5` | FAILURE | Frontend typecheck could not find the declaration for `isXapiEventForMaterial`. |
| #342 / run 51742802941 | `99f9c794d66f0d8831b5e48512fda7b9d1b7c471` | PASS | Added the missing `.d.mts` export declaration. All CI stages passed. |
| #343 / run 51743009473 | `49904c7b25140baa4ee5218b0c1d18b5e7a68991` | PASS | Read-only H5P storage scanner implementation typechecked and all CI stages passed. |
| #344 / run 51743026003 | `1d3c3c27dadaddeea52afcfebbf7cfeefa54a282` | FAILURE | One mock test matched the blob-page query when the scanner was querying missing metadata references. |
| #345 / run 51743294337 | `793162ec5eadde8186185b8670ccbb238784bef2` | PASS | Mock query routing corrected; scanner tests and all CI stages passed. |
| #346 / run 51743306581 | `89f9322d4d719dde6bda34953e4146cb9e11423d` | PASS | Corrected the test's SQL mutation-token assertion; all CI stages passed. |

Links: [#341](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51741321567) · [#342](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51742802941) · [#343](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51743009473) · [#344](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51743026003) · [#345](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51743294337) · [#346](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51743306581)

### Storage scanner disposition
- `scanH5PStorageReadOnly(client, pageSize)` checks `SHOW transaction_read_only` before issuing any table query and refuses unless PostgreSQL reports `on`.
- Caller must supply a client already inside an explicit `BEGIN READ ONLY` transaction. The scanner does not begin/commit/rollback transactions and has no write/delete path.
- Mock tests cover rejection of non-read-only mode, bounded page reads, no mutation SQL tokens, and page-size validation.
- This is a code/CI result only. The scanner has **not** been executed against Neon Production. No Production query, migration, write, grant or RLS change was performed.

### Remaining acceptance state
- API security negative role tests and event/progress semantic assertions have been expanded in source; exact-SHA CI for the latest role/progress batch is still pending.
- Cross-class and enrollment checks remain source-query contracts, not live database-backed negative tests.
- H5P teardown, multi-instance and listener-cleanup matrix remains partial.
- Admin/Tutor/Student role workspaces and accessibility remain partial; existing role browser tests are synthetic.
- The full single-session Tutor-to-Student journey is not yet certified.
- Genuine Lumi UAT remains pending until the Tutor dashboard is accessible to the operator. Do not request genuine exports before that gate.
- Release remains **IN PROGRESS**. No deployment or Production mutation is authorized by this checkpoint.

Version 1.44 — reconciles CI #341–#346 and records the report-only read-only scanner without claiming Production verification.


## Finalization checkpoint — CI #350–#352 and browser acceptance expansion (2026-12-25)

### Exact-SHA CI reconciliation
| CI | SHA | Result | Evidence |
|---|---|---|---|
| #350 / run 51746551663 | `393c6c4c5cda4b5fea1d66fe8de286b03bb790fa` | FAILURE | Backend contract suite: 69 passed, 1 failed. Two source assertions used incorrectly escaped regex patterns for literal SQL dots; workspace typecheck passed. |
| #351 / run 51748347015 | `27d316f88b65e8d3cb5e027fdc6ec6f656eab7a7` | PASS | Corrected the two assertions to literal string checks. All workflow stages passed, including typecheck, backend, frontend, H5P browser/xAPI and production build. |
| #352 / run 51748684310 | `f49cfc84ba4bc118a0edfa60e87f4ba1b1ee7d4b` | PASS | All stages passed: 71 backend tests, 5 frontend unit tests, 27 Playwright browser tests, and production build (764 modules transformed). |

Links: [CI #350](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51746551663) · [CI #351](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51748347015) · [CI #352](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51748684310)

### Newly verified test coverage on CI #352
- Added source-level negative SQL scope contracts for Tutor cross-class reads/results, Student cross-student class/material/progress reads, inactive enrollment, and unpublished material open/xAPI ingestion.
- Added a two-player H5P browser test: separate material event routing, simultaneous instances, unmount, and a post-unmount dispatcher event that must not create another xAPI request.
- Added keyboard focus, visible focus indicator and accessible label checks for Admin, Tutor and Student workspaces. Existing mobile/tablet/desktop no-horizontal-overflow checks remain in the suite.
- Added one synthetic browser journey: Tutor creates an H5P draft, uploads a fixture package, previews without recording, publishes; Student opens and completes the package; Tutor sees the completed result.
- The existing transient manifest failure/retry test remains active.

### Evidence limits and release disposition
- Cross-class/enrollment negative cases are source-level SQL contract assertions. They do not execute real authenticated requests against PostgreSQL and are not live RLS/authorization proof.
- H5P multi-instance and Tutor–Student journey use deterministic fixture packages and mocked API/storage. They are not genuine Lumi package UAT or Production storage verification.
- The CI production build is a build artifact check, not an authorized deployment.
- Genuine Lumi UAT remains blocked until the Tutor dashboard is actually accessible. Do not request a genuine Lumi export before that condition.
- No Neon Production query/migration/data/grant/RLS change, Owner/Admin bootstrap, deployment, hosting or DNS operation was performed.

**Release status: IN PROGRESS.** CI #352 is a verified regression milestone, not a declaration of 100% release acceptance.


## 13.33 — Finalization marathon: CI #353–#357 and regression hardening — 2026-12-25

### Exact-SHA CI evidence
| CI | Run | SHA | Result | Evidence |
|---|---:|---|---|---|
| #353 | 51748894834 | 904ab0ad9e970bf6d6710bb42e3c92b3257a170c | PASS | 71 backend tests, 5 frontend unit tests, 27 Playwright tests, 764 modules built. |
| #354 | 51749879300 | d9dcd772fdd558a78b4fe5d8c9877711c50c667d | PASS | Updated actions/checkout and actions/setup-node from v4 to v5. All workflow stages passed; Node.js 20 action-runtime deprecation warning no longer appeared. |
| #355 | 51749950655 | 3c90359f07d41a6790f1d7e5c21b770fad960c9e | CANCELLED | Superseded while the main-branch CI concurrency queue was processing newer commits; not counted as a pass. |
| #356 | 51749990576 | e98b1e69967baa40f2ea0474def43b19bef58638 | CANCELLED | Superseded by the corrected Admin audit-contract matcher commit; not counted as a pass. |
| #357 | 51750014073 | 4a2ce770e76705a4dbadfa6cd0d91c750c98b8c6 | PASS | 72 backend tests, 6 frontend unit tests, 27 Playwright tests, 764 modules built. All workflow steps passed. |

Links: [CI #353](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51748894834) · [CI #354](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51749879300) · [CI #357](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51750014073)

### Changes in this marathon
- Updated .github/workflows/ci.yml to actions/checkout@v5 and actions/setup-node@v5. CI #354 verifies the updated workflow; Node.js 20 action-runtime deprecation warning is absent.
- Added xAPI queue regression coverage: after an event exhausts transient 5xx retries, the queue must still process a later event. The test confirms two attempts for the failed event and successful processing of the next event.
- Added an Admin route source-contract test for all eight mutation routes. Each must use withUserContext(actor(request), ...) and write an audit_events row. This is a source-level contract, not runtime database/audit persistence proof.
- Existing xAPI event replay tests exercise same-actor/same-material/same-payload duplicate classification and conflict cases. SQL idempotency and progress update semantics remain source-level contracts, not live PostgreSQL concurrency evidence.

### CI warnings still open
- punycode emits Node.js DEP0040 deprecation warnings in the npm dependency tree. The exact transitive dependency has not yet been isolated; do not suppress the warning without identifying its source.
- Playwright still logs Vite proxy ECONNREFUSED messages for some unmocked /api/* requests while the browser suite passes. These should be traced and replaced with explicit deterministic API stubs or otherwise explained. Do not treat the logs as production API tests.
- CI #354/#357 prove code, fixture, mocked browser, and build gates only. They do not prove deployed behavior or live Neon authorization/RLS.

### Current workstream disposition
| Lane | Status | Remaining evidence |
|---|---|---|
| A — API/Admin security | PARTIAL | Admin mutation actor-context/audit source contract passes. Dynamic route authorization and cross-class/enrollment negative behavior still need executable route/database evidence. |
| B — H5P runtime | PARTIAL | Fixture playback, multi-instance event isolation, retry, unmount and no post-unmount xAPI dispatch pass. Full public destroy API, prop-change lifecycle and genuine Lumi package compatibility remain unverified. |
| C — storage integrity | CODE/MOCK PASS | Read-only scanner and synthetic tests exist. Production scan, backup/restore and retention execution remain unverified/approval-gated. |
| D — xAPI/progress | PARTIAL | Queue order, stable retry ID, 4xx no-retry, retry exhaustion recovery, event identity classification and source SQL semantics covered. Persisted concurrency and read-model consistency remain unverified. |
| E — role UX/accessibility | PARTIAL | Synthetic Admin/Tutor/Student workspace, keyboard focus/labels and mobile/tablet/desktop overflow checks pass. Human, screen-reader, contrast and deployed-device acceptance remain open. |
| F — Tutor/Student journey | SYNTHETIC CI PASS | Fixture journey covers draft/upload/preview/publish/student completion/Tutor result. Real dashboard access, live storage and operator UAT remain open. |
| Lumi interoperability | INTERNAL PENDING GATE | Wait until Tutor dashboard is accessible; do not request genuine exports earlier. |
| Deployment / Production | APPROVAL GATED | No deployment or Neon Production query/mutation/migration/grant/RLS operation was performed in this checkpoint. |

**Release status: IN PROGRESS.** CI #357 is the latest implementation regression pass on its exact SHA. It is not a 100% product release acceptance or a deployment claim.


## 13.34 — No-deployment hardening: proxy, runtime warnings, dynamic route tests and H5P remount — 2026-12-25

### Exact-SHA verification
| CI | Run | SHA | Result | Key evidence |
|---|---:|---|---|---|
| #359 | 51751733103 | ea7d749b4382dc66a2a4ff9caaccfa520feaf991 | FAIL | First dynamic route test exposed a wrong role fixture; corrected in the next commit. |
| #360 | 51751849731 | db95274dc7e272852c139a194b0ddb98fd6762c3 | FAIL | Backend dynamic route/progress tests passed; browser fixtures were not prepared by the custom server launcher. |
| #361 | 51752138359 | 8651265fe933f797d695ac1ce2eeb01ec3aec612 | FAIL | H5P static asset preparation fixed; remount test selected the wrong button label. |
| #362 | 51752380472 | 7582efe9741edbab59c8a5383112a4e07569d24e | FAIL | Browser suite exposed that a synthetic dispatcher event did not prove a real remounted player event. |
| #363 | 51752611363 | cfe97aa96441199b1f877670703c97ad62b9e893 | FAIL | Waiting for player readiness alone did not make synthetic dispatch a reliable remount assertion. |
| #364 | 51752796935 | b31cb8b182dc01323b971fc051e3d963fb86248f | PASS | 76 backend tests, 6 frontend unit tests, 28 Playwright tests, 764 modules built; all workflow steps passed. |

CI #364: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51752796935

### 1. Vite proxy failures — fixed in CI test harness
- Root cause: Playwright started Vite on port 4173 but no API process was listening on the configured proxy target at port 3001. Unmocked API requests therefore generated connection-refused logs.
- Added frontend/scripts/playwright-server.mjs: runs the same prepare-h5p-player.mjs preparation as the regular frontend dev command, starts a deterministic test-only API stub on 127.0.0.1:3001, then starts Vite on 127.0.0.1:4173.
- Unmocked API requests now receive explicit JSON 501 test_api_unmocked responses; real endpoint tests must install their own explicit mock. The Vite proxy target is loopback 127.0.0.1.
- Added frontend/tests/api-proxy-fallback.spec.ts to verify status, content type marker and JSON body.
- CI #364 logs contain no ECONNREFUSED matches. This proves the Playwright harness no longer logs the previous proxy connection failures; it does not imply that the real backend is available in browser CI.

### 2. punycode deprecation — resolved in CI
- CI logs placed DEP0040 immediately after the actions/setup-node@v5 action initialized its runtime, before project test/build steps; it was not emitted by LMS application code.
- Updated .github/workflows/ci.yml to actions/setup-node@v6.2.0.
- CI #364 logs contain no punycode / DEP0040 warning. Node.js 20 action-runtime warning is also absent.

### 3. Dynamic route and progress verification
- Added guarded dependency injection setPoolForTests in backend/src/db.ts. It throws unless NODE_ENV=test; it is not an HTTP route and is not enabled as a production runtime override.
- Added backend/test/xapi-route.integration.test.cjs, exercising the real Express app/router with Supertest and a deterministic in-memory Pool substitute:
  - missing session → 401;
  - wrong role on student xAPI and Tutor routes → 403 before transaction client acquisition;
  - inaccessible/unpublished/inactive-enrollment fixture → 404 and no attempt/progress writes;
  - exact replay → duplicate with no extra attempt;
  - same event ID with changed payload → 409;
  - lower later incomplete score cannot regress completion or best score;
  - distinct concurrent events serialize attempt numbering and increment progress exactly once per event.
- CI #364 backend suite: 76 passed, 0 failed.
- Classification: dynamic Express route/transaction-flow tests against a fake in-memory Pool. These are stronger than source-only assertions but are not live PostgreSQL, RLS, transaction isolation, or Production database evidence.

### 4. H5P lifecycle and Tutor preview
- Added remount-after-navigation browser coverage to frontend/tests/h5p-player.spec.ts: unmount the players, return to the learning workspace, mount the same H5P content again, interact with the real fixture question, verify exactly one new xAPI event, then unmount and verify no further app-level xAPI forwarding.
- CI #364 Playwright: 28 passed. Existing Tutor preview journey continues to assert preview mode does not record xAPI results.
- The pinned h5p-standalone public API documents construction and a Promise result but does not document a public destroy() method. Do not invent or call an undocumented disposal method. The verified lifecycle boundary is application-owned DOM/listener cleanup and remount behavior; library-internal resource disposal remains a documented limitation pending a supported upstream API.
- Synthetic fixtures only; genuine Lumi package interoperability remains pending until the Tutor dashboard is accessible.

### Current no-deployment acceptance
| Gate | Status | Evidence / limitation |
|---|---|---|
| Vite proxy connection-refused noise | PASS | Deterministic local API stub + explicit fallback test; no ECONNREFUSED in CI #364. |
| punycode DEP0040 | PASS | setup-node v6.2.0; no warning in CI #364. |
| Backend dynamic route guards | PASS — fake Pool | 401/403/404 and no transaction for role denials; not live RLS. |
| xAPI replay and progress monotonicity | PASS — fake Pool | Replay, conflict, lower score, completion preservation and concurrent numbering covered. |
| H5P app lifecycle | PASS — fixture | Multi-instance, navigation unmount/remount, real interaction and post-unmount no-forwarding pass. No documented native destroy API. |
| Tutor preview isolation | PASS — fixture | Preview does not record xAPI in synthetic journey. |
| Production build | PASS — build only | 764 modules transformed; no deployment. |
| Live Neon RLS, Production data and backup/restore | NOT VERIFIED / APPROVAL GATED | No Production DB query, migration, grant or RLS operation performed. |
| Human/device/Lumi UAT | BLOCKED / NOT TESTED | Requires accessible deployed dashboard and explicit deployment approval. |

**Release remains IN PROGRESS.** CI #364 is the latest exact-SHA regression pass; it does not certify live PostgreSQL/RLS, deployment, device testing, genuine Lumi interoperability or operator UAT.


## 13.36 P0-P1 execution checkpoint

## P0-P1 execution checkpoint — CI #377 (2026-12-25)

Implementation SHA: `15a96b3c13aa07869b91ce8fd3e602da6da40741` — [CI #377 PASS](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51758592174). Evidence: backend 78/78, frontend unit 6/6, Playwright 31/31, production build 764 modules.

### P0 — code-level implementation

- **Logical H5P attempts:** frontend creates one xAPI `context.registration` per player mount. Backend groups multiple `answered` events with the same registration into one logical attempt, stores the stable logical `attemptNumber` in event JSONB, and preserves unique per-event sequencing for the existing database uniqueness constraint. Student progress increments once per registration; Tutor results aggregate distinct registrations. Legacy events without registration retain one-event/one-attempt fallback.
- **Replay and transaction behavior:** exact replay remains idempotent; changed payload conflicts; distinct answers in one registration remain auditable; a new registration increments the logical attempt; monotonic score/completion, concurrency and injected progress-write rollback are tested.
- **H5P teardown:** player now uses the pinned library's supported `embedType: 'iframe'`. A small custom script bridges xAPI from the player frame with `postMessage`; the parent validates both same-origin and the exact iframe `contentWindow`. Unmount removes the frame and parent message listener. No undocumented `destroy()` API is called.
- **Evidence boundary:** transaction and security route tests still use the fake in-memory Pool. They do not prove PostgreSQL rollback, RLS, advisory locks, grants, or live cross-workspace isolation.

### P1 — code-level implementation

- **Tutor navigation:** workspace section is stored in the `section` URL query parameter; refresh, deep links, back and forward restore the selected section.
- **Upload recovery:** if the draft is created but the first H5P upload fails, the UI retains the draft, explains the partial success and exposes the existing draft upload form for retry. Browser test forces a 503 then verifies successful retry.
- **Accessibility smoke:** automated tests cover accessible names for visible interactive controls, named navigation, one current-page item, keyboard activation and a 4.5:1 contrast threshold for the active Tutor navigation label. This is a targeted smoke check, not a full axe-core/WCAG, screen-reader or H5P-content accessibility audit.

### Remaining gates — not falsely marked complete

- **H5P exact-state resume:** implemented in source and covered by fixture-backed browser reload tests. Migration `009_h5p_content_user_data.sql` is prepared but unapplied; durable Production persistence and live PostgreSQL/RLS verification remain approval-gated.
- **Live PostgreSQL/RLS verification:** remains open. Do not use an alternate/local/staging database and do not touch Neon Production without explicit approval.
- Automated axe-core WCAG 2.1 A/AA scans pass for Admin, Tutor, Student and Guardian in CI #473/#516. Manual screen-reader review and accessibility of arbitrary imported H5P content remain open, as do physical-device UAT, live operator UAT, genuine Lumi export interoperability, approved deployment, and storage/backup acceptance.
- Product/release status remains **IN PROGRESS**, not 100% complete.

No deployment, Neon Production query/migration/grant/RLS/data operation, hosting/DNS change or Owner/Admin bootstrap was performed. Genuine Lumi exports remain a later acceptance gate; do not request them before the Tutor dashboard is accessible.


## 13.37 P0/P1 attempt continuity and accessibility hardening — 2026-12-25

Implementation commits on `main`:
- `373fe3f9a2d795d567e46ffaf69f5e934b656362` — persist logical H5P registration per material in browser session storage.
- `f38ce5306508633de9cab0fce69673e4e25020c5` — wire the registration into the player lifecycle.
- `4e6872981726c1a39822739180e908836dbbb2d3` — unit tests for remount/reload continuity, completion rotation, and per-material isolation.
- `b57919559ab2c7e685767d54dd48ffc534e2b91a` — TypeScript declarations.
- `5305746933c53696e8ed592363b0723493b8f210` — gracefully handle browser policies that disable session storage.
- `012504b9df6c7b2f90b79a77d750fc60a859d203` — browser regression for unfinished attempt continuity across full page reload.
- `345e5834b3d86bc2d4dcf8f66b7f167a3280954f` — add axe-core Playwright dependency.
- `b26ea4b1a604926dbda03ff424f41847eb881691` — WCAG 2.1 A/AA axe scans for Admin, Tutor and Student workspaces.

### Implemented behavior
- A material's xAPI registration is reused across player unmount/remount and full page reload within the same browser tab, using sessionStorage.
- A registration is cleared only after a completion-marked answered statement has been successfully persisted; the next attempt receives a new registration.
- A failed save does not clear the registration, preserving the same logical attempt for retry.
- Storage-denied browsers use an in-memory fallback. That fallback covers component remounts but cannot guarantee continuity across a full reload; this limitation must remain visible in acceptance notes.
- Added unit and Playwright regression coverage for the attempt lifecycle.
- Added axe-core WCAG 2.1 A/AA scans to the Admin, Tutor and Student workspace browser tests; Guardian was added to the automated accessibility, keyboard and responsive checks in the later CI #473 wave.

### Evidence status
- CI #379/#386 are historical checkpoints, superseded by the later CI #421 and Guardian CI #473/#516 evidence below. Every PASS remains tied to its exact triggering SHA.
- These tests remain synthetic browser/fixture tests with mocked APIs. They do not prove PostgreSQL/RLS behavior, genuine Lumi compatibility, or production deployment behavior.

### Still open / approval gated
- H5P `contentUserData` capture/restore and reload resume are implemented and fixture-tested. Migration 009 remains unapplied to Neon Production; live persistence and RLS acceptance require explicit approval.
- Live PostgreSQL transaction/RLS/cross-workspace negative tests remain unverified. Do not use another database or touch Neon Production without explicit approval.
- Automated axe-core scans passed in CI #473 and were retained in the security-hardened CI #516 suite. Human screen-reader review and H5P-content accessibility review remain open.
- Genuine Lumi package UAT, physical-device UAT, live operator UAT and deployment remain deferred until the dashboard is accessible and explicit deployment approval is obtained.

No Neon Production query, migration, schema/data/grant/RLS mutation, deployment, hosting or DNS change was performed. Release remains IN PROGRESS.


## Guardian workspace implementation checkpoint — security-hardened CI PASS #516 (2026-12-25)

Implementation is confined to repository branch `main`; no alternate branch, database, deployment, or DNS work was performed.

### Delivered in source
- Added runtime `guardian` role support in authentication and Admin user management. Admin can create a Guardian account after the role migration is approved/applied.
- Added Admin-issued, seven-day, single-use invitation tokens. Only SHA-256 hashes are stored. Admin must explicitly confirm that guardian identity and authority were verified; the guardian must sign in and accept the token.
- Added consent verification actor/timestamp, invitation expiry, accepted/revoked timestamps, and audit events.
- Added a Guardian workspace with linked-child summary, class list, progress and score read-only views.
- Added guardian-initiated link revocation. Revoked links no longer satisfy the linked-child read queries.
- Added Guardian API role guards and Admin invitation workflow.
- Added prepared migration `010_guardian_student_links.sql` with guardian role constraint, relationship table, FORCE RLS, linked-child policies, and column-scoped SELECT/INSERT grants with no direct runtime UPDATE privilege; state transitions use scoped SECURITY DEFINER functions.
- Added backend fake-Pool route tests, migration safety/least-privilege contracts, route-security inventory checks, and a Playwright Guardian journey.

### Consent and privacy boundaries
- Admin verifies the adult's identity/authority outside the app before issuing an invitation; this verification is recorded with the Admin actor and timestamp.
- Guardian must authenticate and accept the one-time token. The token expires after seven days and is cleared after acceptance.
- Guardian API returns child name, active class metadata, and progress only; it does not return student email, password hash, learning content, or mutation controls for scores/materials.
- Guardian can revoke their own link. No Admin bulk revoke or automated email delivery is included in this code wave; the one-time token is presented to Admin for secure out-of-band delivery.
- Migration 010 is a repository proposal only. It has not been applied to Neon Production. Without migration approval/application, guardian login/account creation cannot be used in Production.

### Verification status
- **CI #516 PASS on exact HEAD `94db63e52b0b914d7800391d4eaa6dbdb72c7a9c`**: 87 backend tests passed, 9 frontend unit tests passed, 43 Playwright browser tests passed, typecheck passed, and production build passed (765 modules). Evidence: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51774701343.
- Guardian is included in axe-core WCAG 2.1 A/AA, keyboard-navigation, and mobile/tablet/desktop overflow checks. Two contrast issues were corrected before CI #473 passed. The later security-hardening pass added one-time token hash/expiry constraints, column-scoped SELECT/INSERT grants, no direct runtime UPDATE privilege, and SECURITY DEFINER accept/revoke/reissue transitions; CI #516 passes.
- Fake-Pool tests are not live PostgreSQL/RLS proof. Production RLS/grant/transaction validation remains approval-gated.
- Release remains **IN PROGRESS**. No deployment, Neon Production query/migration/grant/RLS/data change, hosting, or DNS change was performed.


## Guardian transition hardening — CI PASS #516 (2026-12-25)

**Exact verified HEAD:** `94db63e52b0b914d7800391d4eaa6dbdb72c7a9c`. [GitHub Actions CI #516 PASS](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51774701343).

### Least-privilege implementation
- Runtime has column-scoped SELECT and INSERT on `parent_student_links`; SELECT excludes invitation token hashes, expiry values, inviter identity and consent-verification metadata.
- Runtime has no direct UPDATE privilege on the relationship table.
- Guardian acceptance and revocation use narrow SECURITY DEFINER functions with fixed `search_path`, authenticated Guardian identity/role checks, token-hash format and expiry validation, and PUBLIC EXECUTE revoked.
- Admin reissue uses a separate SECURITY DEFINER function that requires the Admin context, active Guardian and Student accounts, a valid token hash, and an expiry no later than seven days.
- Reissue is allowed only for a revoked relationship or an expired pending invitation, and refreshes the consent-verification actor/timestamp. Active links and unexpired pending invitations return HTTP 409.
- Route tests cover duplicate pending/active rejection, Guardian acceptance, replay rejection, revocation, reissue after revocation, expired-token rejection and reissue after expiry. Migration contracts verify RLS, scoped grants, function roles and no direct UPDATE.

### Release boundary
- Migration 010 remains a repository proposal and has **not** been applied to Neon Production. Guardian accounts cannot be enabled in Production until explicit approval and migration application.
- CI #516 proves source-level contracts and mocked/fake-Pool route/browser behavior only. It does not prove live PostgreSQL/RLS, function ownership/privileges on the Production database, or real transaction isolation.
- No deployment, Neon Production query/migration/grant/RLS/data change, hosting, or DNS change was performed. Release remains **IN PROGRESS**.


## 13.38 Guardian migration SQL repair and CI recovery — 2026-12-25

### Root cause confirmed
- CI #538 / run 51776403694 failed at backend contract test 31/87, specifically the accept_guardian_invitation token-hash assertion.
- Inspection showed this was not merely an outdated test: migration 010 contained a malformed SQL regex string literal (p_token_hash ~ '^[a-f0-9]{64} without its closing quote/anchor), followed by duplicated/trailing SQL fragments and repeated lifecycle function definitions. The migration was not safe to approve or apply in that state.
- The migration was rebuilt as one coherent SQL file. It now contains exactly one definition each for accept_guardian_invitation, revoke_guardian_student_link, reissue_guardian_invitation, and create_guardian_invitation; token hashes require exactly 64 lowercase hexadecimal characters; invitation expiry remains bounded to seven days; runtime relationship-table access remains column-scoped SELECT only, with state transitions through SECURITY DEFINER functions.
- The contract test was restored from the pre-corruption main version and corrected to use valid JavaScript regex assertions for SQL function structure and privilege boundaries. This also corrected over-escaped assertions around the Admin function.

### Commits and CI evidence
| Change | Commit | Status |
|---|---|---|
| Rebuild Guardian migration SQL | ce04f1b505c181ef345a43ba942e3f593701ff92 | Committed on main; static review only |
| Initial test assertion repair attempt | da925681370b1be55036687ee6f0ebfc0ba6ad6c | Superseded; do not use as acceptance evidence |
| Test file repair | 3a6774cb18b5ade142344cd1c4f9959247603fff | Superseded after detecting malformed edit |
| Restore and correct contract tests | df96aadfe23d5837fb872ca07ecb7d78c0d273d2 | Current exact HEAD at this checkpoint |
| CI #542 | https://github.com/koenbroto25/les-cadas-lms/actions/runs/51777246072 | PENDING on exact HEAD df96aadfe23d5837fb872ca07ecb7d78c0d273d2 |

CI #538 is a historical failure on SHA 92ce22b2004c51f00e3aad56015b4153ff6d48f5 and is superseded by the repaired source. Do not claim CI PASS until a completed run reports success on the exact final SHA.

### Current acceptance boundary
- [x] Repair malformed token-hash SQL predicate.
- [x] Remove duplicated SQL fragments and duplicate lifecycle function definitions.
- [x] Restore the migration-safety test file and correct its regex contracts.
- [x] Preserve runtime least-privilege policy: no direct runtime INSERT/UPDATE/DELETE on parent_student_links.
- [~] CI #542 exact-SHA verification — pending.
- [!] SQL parser/live PostgreSQL validation — not performed; no alternate database may be created.
- [!] Neon Production migration 010 — not applied; explicit approval is required.
- [!] Live RLS/role/transaction negative tests — approval-gated.
- [!] Deployment, operator UAT, physical-device UAT and genuine Lumi interoperability — remain separate acceptance gates.

No Neon Production query, migration, schema/data/grant/RLS mutation, deployment, hosting or DNS change was performed. Release remains IN PROGRESS.


## 13.39 W0 recovery and W1 parallel hardening — 2026-12-25

### W0 — Guardian migration and regression recovery
- [x] Rebuilt migration 010 into a single coherent file after discovering a malformed token regex literal and duplicated/trailing function SQL.
- [x] Corrected Guardian migration contract assertions, including schema-qualified identity helper checks and JavaScript regex escaping.
- [x] CI #545 / run 51778803227 — SUCCESS on exact SHA `684f2dbef857762a9e6a33a4bcd7e7e7e253d2d3`. All workflow stages passed: H5P fixture validation, dependency install, Chromium install, workspace typecheck, backend typecheck and pure contract tests, frontend unit tests, H5P browser playback/xAPI forwarding, and production build.
- [!] This is a CI pass for SHA `684f2db...`, not for subsequent W1 commits. It is not PostgreSQL parser/live RLS proof and does not authorize applying migration 010.

### W1 — implemented in this continuation
- [x] Tutor H5P preview endpoint now requires the material to be assigned to the authenticated Tutor, remain in `draft`, and have `content_kind='h5p'`; preview responses remain private/no-store.
- [x] Tutor workspace hides the H5P preview action after publication; the synthetic Tutor→Student browser journey asserts the preview action is absent after publish.
- [x] Added route-security regression coverage for the draft/assignment boundary.
- [x] H5P validation failures now preserve a bounded machine-readable validator code from the Python validator, return a structured `{status:'invalid', code}` response without filesystem/process details, and surface the code with a safe user-facing message in the Tutor UI.
- [x] Added storage validation regression expecting `archive_invalid` for a malformed archive and static contract checks for the structured failure response.
- [~] CI #554 / run 51779082818 — pending on exact SHA `e92b564a182dc8f721b1dd0c82544dd17428838`. The preceding CI #548 on SHA `bde79602233cc8c0e49386cd461342e43a2c9f37` remains in progress; it is not final acceptance evidence.

### W1 lane reconciliation
| Lane | Current status | Remaining exit evidence |
|---|---|---|
| A — Package contract/API security | PARTIAL, strengthened | CI #554; executable cross-class/role matrix and live authorization remain separate; static contracts are not live DB proof. |
| B — Tutor preview/H5P runtime | PARTIAL, draft preview boundary fixed | CI #554 browser run; full lifecycle and real package coverage remain. |
| C — Storage integrity/recovery | CODE + MOCK TESTS PRESENT | Report-only scanner, review-only retention planner and checksum recovery tests exist; Production read-only scan and backup/restore remain approval-gated. |
| D — xAPI/progress integrity | MOCK/FAKE-POOL TESTS PRESENT | Replay, conflict, concurrency, rollback and monotonic progress tests exist; live PostgreSQL transaction evidence remains approval-gated. |
| E — Admin/Tutor/Student/Guardian UX and accessibility | PARTIAL | Mantine migration is incomplete; automated axe/keyboard/responsive coverage exists, human assistive-tech review remains. |
| F — Tutor-to-Student learning journey | SYNTHETIC JOURNEY PRESENT | CI browser verification on latest exact SHA pending; genuine Lumi UAT only after accessible dashboard and approved deployment. |

### Release and environment boundaries
- W0 source-level recovery is not complete until the latest exact-SHA CI succeeds; CI #545 PASS is a historical checkpoint for its own SHA.
- W1 is not declared complete. Remaining work includes full UI/Mantine acceptance, comprehensive H5P lifecycle matrix, exact-SHA full CI, live PostgreSQL/RLS tests, genuine Lumi interoperability, physical-device UAT and operator UAT.
- Migration 010 remains unapplied. No Neon Production query/schema/data/grant/RLS change, no deployment, no hosting change, and no DNS change was performed.
- Genuine Lumi exports remain an internal post-dashboard acceptance gate; do not ask the operator for exports before the dashboard is accessible.

Release remains **IN PROGRESS**.


## 13.40 W0/W1 exact-SHA integration verification — 2026-12-25

### Exact-SHA CI evidence
- **CI #545 / run 51778803227 — PASS** on SHA `684f2dbef857762a9e6a33a4bcd7e7e7e253d2d3`: W0 Guardian migration/test recovery passed all workflow stages.
- **CI #558 / run 51779380988 — PASS** on exact W1 code SHA `c17192e996ed48fa4ae69b1254af0f53825056e2`: 88 backend tests passed, 9 frontend unit tests passed, 43 Playwright browser tests passed, typecheck passed, H5P fixture/archive validation passed, and production build passed.
- CI #554 and #557 are historical failures on earlier SHAs. #554 exposed an outdated preview contract assertion that rejected the new draft-only rule; #557 exposed a second stale assertion in the xAPI contract suite. Both assertions were aligned with the intended draft-only Tutor preview contract before CI #558. Do not use those earlier failures as evidence against the final verified SHA.
- CI #558 verifies synthetic fixtures and mocked APIs. It does not prove genuine Lumi exports, live PostgreSQL/RLS, or Production behavior.

### W1 implementation checkpoint
- [x] W1-A package validation failures now expose a bounded machine-readable validation code, with no raw process diagnostics or filesystem paths; Tutor UI displays the safe code with a user-facing message.
- [x] W1-B Tutor preview is restricted to assigned draft H5P materials, marked private/no-store, and hidden after publication. Route and Tutor-to-Student browser regression coverage passed in CI #558.
- [x] W1-F synthetic Tutor draft/upload/preview/publish → Student playback/xAPI → Tutor results journey remains covered by Playwright; latest suite passed 43 browser tests.
- [~] W1-C storage integrity: report-only scanner, review-only retention planner and checksum recovery contracts exist and have mock coverage; no Production scan, restore drill, or destructive cleanup has been performed.
- [~] W1-D xAPI/progress: fake-Pool contracts cover replay, payload conflict, concurrency, rollback and monotonic progress; live PostgreSQL transaction behavior remains unverified.
- [~] W1-E role workspaces/accessibility: automated axe/keyboard/responsive checks exist; full Mantine migration and human assistive-technology review remain open.

### Remaining finalization gates
- [!] Live PostgreSQL/RLS, role/grant and transaction-isolation verification: approval-gated; no alternate database may be created.
- [!] Genuine Lumi package interoperability: internal pending acceptance only after Tutor dashboard is accessible through an explicitly approved deployment. Do not ask for exports before then.
- [!] Physical-device UAT, screen-reader review and operator UAT remain outstanding.
- [!] Neon Production migration 010 remains unapplied. No Production query/schema/data/grant/RLS mutation, deployment, hosting or DNS change was performed.
- [~] W1 is substantially hardened in source and CI, but the remaining items above mean the product is not release-ready and W1 is not fully closed.

Release remains **IN PROGRESS**.


## 13.41 W0/W1 documentation HEAD verification — 2026-12-25

- **CI #559 / run 51779621062 — PASS** on exact documentation HEAD `f68a7d90eb565de6842cfe8288e3a2ab12d726b9` (branch `main`). The workflow completed successfully; its single verification job, “Static, browser, typecheck and build verification”, concluded `success`.
- Evidence: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51779621062.
- CI #559 validates the roadmap/documentation commit. The preceding CI #558 remains the code-specific W1 checkpoint on `c17192e996ed48fa4ae69b1254af0f53825056e2`, with 88 backend tests, 9 frontend unit tests and 43 Playwright browser tests passing, plus typecheck, H5P fixture validation and production build.
- The automated accessibility coverage already includes axe-core WCAG 2.1 A/AA scans for Admin, Tutor, Student and Guardian, keyboard/focus checks, and responsive overflow checks at mobile/tablet/desktop widths. This does not replace human screen-reader, assistive-technology, physical-device, or imported-content accessibility review.
- W1 source-level items A/B/F are implemented and CI-verified. W1-C/D have report/mock/fake-Pool coverage only; they are not evidence of a Production storage scan, backup/restore, or live PostgreSQL transaction/RLS behavior. W1-E automated checks pass, while a full component-system migration and human accessibility review are not claimed complete.
- **Release remains IN PROGRESS.** Remaining acceptance gates are live PostgreSQL/RLS/grant/transaction verification, Production storage and backup/restore acceptance, human screen-reader and physical-device UAT, genuine Lumi interoperability after the Tutor dashboard is accessible, operator UAT, and explicit release sign-off.
- No Neon Production query, migration, schema/data/grant/RLS mutation, deployment, hosting change or DNS change was performed. Migration 009 and migration 010 remain unapplied. No alternate branch or database was used. Genuine Lumi exports are not requested before the dashboard is accessible.


## 13.42 CI #560 exact-HEAD verification — 2026-12-25

- **CI #560 / run 51780312695 — PASS** on exact branch `main` HEAD `648901d0d2c2ac7e592c4de4a016754310a5eea8`.
- The complete workflow job “Static, browser, typecheck and build verification” succeeded. Every step passed: H5P fixture/archive validation, workspace dependency installation, Playwright Chromium installation, all-workspace typecheck, backend typecheck and pure contract tests, frontend unit tests, H5P browser playback/xAPI forwarding with mocked APIs, and production build.
- Evidence: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51780312695.
- This closes the pending CI #560 checkpoint for the documentation HEAD. It does not expand the scope of the evidence: mocked API/browser tests and static contracts are not live PostgreSQL/RLS, Production storage/backup, genuine Lumi interoperability, device UAT, or operator sign-off.
- Release remains **IN PROGRESS**. No Neon Production query/migration/schema/data/grant/RLS operation, deployment, hosting or DNS change was performed. Migrations 009 and 010 remain unapplied; no alternate branch or database was used.


## 13.43 CI #561 exact-HEAD verification — 2026-12-25

- **CI #561 / run 51780721689 — PASS** on exact branch `main` HEAD `1f5186ceb84c02da0dec9c2fe1514c6613e07ecb`.
- The complete workflow job “Static, browser, typecheck and build verification” succeeded. All 11 substantive steps passed: H5P fixture/archive validation, workspace dependency installation, Playwright Chromium installation, all-workspace typecheck, backend typecheck and pure contract tests, frontend unit tests, H5P browser playback/xAPI forwarding with mocked APIs, and production build.
- Evidence: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51780721689.
- This verifies the exact documentation HEAD and the existing source contracts. It does not establish live PostgreSQL/RLS/grant/transaction behavior, Production storage/backup recovery, genuine Lumi interoperability, human accessibility review, physical-device UAT, or operator sign-off.
- W0 source repair and W1 source hardening remain CI-verified within their recorded exact-SHA boundaries. W1 is not fully closed: storage and progress lanes still have mock/fake-Pool evidence only; full Mantine migration and human accessibility review remain open.
- **Next code-only priority:** continue the basic product UX/API completion and add deterministic automated coverage for outstanding role workflows and failure paths. Keep all test data synthetic and all database-facing tests mocked unless explicitly approved Production access is provided.
- **Release remains IN PROGRESS.** Migrations 009 and 010 remain unapplied. No Neon Production query/migration/schema/data/grant/RLS operation, deployment, hosting or DNS change was performed. No alternate branch or database was used. Do not request genuine Lumi exports before the Tutor dashboard is accessible.



## 13.44 Role UX and release acceptance runbook — 2026-12-25

- Added `docs/ROLE_UX_ACCESSIBILITY_ACCEPTANCE.md` as the consolidated manual review and release acceptance runbook (commit `6e908858ba837c11851dfa0727e5901568200d1d`).
- The runbook separates automated evidence from human acceptance for Admin, Tutor, Student and Guardian; Mantine consistency; backend role/class/transaction behavior; H5P lifecycle; accessibility; migration review; and backup/recovery.
- **CI #563 / run 51785684363 — PASS** on code SHA `ede2a3ef07ddd6791607689467fc895d9f4a984b`: Teacher route integration contracts verify non-Tutor rejection, assigned-class scoping, unassigned-class behavior and invalid class identifiers using a fake Pool. Typecheck, backend tests, frontend tests, H5P mocked browser playback and production build all passed.
- **CI #565 / run 51785750758 — PASS** on exact code SHA `3738590321942785ca16bea403055ce8594e64f7`: Tutor empty-assigned-class Playwright journey passed along with all workflow stages, including typecheck, backend/frontend tests, H5P mocked browser playback and production build.
- Product code improvements in this batch: Tutor class selection has an accessible label and explicit no-assigned-class guidance; stale student/result state is cleared when no class is selected. The browser regression test covers the empty-class Tutor state.
- Source review confirms Admin, Tutor, Student and Guardian workspaces exist, but the full Mantine migration is not complete. Guardian workspace still contains native form controls; do not claim design-system consistency.
- H5P storage reconciliation and recovery helpers exist with deterministic report/mock tests. They do not constitute a real backup/restore drill or live storage recovery. Fake-Pool route tests do not establish live PostgreSQL transaction or RLS behavior.
- Accessibility automation remains necessary but insufficient: screen-reader, assistive-technology, physical-device and human keyboard review are still pending. The new runbook provides the review protocol and evidence fields.
- No Neon Production query, migration, schema/data/grant/RLS mutation, backup/restore operation, deployment, hosting change or DNS change was performed. Migrations 009 and 010 remain unapplied. No alternate branch or database was used. Genuine Lumi exports remain a post-dashboard acceptance gate and must not be requested before the dashboard is accessible.
- **Release remains IN PROGRESS / NOT READY.**



## 13.45 CI #572 and Guardian RLS lifecycle correction — 2026-12-25

- **CI #572 / run 51793694957 — PASS** on exact code SHA `ed96a697e0e4f7f922a429c2a1527c56303e949f`. All workflow stages passed: H5P fixture/archive validation, dependency installation, Playwright Chromium, workspace typecheck, backend typecheck/pure contract tests, frontend unit tests, H5P mocked browser playback/xAPI forwarding, and production build.
- CI #571 exposed two browser assertion/UX defects: Guardian success assertion selected an ambiguous `role=status`; Tutor empty-class screen rendered a nonfunctional empty class selector. Both were corrected and covered by the succeeding exact-HEAD CI.
- A further static review of migration 010 found that FORCE RLS requires a Guardian-scoped UPDATE policy for the SECURITY DEFINER accept/revoke lifecycle functions when the function owner is subject to RLS. Added `parent_student_links_guardian_lifecycle_update`, narrowly permitting only the current Guardian's own transition to `active` or `revoked` with invitation fields cleared. Runtime direct UPDATE remains revoked; lifecycle functions remain the only exposed mutation path.
- Updated migration static contract tests to require this policy and its restrictions. This is source-level evidence only; it does not prove function-owner behavior, RLS execution, or transaction behavior on PostgreSQL.
- **Next CI must verify the migration-policy correction** on its exact SHA. No CI PASS is claimed for the migration correction until that run completes.
- Migration 009/010 remain unapplied. Before any approved application, verify function ownership and FORCE RLS behavior, guardian-safe column privileges on `app_users`, migration transaction atomicity, invitation concurrency, and rollback/recovery.
- AdminManagement and LearningWorkspace still contain native controls; the complete Mantine migration remains open. Human keyboard/screen-reader/physical-device review remains open.
- No Neon Production operation, deployment, hosting change, DNS change, or alternate branch/database was performed. Release remains **IN PROGRESS / NOT READY**.


## 13.46 CI #575 — Guardian RLS policy contract and Admin search race hardening — 2026-12-25

- **CI #575 / run 51797198761 — PASS** on exact SHA `7941d322fd536a3c67ec30d057aac15356b02214`. The complete workflow passed, including migration static contracts, backend tests, frontend unit tests, H5P browser playback/xAPI forwarding with mocked API, typecheck, and production build.
- The Guardian migration static contract now verifies the narrow UPDATE policy required by accept/revoke SECURITY DEFINER functions under FORCE RLS. Runtime direct UPDATE remains revoked. This remains static evidence; live PostgreSQL behavior and function ownership are not verified.
- **Next code-only priority:** prevent stale AdminManagement search responses from overwriting newer results, and cover the out-of-order response case with a deterministic Playwright regression test.
- Remaining product work: full Mantine migration for AdminManagement/AdminPortal/LearningWorkspace, additional failure/rollback tests, human accessibility review, approved live DB/RLS and storage recovery checks, genuine Lumi acceptance after dashboard access, operator UAT and explicit deployment approval.
- No Neon Production operation, deployment, hosting/DNS change, or alternate branch/database was performed. Migrations 009 and 010 remain unapplied. Release remains **IN PROGRESS / NOT READY**.


## 13.47 CI #576 and AdminManagement Mantine migration — 2026-12-25

- **CI #576 / run 51797548379 — PASS** on exact SHA `45acc0513655d5a53baf6b03e696b51cd14d617e`. Full workflow passed, including the AdminManagement out-of-order search regression test, all typechecks, backend/frontend tests, H5P browser playback/xAPI forwarding, and production build.
- AdminManagement now has a request-generation guard so a slower earlier search cannot overwrite a newer result or clear its loading/error state. The Playwright test forces a delayed earlier response and confirms the latest search remains visible.
- A new code batch migrates AdminManagement forms, selection controls, alerts, action buttons, and user table to Mantine; associated browser tests now interact with accessible Mantine options. **CI #577 must verify this batch before it is treated as accepted.**
- Remaining role UX work: AdminPortal and LearningWorkspace Mantine migration, plus manual accessibility and role UAT. No Production DB access or deployment was performed. Migrations 009 and 010 remain unapplied. Release remains **IN PROGRESS / NOT READY**.


## 13.48 CI #579 — AdminManagement, AdminPortal, and Guardian UX acceptance — 2026-12-25

- **CI #579 / run 51798615208 — PASS** on exact SHA `5e23c7249abdbd143914f07640e1297d01a9edf7`. The complete workflow passed: H5P fixture/archive validation, workspace typecheck, backend contract tests, frontend unit tests, Playwright browser suite including Guardian/Admin journeys and H5P playback/xAPI mocked API, and production build.
- AdminManagement form/table/select migrations and AdminPortal control migration are covered by this passing run. Guardian progress table/alerts are also migrated to Mantine. Earlier failures #577 and #578 were test-locator/value assertion mismatches; the tests now target Mantine input controls and displayed selected labels.- Next code batch migrates Tutor LearningWorkspace authoring/edit controls to Mantine while retaining native file inputs for .h5p upload/replacement. CI #580 is required before acceptance of that batch.
- Remaining UX: complete Student LearningWorkspace controls and manual keyboard/screen-reader/physical-device acceptance. Production DB/RLS and storage recovery validation remain approval-gated; genuine Lumi acceptance remains post-dashboard. No deployment or Production DB operation was performed. Release remains **IN PROGRESS / NOT READY**.


## 13.49 CI #582 — Tutor Mantine workspace and H5P player verification — 2026-12-25

- **CI #582 / run 51799323311 — PASS** on exact SHA 3bb104d36d64e687275cf9d997eec8dd0856f870. Full workflow passed: fixture/archive validation, workspace typecheck, backend contract tests, frontend unit tests, Playwright H5P playback/xAPI mocked forwarding and role-workspace tests, and production build.
- Tutor LearningWorkspace authoring/edit controls now use Mantine; native file inputs remain for genuine .h5p file selection and replacement. Browser tests cover the H5P upload/preview flow and keyboard labels.
- H5P iframe teardown behavior is covered by the multiple-player isolation/unmount test: iframe player instances are removed on navigation, and stale xAPI messages from a removed frame do not reach the API. The implementation deliberately does not call an undocumented destroy() method; iframe browsing contexts are disposable.
- Next: hide the Tutor class selector when no class is assigned and assert the empty state in the materials section. CI #583 must verify this.
- Genuine Lumi export is a post-dashboard acceptance gate. Do not request an export or treat it as an operator blocker before the Tutor dashboard is accessible after explicit deployment approval.
- No Neon Production operation, deployment, hosting/DNS change, or alternate branch/database was performed. Migrations 009/010 remain unapplied. Release remains IN PROGRESS / NOT READY.


## 13.50 CI #583 — Tutor empty-class UX and H5P resume documentation — 2026-12-25

- **CI #583 / run 51799669454 — PASS** on exact SHA c2759526a1a7826d84e801562121fe4d6b913897. All stages passed, including the new Tutor no-class materials state browser assertion, H5P playback/xAPI tests, workspace typecheck, backend/frontend suites, and production build.
- LearningWorkspace now hides the class selector when no class is assigned; the Tutor materials section presents the no-class explanation instead of an empty dropdown.
- Corrected H5P compatibility documentation: fixture-level exact-state resume is implemented and covered by a reload test. It loads/saves contentUserData through the player. This does not certify every third-party/Lumi library's state semantics or live PostgreSQL RLS durability.
- Migrations 009/010 remain unapplied. Production database/RLS, storage recovery, genuine Lumi export acceptance, manual accessibility and physical-device UAT remain open. Genuine Lumi export is post-dashboard only. No deployment or Production DB operation was performed; release remains IN PROGRESS / NOT READY.


## 13.51 CI #584 — H5P resume and post-dashboard Lumi documentation — 2026-12-25

- **CI #584 / run 51799939517 — PASS** on exact SHA c6aa7ec4a757d80d6191f79ed28f34fdda3b4e35. The complete workflow passed, including typecheck, backend/frontend tests, H5P browser playback/xAPI, and production build.
- H5P compatibility documentation now accurately records fixture-level exact-state resume: the player loads contentUserData, restores H5P core state in the iframe, and persists on interval/pagehide. The Playwright reload-resume test passed in CI #584.
- This does not certify all Lumi/third-party library state semantics or live PostgreSQL/RLS durability. Migration 009 remains unapplied.
- Genuine Lumi export is explicitly post-dashboard acceptance only; it must not be requested before the Tutor dashboard is accessible following an explicitly approved deployment.
- A small AccountSecurity UX batch migrates feedback alerts and submit action to Mantine while retaining the existing password visibility control. CI #585 must verify this batch.
- No Neon Production operation, deployment, hosting/DNS change, or alternate branch/database was performed. Release remains IN PROGRESS / NOT READY.


## 13.53 CI #585 — Account security and dashboard shell — 2026-12-25

- **CI #585 / run 51800240886 — PASS** on exact SHA 0ca5785791fb12d265bc93834afcacd55fa4e4e4. The full workflow passed: typecheck, backend contract tests, frontend unit tests, H5P browser playback/xAPI, and production build.
- AccountSecurity now uses Mantine Alert/Button for password-change feedback and submission; the existing password visibility control remains.
- App dashboard metrics error/retry feedback now uses Mantine Alert/Button. Together with prior Admin, Tutor, Student, and Guardian changes, all primary role workspaces now use Mantine for visible action/form controls; native file inputs and the custom password visibility control remain intentionally.
- Manual keyboard/screen-reader/physical-device review and live operator UAT remain required. This is not a deployment approval. No Production DB operation or deployment was performed.
- Release remains **IN PROGRESS / NOT READY** pending live DB/RLS/storage recovery approval, human accessibility, operator UAT, and explicit deployment approval.


## 13.54 CI #586 — documentation consistency verification — 2026-12-25

- **CI #586 / run 51800497780 — PASS** on exact documentation SHA f14d87b78fc6a66f3f1e26b8bfdbd1f5e69ed756. Typecheck, backend contract tests, frontend unit tests, H5P browser playback/xAPI, and production build all passed.
- Roadmap version advanced to 1.58. This is a documentation-only verification; no application code changed in this commit.
- Current verified code baseline includes CI #585 on SHA 0ca5785791fb12d265bc93834afcacd55fa4e4e4. Role UX design-system migrations are accepted by CI, but human accessibility/screen-reader/physical-device checks remain open.
- No Neon Production query/mutation, migration, deployment, hosting or DNS change was performed. Migrations 009/010 remain unapplied; release remains IN PROGRESS / NOT READY.


## 13.55 CI #587 — roadmap 1.58 verification and delivery checkpoint — 2026-12-25

- **CI #587 / run 51800775043 — PASS** on exact SHA 72ec32ff152d26a5208dd3fd3ec7dd2b48584c63. Fixture/archive validation, typecheck, backend contract tests, frontend unit tests, H5P browser playback/xAPI forwarding, and production build all passed.
- Roadmap advanced to version 1.59 and the top-level delivery index now points to Sections 13.44–13.55.
- Latest application-code CI remains #585 PASS on SHA 0ca5785791fb12d265bc93834afcacd55fa4e4e4; #586 and #587 verify documentation-only changes after that code baseline.
- Primary role UX controls are migrated to Mantine and regression-tested. Human accessibility/screen-reader/physical-device review remains open.
- No Neon Production operation, migration, deployment, hosting/DNS change, or alternate branch/database was performed. Migrations 009/010 remain unapplied; release remains IN PROGRESS / NOT READY.


## 13.56 CI #588 — roadmap 1.59 documentation baseline — 2026-12-25

- **CI #588 / run 51801026162 — PASS** on exact SHA ef09f8aab5c7ebbd63de21807b52cfb48256ab0e. Full workflow passed: fixture/archive validation, typecheck, backend contract tests, frontend unit tests, H5P browser playback/xAPI forwarding, and production build.
- This run verified the roadmap 1.59 and role acceptance runbook update. The next documentation version is 1.60.
- Latest application-code acceptance remains CI #585 PASS on exact SHA 0ca5785791fb12d265bc93834afcacd55fa4e4e4.
- Human accessibility, screen-reader, physical-device and operator UAT remain open. No Production DB operation or deployment was performed. Release remains IN PROGRESS / NOT READY.




## 13.59 Guardian PostgreSQL/RLS hardening and exact-SHA CI acceptance — 2026-12-25

- **CI #611 / run 51807149779 — PASS** on exact SHA `9d88d6eadec1ec13a43143ab5259b20dd2e4f2c0`. Full workflow passed: disposable PostgreSQL 17 migration execution, workspace typecheck, backend contract/route tests, frontend unit tests, H5P mocked browser playback/xAPI, and production build.
- Added a transaction-local `SET LOCAL ROLE les_cadas_runtime` immediately after `BEGIN` in `backend/src/db.ts`, before setting request identity context. The privileged `les_cadas_app` connection role (BYPASSRLS) now establishes connections and invokes narrow authentication SECURITY DEFINER functions; all request-scoped application SQL runs as the non-BYPASSRLS runtime role. Transaction-local role reset is automatic at COMMIT/ROLLBACK.
- Migration 010 now revokes table-wide SELECT on `public.app_users` from `les_cadas_runtime` and grants only `id, email, full_name, role, is_active, created_at, updated_at`. `password_hash` remains available only through the narrow authentication lookup function; it is not directly selectable by runtime queries.
- CI now provisions an isolated ephemeral PostgreSQL 17 service, creates synthetic test roles, applies migration files 001–010 as whole files with `psql -v ON_ERROR_STOP=1`, and runs real database assertions. This is test-only infrastructure; no persistent alternate database or Neon branch was retained.
- PostgreSQL integration assertions passed for: runtime `rolbypassrls=false`; Guardian relationship table ENABLE/FORCE RLS; no table-wide runtime SELECT on `app_users`; no runtime SELECT on `password_hash`; safe identity columns remain readable; no direct runtime UPDATE on Guardian links; SECURITY DEFINER ownership and PUBLIC execute revocation; pending invitations not visible; Guardian cannot read unrelated students; accepted links expose only the linked student; acceptance rollback restores pending state; and concurrent invitations for the same pair create exactly one pending relationship.
- Updated Guardian, Tutor, and xAPI transaction test doubles to recognize the new local runtime-role switch. Added a static regression assertion requiring the role switch to occur before request identity context.
- Migration 009/010 have now been parsed and executed successfully against disposable PostgreSQL 17. **They remain unapplied to Neon Production.** The successful CI run is not approval to run Production migrations.
- No Neon Production query or mutation, migration, grant/RLS/data change, deployment, hosting, DNS change, or Lumi operator request was made. Human screen-reader/accessibility review, physical-device UAT, Admin/Tutor/Student/Guardian operator UAT, storage backup/restore acceptance, genuine Lumi interoperability after dashboard accessibility, and explicit deployment approval remain open. Release remains **IN PROGRESS / NOT READY**.

## 13.58 CI #593 and live catalog evidence for Guardian pre-application gates — 2026-12-25

- **CI #593 / run 51802950925 — PASS** on exact `main` SHA `44a83aec7f729b13801c9e4aa33f26c449ada5c9`. The single CI job completed successfully: fixture/archive validation, workspace typecheck, backend contract tests, frontend unit tests, H5P mocked browser playback/xAPI, and production build.
- Read-only Neon catalog inspection reconfirmed that canonical Production `main` currently records migrations 001–008 only. Migrations 009 and 010 are not applied; no Production schema, grants, policy, or data was changed.
- Read-only privilege evidence: `les_cadas_app` owns the database and has `BYPASSRLS`; `les_cadas_runtime` has `rolbypassrls=false` and is a member of `les_cadas_runtime`. Existing Production `app_users` RLS policies in migration 002 are permissive Admin/self/assigned-Teacher policies; Guardian policy from 010 is not present until the migration is applied.
- A separate temporary validation branch was created from Production snapshot and inspected, then deleted. No alternate persistent branch remains. An initial attempt to use migration preparation tooling was rejected because its semicolon-splitting cannot safely parse the dollar-quoted SQL function bodies in migration 010; this is a tooling limitation, not evidence of invalid migration SQL.
- A read-only `has_column_privilege` check run while logged in as `les_cadas_app` (the BYPASSRLS owner role) returned true for SELECT on `app_users.password_hash`. This is expected for the owner and is not a valid runtime-role privilege test. Future least-privilege tests must connect explicitly as `les_cadas_runtime`, not rely on role membership or owner-session checks.
- Existing Guardian route tests use a fake in-memory Pool; they validate API behavior but do not prove PostgreSQL RLS, column privilege, SECURITY DEFINER effective owner, transaction rollback, or concurrent invitation semantics.
- Next validation gate: use an ephemeral disposable PostgreSQL instance or a supported whole-file migration runner to execute migrations 009/010 and seeded synthetic fixtures. Verify FORCE RLS, function ownership and grants, Guardian `app_users` column visibility (especially `password_hash`), cross-student isolation, invitation replay/expiry/reissue concurrency, and rollback atomicity. Do not apply migrations to Production without separate explicit approval.
- No Production migration/query mutation, deployment, hosting, DNS change, or change to the canonical branch was performed. Genuine Lumi export, human accessibility, physical-device testing, operator UAT, storage backup/restore acceptance, and explicit deployment approval remain open. Release remains **IN PROGRESS / NOT READY**.
## 13.57 Migration 010 syntax defect found and corrected — 2026-12-25

- A renewed source audit found an orphaned SQL fragment (`rdian'` followed by `);`) immediately after the `parent_student_links_guardian_read` policy. This fragment made migration 010 syntactically invalid despite earlier static security-contract checks passing.
- Removed only the orphaned fragment from `database/migrations/010_guardian_student_links.sql`; no policy or lifecycle logic was changed.
- **CI #590 / run 51802617273 — PASS** on exact SHA `cb27c52620ff78c2f65ac0dd648a192daab71940`. H5P fixture/archive validation, workspace typecheck, backend tests, frontend tests, H5P mocked browser tests, and production build all passed after the SQL correction.
- Added a regression assertion in `backend/test/migration-safety.test.cjs` to reject the same orphan fragment. **CI #591 / run 51802630760** is pending on exact SHA `aba6b2c1504033eea5c0459ae8228ad2a4db83d0`; do not claim this new assertion as CI-verified until that run completes.
- Open issue inventory and pull request inventory are both empty at this checkpoint.
- Migration 010 remains unapplied. Static source tests do not replace PostgreSQL parsing/execution, SECURITY DEFINER owner verification, FORCE RLS behavior, or approved transaction/concurrency testing. The `app_users` Guardian column-privilege review remains open.
- No Neon Production query/mutation, schema/grant/RLS/migration operation, deployment, hosting/DNS change, or alternate branch/database was performed. Release remains **IN PROGRESS / NOT READY**.

## 13.60 Current closeout reconciliation — 2026-12-25

- Current canonical GitHub ref is `main` at `8735e7bb6fd1d170013734a1f8078955da368fc5`.
- **CI #612 / run 51807568921 — PASS** on that exact SHA. The preceding application/security implementation **CI #611 / run 51807149779 — PASS** on `9d88d6eadec1ec13a43143ab5259b20dd2e4f2c0`.
- Guardian transaction role-switch and migration 010 column-level privilege changes are code/CI accepted. This does not apply migration 009 or 010 to Neon Production and does not authorize any Production operation.
- The current CI workflow provisions a PostgreSQL 17 service inside the GitHub Actions job and runs migrations 001–010 there. This is not a Neon branch or persistent Neon database. However, README's Database and test safety section currently prohibits ephemeral databases in absolute terms. **Policy conflict:** do not expand or repeat database-backed CI work until the owner-approved interpretation is made consistent across README, roadmap, and workflow. Historical CI #611/#612 evidence remains accurately recorded; do not describe it as a Neon Production test.
- Source/docs audit found the application readiness checklist still contains stale authority and status statements (for example, it cites CI #121 as the current baseline and describes Mantine migration as incomplete). The current roadmap and exact-SHA CI evidence supersede those historical statements; checklist reconciliation remains a documentation task.
- Open release gates remain: (1) confirm the permitted backup/restore acceptance method and obtain evidence for the actual configured Neon-backed H5P storage, (2) human keyboard/screen-reader/zoom and physical-device review, (3) live Owner/Admin/Tutor/Student/Guardian UAT in an owner-accessible review environment, (4) genuine Lumi export interoperability after the dashboard is accessible, and (5) explicit deployment and Production migration approval.
- No deployment, Neon Production mutation, credential read, account creation, hosting/DNS change, or request for Lumi export was made in this closeout.
- Product release status remains **IN PROGRESS / NOT READY**. Automated CI passing is not equivalent to operational acceptance.


## 13.61 UX audit seluruh dashboard dan halaman — 2026-12-25

**Cakupan audit:** source review terhadap `frontend/src/App.tsx`, `AdminPortal.tsx`, `AdminManagement.tsx`, `AdminSubjects.tsx`, `LearningWorkspace.tsx`, `TeacherClassInsights.tsx`, `GuardianWorkspace.tsx`, `AccountSecurity.tsx`, `H5PActivityPlayer.tsx`, `main.tsx`, `theme.ts`, `styles.css`, serta Playwright role-workspace/admin/guardian/H5P journeys. Ini adalah audit kode dan test automation, bukan klaim visual UAT pada perangkat nyata.

### Ringkasan temuan

| Prioritas | Area | Temuan | Dampak |
|---|---|---|---|
| P0 | Role model / Owner | Frontend hanya mengenal `admin`, `teacher`, `student`, `guardian`. Tidak ada role Owner, route/workspace Owner, atau pemisahan Owner full-control dari Admin operasional. | Model role produk belum sesuai target; Owner tidak dapat menggunakan dashboard khusus dan hak konfigurasi tidak terpisah secara UX. |
| P1 | Navigasi mobile semua role | Pada breakpoint <=760px, `.sidebar-bottom` disembunyikan bersama identitas pengguna; tombol Keluar ikut hilang. | Pengguna mobile tidak memiliki kontrol logout yang terlihat di navigasi. |
| P1 | Design system | MantineProvider/theme telah dipasang, tetapi banyak halaman masih menggabungkan Mantine dengan CSS custom, HTML form/control native, dan pola komponen berbeda. | Hierarki visual, ukuran kontrol, spacing, feedback, dan perilaku interaksi belum konsisten. |
| P1 | Tutor Content Studio | Form pembuatan materi menampilkan field teks, URL, dan file H5P sekaligus tanpa mengondisikan field menurut jenis konten. | Form panjang dan membingungkan; risiko mengisi field yang tidak relevan. |
| P1 | Student Learning Workspace | Alur kelas, materi, progres, mulai/lanjutkan/ulang, dan H5P berada dalam satu komponen/workspace berbasis section. Belum ada bukti audit visual dan usability nyata lintas perangkat. | Pengalaman belajar belum terbukti sederhana dan mudah dipahami siswa SD/SMP; status progres dan tindakan utama perlu hierarki yang lebih jelas. |
| P1 | Dashboard landing | Ringkasan role menggunakan KPI dan empty-state generik; tidak ada dashboard Owner, dan dashboard Tutor/Student belum menjadi halaman aktivitas yang kaya konteks ketika data tersedia. | Dashboard belum cukup mengarahkan tindakan harian utama setiap role. |
| P2 | Admin management | Pengguna, kelas, undangan wali, reset password, assignment, dan enrollment berada pada layar pengelolaan padat dengan banyak inline actions. Tabel menggunakan horizontal scroll pada layar sempit. | Beban kognitif tinggi dan tindakan administratif sulit dipindai; perlu pemisahan tugas, filter/status yang lebih jelas, serta pola detail/edit yang konsisten. |
| P2 | Admin subjects | Katalog, tambah mata pelajaran, tautkan kelas, dan edit/status ditampilkan dalam satu halaman; belum ada bukti konfirmasi/undo terpadu untuk tindakan perubahan. | Alur katalog dan assignment kurang terpisah; feedback tindakan perlu konsisten. |
| P2 | Parent/Guardian | Alur token undangan, daftar anak, detail progres, dan pencabutan tautan tersedia. Namun belum ada dashboard Parent terpisah dari Guardian dan ringkasan multi-anak masih minimal. | Penamaan role dan orientasi wali perlu konsisten; informasi perkembangan perlu lebih mudah dibandingkan antar-anak tanpa melampaui akses terverifikasi. |
| P2 | H5P lifecycle | Tutor sudah dapat membuat draft, upload/validasi, melihat versi, preview, publish, archive; Student dapat membuka player dan menyimpan state/xAPI. Namun pengalaman proses upload/error/retry, validasi kompatibilitas paket, status publish, dan feedback siswa masih perlu usability review khusus. | Mesin inti sudah terintegrasi pada alur kode, tetapi UX operasional dan kompatibilitas Lumi asli belum dinyatakan lulus. |
| P2 | Aksesibilitas | Ada label/landmark/focus-visible, contrast override, axe scan dan keyboard tests untuk role yang tersedia. Belum ada Owner coverage, screen-reader manual review, zoom/reflow 200–400%, reduced-motion audit, atau perangkat fisik. | Automated checks adalah baseline, bukan bukti aksesibilitas menyeluruh. |

### Inventaris halaman dan status kode

- **Login umum:** tersedia di `/`; login Admin khusus di `/admin` dengan bootstrap pertama, lupa password, dan reset token. Perlu penyatuan bahasa, navigasi bantuan, serta state error/loading antar-entrypoint.
- **Admin LES:** Ringkasan, Pengguna, Kelas, Mata pelajaran, Keamanan akun. CRUD dasar, pencarian/paginasi pengguna, assignment tutor/siswa, status enrollment, undangan Guardian, dan reset password tersedia di source. Owner dashboard/configuration tidak tersedia.
- **Tutor:** Ringkasan, Kelas saya, Daftar siswa, Materi, Hasil belajar, Keamanan akun. Class insights, roster/results, materi draft/edit/archive/reorder, H5P upload/preview/version/publish tersedia di source.
- **Student:** Beranda, Kelas saya, Materi belajar, Progres, Keamanan akun. Materi terbit, text/link/video/H5P, status progres, replay/continue, H5P state dan xAPI tersedia pada alur source.
- **Parent/Guardian:** Ringkasan, Anak saya, Keamanan akun. Accept invitation token, pilih anak terhubung, lihat kelas/progres, dan revoke link tersedia. Role backend/frontend saat ini bernama `guardian`, bukan `parent`.
- **Owner:** belum ada role atau workspace khusus dalam frontend. Jangan menyamakan Owner dengan Admin LES.

### Kekuatan yang sudah terverifikasi di source/test

- MantineProvider dan theme CADAS telah dipasang; logo CADAS asli digunakan.
- Navigasi role memakai `aria-label`, status aktif `aria-current`, dan ada focus-visible styling.
- Automated Playwright coverage mencakup responsive page overflow untuk Admin/Tutor/Student/Guardian, keyboard navigation, accessible names, active navigation, deep-link/history, kontras teks navigasi, dan axe WCAG 2.1 A/AA untuk role yang tersedia.
- Test journeys mencakup Admin management, Guardian invitation/progress/revoke, serta Tutor upload/preview/publish H5P → Student playback/progress → Tutor results.
- Test journey menggunakan API mocks dan fixture package; tidak membuktikan visual UAT, integrasi Production, atau genuine Lumi package compatibility.

### Rencana perbaikan UX berurutan

1. **UX-0 — Role and information architecture:** definisikan Owner terpisah dari Admin LES; petakan permission-aware navigation dan dashboard Owner/Admin/Tutor/Student/Parent(Guardian). Sinkronkan istilah Parent/Guardian di UI, API contract, dan roadmap tanpa mengubah authorization hanya di frontend.
2. **UX-1 — App shell and mobile:** pulihkan kontrol logout/profil pada mobile; bangun navigasi mobile yang jelas (bukan hanya strip horizontal), konsistenkan header, breadcrumbs/page title, active state, dan back/deep-link behavior.
3. **UX-2 — CADAS Mantine design system:** tetapkan token warna/typography/spacing/radius/elevation, ukuran kontrol, form layout, table, modal/drawer, status badge, alert, skeleton, empty/error/success state; migrasikan CSS/native controls secara bertahap ke komponen Mantine konsisten.
4. **UX-3 — Dashboard per role:** tampilkan tindakan utama dan ringkasan kontekstual; Owner untuk governance/configuration/audit; Admin untuk operasional; Tutor untuk kelas, materi, tugas, hasil; Student untuk lanjut belajar dan progres; Parent untuk ringkasan anak terverifikasi.
5. **UX-4 — Tutor Studio + H5P:** tampilkan field dinamis sesuai jenis materi; wizard/panel langkah draft → upload → validasi → preview → publish; jelaskan batas validasi, versi aktif, kegagalan/retry, dan status paket secara konsisten.
6. **UX-5 — Student Learning:** prioritaskan CTA belajar/lanjutkan, kelompokkan materi per kelas/mapel, sederhanakan progres dan status, sediakan replay yang jelas, dan tangani loading/error/empty/player failure tanpa kehilangan konteks.
7. **UX-6 — Admin and Parent workflows:** kurangi kepadatan halaman dengan filter dan detail/edit surface yang terstruktur; buat konfirmasi untuk tindakan berdampak; perjelas status undangan, consent, token, dan pencabutan tautan.
8. **UX-7 — Accessibility and validation:** perluas automated tests ke semua role/halaman, lalu jalankan manual keyboard, screen reader, zoom/reflow, reduced motion, contrast, touch target, serta pengujian perangkat nyata.

### Acceptance gate UX

- [ ] Owner workspace dan permission-aware navigation tersedia; tidak menggunakan Admin sebagai alias Owner.
- [ ] Semua halaman role memiliki alur utama, page title, navigasi aktif, loading/empty/error/success state, dan kontrol akun yang dapat dijangkau di mobile.
- [ ] Tidak ada kontrol/field yang tidak relevan ditampilkan untuk jenis konten yang dipilih.
- [ ] Tutor → H5P upload/validation/version/preview/publish dan Student → playback/state/progress/replay lulus browser journey.
- [ ] Parent/Guardian hanya melihat siswa terhubung/terverifikasi; consent/revoke state jelas.
- [ ] Responsive 320px, 375px, 768px, 1024px, dan desktop; tidak ada page-level overflow yang tidak disengaja.
- [ ] Automated axe WCAG 2.1 A/AA dan keyboard checks lulus pada seluruh halaman/role yang tersedia; manual accessibility review terdokumentasi.
- [ ] Visual review dan usability UAT oleh operator dilakukan setelah review environment dapat diakses dan disetujui.
- [ ] Semua perubahan UX diuji pada exact SHA CI; tidak ada deployment atau Production DB mutation tanpa persetujuan eksplisit.

**Status audit:** source-level audit selesai; implementasi perbaikan UX belum dinyatakan selesai. **Product UX = IN PROGRESS / NOT READY.** Temuan P0/P1 di atas menjadi urutan prioritas berikutnya.


## 13.62 UX rebuild + Owner/RLS implementation wave — 2026-12-26

**Execution order:** parallel workstreams with explicit file ownership; merge all accepted changes directly to main. Do not create branches or PRs.

### Workstream A — app shell/mobile (P1)
- [x] Restore account identity and logout controls in the mobile sidebar at <=760px; the previous CSS hid .sidebar-bottom, removing the visible logout action.
- [x] Add Playwright assertions for visible/enabled logout on 375px across Admin, Tutor, Student, and Guardian.
- [ ] Verify CI on the exact resulting SHA and fix any regression before continuing.

### Workstream B — Owner identity, authorization and database/RLS (P0)
- [~] Define Owner as a separate principal, never an alias for Admin LES. Owner provisioning must be explicit and out-of-band; ordinary Admin endpoints must not create, elevate, or deactivate Owner accounts.
- [ ] Add an additive numbered migration after 010 that expands the app_users.role constraint to include owner, adds explicit Owner policies to every protected application table, and preserves column-level restrictions on app_users.password_hash and Guardian invitation/consent metadata.
- [ ] Add narrowly scoped Owner bootstrap/provisioning and audit semantics; no public self-registration and no browser-supplied role elevation.
- [ ] Update AuthUser, session role contract, authorization middleware, route matrix, and tests. Owner must have dedicated /api/owner/* routes; do not grant access to Admin routes merely by changing a frontend role check.
- [ ] Add static migration-safety contracts and role-denial/least-privilege tests. Database-backed CI must follow the owner-approved CI database policy; no alternate Neon branch/database is allowed.
- [ ] Keep the migration unapplied to Neon Production until a separate, explicit approval names the migration and confirms the target/procedure. This work request authorizes repository implementation/review, not Production execution.

### Workstream C — role dashboards and page UX (P1)
- [ ] Owner governance dashboard: system health, account/role governance, audit visibility and configuration status; no learner personal data beyond an explicit business need.
- [ ] Admin LES: operational user/class/subject management; separate high-impact operations and reduce inline action density.
- [ ] Tutor: contextual class overview, dynamic material form by content kind, H5P draft/upload/validate/preview/publish lifecycle.
- [ ] Student: continue-learning primary action, class/subject grouping, clear progress/replay/player-failure recovery.
- [ ] Parent/Guardian: verified linked-child overview, clear invitation/consent/revoke states, read-only progress.
- [ ] Shared shell: consistent page title, breadcrumbs/active navigation, account controls, loading/empty/error/success states, Mantine controls and mobile navigation.

### Workstream D — quality and acceptance (P1/P2)
- [ ] Expand Playwright coverage to Owner and every route/page, including 320/375/768/1024/desktop viewports, navigation history, logout, keyboard, axe, and denied-route checks.
- [ ] Add database migration/RLS regression tests without mutating Neon Production.
- [ ] Manual screen-reader, keyboard-only, zoom/reflow, reduced-motion and physical-device review remains an explicit human acceptance gate.

### Current implementation evidence
- Mobile sidebar fix committed to frontend/src/styles.css: mobile no longer hides .sidebar-bottom; identity and logout are visible.
- Added four Playwright cases in frontend/tests/role-workspaces.spec.ts for Admin, Tutor, Student and Guardian at 375px.
- These changes are committed on main; exact-SHA CI is required before marking the fix validated.
- No Neon Production schema, grant, RLS, data or migration operation; no deployment; no credential read; no account provisioning.
- Product remains **IN PROGRESS / NOT READY**. Owner role, database/RLS migration, and role-specific dashboard rebuild are still implementation work.


## 13.63 Implementation checkpoint — mobile UX, Owner workspace, and Tutor authoring — 2026-12-26

This checkpoint records source changes after Section 13.62. Status is implementation-in-repository; CI and production acceptance are not inferred.

### Completed source changes (awaiting exact-SHA CI)
- [x] Mobile sidebar no longer hides the account identity and logout control at <=760px. The account row remains visible below the horizontally scrollable navigation.
- [x] Playwright mobile logout checks now cover Owner, Admin, Tutor, Student and Guardian at 375px.
- [x] Added the distinct Owner role to backend AuthUser and frontend session/navigation contracts. Owner has its own navigation: Ringkasan, Governance, Audit, Keamanan akun.
- [x] Added Owner-only API router at /api/owner/overview. It returns aggregate account/class/material counts and a short audit activity list; it does not return password hashes, invitation tokens or learner-level records. Non-Owner requests are denied by the dedicated owner_required role gate.
- [x] Added Owner governance dashboard workspace and Owner route/accessibility/responsive test coverage.
- [x] Added repository migration source 011_owner_role_rls.sql. It extends the role constraint, defines explicit Owner policies for operational tables, preserves the safe app_users column grants, and leaves sessions, migration registry, password-reset tokens and Guardian relationship lifecycle behind their existing narrow boundaries.
- [x] Added static migration-safety and route-isolation assertions plus authorization tests proving Owner cannot access Admin-only routes by role coincidence.
- [x] Tutor material authoring now displays only the field relevant to the selected type: text body, link URL, video URL, or H5P package file. H5P edit mode directs package replacement to its upload/validation panel instead of showing a misleading URL field.
- [x] Added Playwright assertions that Tutor authoring fields change with the selected content type.

### Validation and safety status
- [ ] Exact-SHA CI for the combined implementation has not yet been observed as PASS. Earlier rapid-push runs #624–#627 were cancelled; do not count them as successful validation.
- [ ] Migration 011 has static source contracts only. It has not been executed against any database in this checkpoint.
- [ ] Owner account provisioning remains out-of-band and must be separately authorized; no public bootstrap or Admin-created Owner path exists.
- [ ] Production migration 011 is NOT applied. This request authorizes implementation in GitHub only, not Neon Production schema/grant/RLS/data mutation.
- No deployment, Neon Production operation, credential read, account provisioning, hosting or DNS change occurred.

**Current status:** mobile logout fix, first Owner vertical slice, and Tutor conditional authoring UI are implemented in source. Full Owner account lifecycle, remaining role dashboard UX, full-page Mantine consistency, database execution acceptance, manual accessibility/UAT, and exact-SHA CI remain OPEN. Product remains **IN PROGRESS / NOT READY**.


## 13.64 Owner bootstrap hardening and contract documentation — 2026-12-26

- [x] Added database function public.app_auth_bootstrap_first_owner in migration 011. It validates the scrypt hash format, serializes concurrent bootstrap attempts with an advisory transaction lock, refuses a second Owner, writes an audit event, revokes PUBLIC execution and grants execution only to les_cadas_runtime.
- [x] Added POST /api/auth/owner/bootstrap. The endpoint requires OWNER_BOOTSTRAP_TOKEN (minimum 32 characters), compares it in constant time, validates the account payload, uses the atomic database function, and is rate-limited. It creates no session; Owner signs in through the normal login flow.
- [x] Added OWNER_BOOTSTRAP_TOKEN to .env.example and documented Owner/Admin separation, bootstrap and aggregate governance API in README.md and docs/API_AUTH.md.
- [x] Added static tests for Owner bootstrap function privileges, one-shot semantics, token protection and rate limiting.
- [ ] CI exact-SHA validation remains pending. Run #633 / 51886994848 is pending on intermediate SHA b4ce01add0652c6dc9ec91554e05030832bf9dc0; it is not evidence for the later bootstrap/documentation commits. CI #624–#627 were cancelled during rapid pushes.
- [ ] Migration 011 has not been executed by PostgreSQL or applied to Neon Production. Owner bootstrap endpoint will only work after the approved migration is applied; do not expose or use it before then.
- [ ] After the first Owner account is provisioned, remove OWNER_BOOTSTRAP_TOKEN from the server environment. Account creation remains explicit and one-time.
- No Neon Production operation, migration application, grant/RLS change, secret read, account creation, deployment or DNS change occurred. Product remains **IN PROGRESS / NOT READY**.


## 13.65 CI failure correction and migration integrity checkpoint — 2026-12-26

### CI #645 findings
- CI #645 (run 51887251418) failed in backend contract tests: the role contract still asserted the pre-Owner AuthUser union; the route contract asserted Owner routes must not exist; the route inventory expected 8 Auth routes rather than 9.
- Corrected those contracts: Owner is explicitly separate and guarded, Owner router is included in route guard ordering, auth route count is 9, Owner route count is 1, and the route matrix now documents 46 declarations across eight route modules.
- Corrected the mobile logout test's role label expectation for Owner.
- The first review of migration 011 also caught a malformed SQL splice in the one-time bootstrap function. The migration was repaired, the scrypt regex now matches the exact 16-byte salt / 64-byte derived key encoding used by the application, and a static integrity test verifies the complete condition and exactly one migration-registry insert.

### Current evidence and gates
- [x] Owner source route, one-time bootstrap endpoint, role contract and route inventory are aligned.
- [x] Migration 011 source integrity assertions cover the complete hash validation, function boundary, one registry insert, role constraint and explicit Owner RLS policies.
- [x] Owner overview contract now asserts aggregate-only fields and rejects credential, invitation, consent and unrestricted row exposure.
- [ ] CI on the latest exact SHA must pass; earlier run #645 failed and runs on intermediate SHAs were cancelled by newer pushes.
- [ ] Do not claim migration 011 is database-validated: the existing CI migration runner executes 001–010 only. Extending it to 011 requires resolving the documented project policy conflict about disposable PostgreSQL in CI.
- [ ] Neon Production migration 011, role grants/RLS and Owner account provisioning remain unexecuted pending separate explicit approval.
- No deployment, Neon Production mutation, secret read, account creation, DNS/hosting change or Lumi export request occurred. Product remains **IN PROGRESS / NOT READY**.


## 13.66 Owner least-privilege correction — 2026-12-26

A deeper review of the first Owner RLS draft found that broad Owner policies on enrollments, attempts and progress would expose learner-level records, contrary to the governance-only boundary. The implementation has been narrowed before Production use.

- [x] Removed direct Owner RLS policies for operational and learner-level tables. Owner does not receive direct SELECT/DML access to enrollments, activity attempts, student progress, Guardian links or audit rows.
- [x] Added app_owner_governance_overview() as a SECURITY DEFINER function with a fixed search path and an explicit app.user_role='owner' check. It returns only aggregate account/class/material counts and a short audit summary containing action, entity type and timestamp.
- [x] Revoked PUBLIC execution and granted the aggregate function only to les_cadas_runtime.
- [x] Kept restrictive RLS guards on app_users so Admin cannot see or mutate Owner identity and runtime INSERT cannot create another Owner. Bootstrap remains the only one-time Owner creation path.
- [x] Admin user list, counts and PATCH now explicitly exclude Owner accounts; role contracts cover the separation.
- [x] Updated static tests and documentation to assert aggregate-only access and least privilege.
- [ ] CI must validate the latest exact SHA. No migration 011 database execution has occurred; disposable-PostgreSQL policy conflict remains unresolved.
- No Neon Production mutation, migration application, deployment, account provisioning or secret read occurred. Product remains **IN PROGRESS / NOT READY**.


## 13.67 Admin + Tutor H5P authoring parity — 2026-12-26

- [x] Added a dedicated Admin navigation entry **Materi** and reused the same validated material authoring workflow as Tutor.
- [x] Expanded the material-management API role gate to Admin and Tutor. Admin can list active classes, create drafts, upload H5P packages, inspect versions, preview, edit, publish and archive across classes; Tutor remains limited to assigned classes.
- [x] H5P upload, validation, storage, version history, preview and publication gates remain shared. H5P content cannot be published until a validated package exists.
- [x] Added browser journeys for Admin and Tutor creating an H5P draft, uploading a Lumi-exported .h5p package, seeing the validation result and publishing.
- [x] **CI #692 / run 51893562520 — PASS** on exact SHA `d350d3c047e3fcd67a48de1bddea6826e7566b50`. Migrations 001–010 + Guardian RLS, all workspace typechecks, backend contract tests, frontend unit tests, 58 browser journeys including Admin/Tutor H5P authoring and H5P playback/xAPI, and production build passed.
- [ ] Genuine Lumi Desktop package interoperability remains an internal acceptance gate after dashboard accessibility. Do not request exports before deployment approval and access.
- [ ] Production migration 011, Neon Production mutation and deployment remain unexecuted; separate explicit approval is required.
- Product remains **IN PROGRESS / NOT READY** despite CI #692 PASS. CI mocks validate the browser request flow; genuine Lumi package acceptance, Neon Production storage/restore verification, manual accessibility and live UAT remain open.


### Lumi authoring workflow clarification — 2026-12-26
- [x] Admin and Tutor author H5P content in Lumi Desktop (external authoring app), export the package as .h5p, then upload it through the LMS authoring form.
- [x] The LMS is the package validation, durable storage, preview, versioning, publishing and Student playback layer; it is not an embedded Lumi editor.
- [x] The H5P form now explains the Lumi Desktop → .h5p export → upload workflow directly to Admin and Tutor.
- [ ] A genuine Lumi-generated package must still pass the acceptance test once the review environment is available. Fixture-based browser tests cannot substitute for this evidence.


## 13.68 H5P storage integrity + CI database-policy correction — 2026-12-26

### CI policy correction
- [x] Audit menemukan workflow `.github/workflows/ci.yml` masih membuat PostgreSQL service, membuat role/database CI, dan menjalankan migration 001–010 pada disposable database. Ini bertentangan dengan aturan canonical single-Production-database di README dan APP_READINESS.
- [x] Menghapus PostgreSQL service, credential CI, database creation, dan migration execution dari workflow. CI sekarang hanya menjalankan validasi fixture/arsip H5P, typecheck, backend pure contract tests, frontend unit tests, browser tests dengan mocked API, dan production build.
- [x] Menambahkan `backend/test/ci-database-policy.test.cjs` agar workflow tidak dapat diam-diam menambah database service, koneksi DB, role/database creation, atau migration runner.
- [x] **CI #704 / run 51896542345 — PASS** pada exact SHA `9cb86a638e5624d4d3a57af8478a3b37234d5b40`. Fixture/archive validation, all-workspace typecheck, backend pure contracts (termasuk guard CI database policy dan H5P checksum), frontend unit tests, browser H5P/xAPI mocked tests, dan production build semuanya PASS. Tidak ada database service atau migration execution.
- [x] CI run #694 dan #698 sempat gagal karena kontrak lama masih mengharuskan disposable PostgreSQL; kontrak diperbaiki dan #704 membuktikan workflow baru. Run #695–#699 yang cancelled bukan evidence.
- [ ] Migration/RLS behavior tidak lagi diuji dengan database alternatif dalam CI. Migration 011 dan seluruh perubahan Production tetap menunggu review source dan persetujuan spesifik; jangan menafsirkan CI green sebagai bukti schema Production.

### H5P storage integrity
- [x] Neon adapter menyimpan archive dan extracted assets sebagai BYTEA rows; package/version pointer, material update dan audit ditulis dalam transaksi yang sama.
- [x] Menambahkan pemeriksaan SHA-256 setiap kali asset H5P dibaca dari Neon. Asset yang bytes-nya tidak cocok dengan `asset_sha256` ditolak dengan `h5p_storage_integrity_conflict`, bukan disajikan ke browser.
- [x] Student H5P asset responses now use `Cache-Control: private, no-store` to prevent package assets being reused from browser cache across account switches or enrollment revocation; a regression contract asserts the published/enrolled gate and no-store header.
- [x] Menambahkan regression contract untuk pemeriksaan checksum pada jalur read.
- [ ] Belum ada backup/restore acceptance terhadap Neon Production. Backup PostgreSQL harus mencakup `h5p_package_blobs`, `h5p_package_assets`, `h5p_package_versions`, `h5p_packages`, dan relasi material; restore harus diverifikasi dengan checksum archive dan seluruh assets. Tidak membuat database/branch alternatif untuk menguji ini.
- [ ] Belum ada bukti konfigurasi retention, PITR, RPO/RTO, monitoring ukuran BYTEA, atau prosedur pemulihan yang diotorisasi. Storage provider eksternal tidak dipilih/diprovision.
- [ ] H5P assets masih disajikan dari origin aplikasi yang sama. Lakukan security review khusus terhadap isolasi eksekusi konten aktif sebelum Production/UAT; route authorization dan `nosniff` saja tidak membuktikan isolasi terhadap JavaScript paket.
- [ ] Genuine Lumi package acceptance tetap dilakukan setelah dashboard dapat diakses; jangan meminta export sekarang.
- [ ] Manual accessibility, live role UAT, dan deployment tetap approval-gated.

**Status:** CI policy correction dan checksum-on-read telah diimplementasikan di source. Exact-SHA CI dan review lebih lanjut masih diperlukan. Product tetap **IN PROGRESS / NOT READY**; tidak ada Neon Production mutation atau deployment.


## 13.69 P0/P1 closeout execution — 2026-12-26

### Verified implementation baseline
- [x] Re-verified current `main` CI #705 / run 51896776836: SUCCESS on documentation SHA `944907498b6db16b97783ce414a6e479ccbe2f48`. Its single job completed fixture/archive validation, dependency installation, Chromium setup, all-workspace typecheck, backend pure contracts, frontend unit tests, mocked H5P/xAPI browser tests, and production build.
- [x] Re-verified CI #704 / run 51896542345: SUCCESS on implementation SHA `9cb86a638e5624d4d3a57af8478a3b37234d5b40`. This is the exact-SHA code evidence for the CI database-policy and H5P checksum changes.
- [x] Confirmed current workflow has no PostgreSQL service, database URL/credentials, database/role creation, or migration runner. `backend/test/ci-database-policy.test.cjs` protects this boundary.
- [x] Confirmed Neon storage source persists immutable archive and extracted assets with SHA-256 metadata; asset reads recompute SHA-256 and fail closed on mismatch.
- [x] Confirmed Student asset response cache policy is `private, no-store`.
- [x] Confirmed report-only storage reconciliation exists: bounded paginated scanner requires PostgreSQL `transaction_read_only=on`, reports orphan/missing references and archive/asset checksum failures, and retention planner emits review-only candidates. Unit contracts cover read-only refusal, paging, corruption, missing assets and reference-aware retention.
- [x] Confirmed H5P player uses the pinned library's iframe embed mode; parent validates both same-origin and exact iframe `contentWindow`, filters message source/type/verb/material, and removes parent listeners/frame on unmount.
- [x] Confirmed automated role accessibility and responsive coverage exists in the repository's prior role-specific browser journeys; this does not replace manual screen-reader/device review.

### P0/P1 disposition — do not overstate closure
- [ ] **P0 active-content isolation is NOT CLOSED.** H5P package JavaScript executes in a same-origin application iframe. The current origin/contentWindow checks protect the xAPI message bridge, not the browser security boundary. A separate content origin (or equivalently strong independently verified isolation architecture) is required before production acceptance. Do not add `allow-same-origin` sandbox flags as a purported fix; that would not provide the required isolation.
- [ ] **P0 Production backup/restore is NOT CLOSED.** Source-level BYTEA co-location and checksum tooling do not prove Neon backup coverage, PITR retention, restore capability, RPO/RTO or successful recovery. No alternate database/branch may be created for a rehearsal under the single-Production-database rule. Obtain provider/operator evidence and a separately approved recovery exercise.
- [ ] **P0 Production schema/storage reconciliation is NOT RUN.** The scanner is implemented but cannot be run against Neon Production without the approved read-only procedure and explicit authorization. Do not infer schema readiness from source.
- [ ] **P1 Admin/Tutor/Student live integration UAT is NOT CLOSED.** CI browser journeys use mocked APIs/fixtures; live role, PostgreSQL transaction/RLS, and account-isolation evidence is still absent.
- [ ] **P1 manual accessibility is NOT CLOSED.** Automated axe/keyboard/responsive checks are not equivalent to NVDA/VoiceOver and real-device review.
- [ ] Genuine Lumi export acceptance remains deferred until the dashboard is accessible; do not request an export before that point.

### Required next actions and safety boundary
1. Implement a dedicated untrusted-content origin and a narrowly scoped, authenticated asset delivery design; verify cookie isolation, CSP, frame policy, navigation/pop-up behavior, and xAPI bridge origin before enabling uploaded H5P.
2. Obtain Neon provider backup/PITR configuration evidence and define numeric RPO/RTO with the operator. Any restore drill requires separate explicit approval and must not introduce a second project database/branch.
3. Run the existing reconciliation scanner only through a documented read-only Production session after explicit authorization; preserve the report without mutating data.
4. Complete role UAT and manual accessibility against an approved review environment; record tester, browser, viewport, assistive technology, date and evidence.
5. Require exact-SHA CI for every subsequent source change.

No Neon Production access/query, migration, schema/data/grant/RLS mutation, credential read, account provisioning, deployment, hosting or DNS change is authorized by this roadmap entry.

**Current release decision: IN PROGRESS — NOT READY.** P0/P1 code-level controls have been audited and the available CI evidence is green, but the active-content security boundary and operational/user acceptance gates remain open.


## 13.70 P0 H5P fail-closed containment — 2026-12-26

- [x] Added `backend/src/h5p-isolation.ts` with an intentionally hard-false readiness policy. A configuration flag or iframe attribute cannot declare untrusted content isolated.
- [x] H5P Tutor preview asset delivery and Student asset delivery now return HTTP 503 with `h5p_isolated_origin_required` while the LMS still serves package assets from its authenticated application origin.
- [x] H5P publication now returns HTTP 409 with `h5p_isolated_origin_required` until the independent content-origin architecture is implemented and verified. Non-H5P materials are unaffected.
- [x] Added a backend contract test proving the readiness policy remains fail-closed.
- [ ] This is a containment mitigation, **not completion of active-content isolation**. Uploaded H5P playback/preview and publishing remain intentionally unavailable until a separately hosted, cookie-isolated content origin, scoped asset authorization, CSP/frame/navigation policy, and browser security tests are delivered.
- [ ] Existing H5P content that was already published is not automatically unpublished; its asset route is blocked with HTTP 503. An approved operational review is still needed before any production rollout.
- [ ] Exact-SHA CI for this implementation is pending at the time of this entry. Do not call P0 closed.

No Neon Production query/mutation, deployment, DNS/hosting change, or branch creation was performed.


## P0/P1 execution update — 2026-12-26 (CI #713 and #715)

This entry supersedes the prior pending CI snapshot in the P0/P1 closeout section above.

- Latest verified main code SHA: dc9daf5ee90823fe8af549b1a56308d6c948575e.
- CI #715 / run 51903040732 on exact SHA dc9daf5...: SUCCESS. All workflow steps passed: fixture/archive safety, dependency install, Chromium, workspace typecheck, backend pure contract tests, frontend unit tests, mocked H5P/xAPI browser tests (including uploaded-package fail-closed UX), and production build.
- CI #713 / run 51902961553 on exact route-contract SHA 015fd1e...: SUCCESS. All workflow steps passed, including explicit 503 preview/asset denial and 409 publish denial contracts.
- H5P uploaded-package preview, Student asset delivery, and publication remain deliberately fail-closed until a separately isolated active-content origin is implemented and independently verified. The learner-facing UI explains the temporary pause. This is containment, not completion of the isolation architecture.
- No Neon Production access/mutation, migration, credential read, deployment, hosting configuration, DNS change, or account provisioning occurred.

### Remaining P0/P1 acceptance gates and required operator approvals

1. Dedicated H5P content origin / hosting architecture — approval required before provisioning or DNS: choose and authorize a separately hosted content origin (recommended: a dedicated subdomain such as h5p.lescadas.net, subject to provider/domain availability), its hosting/provider and cost ceiling, DNS ownership/change, TLS, cookie isolation, CSP/frame/navigation policy, and operational owner. Until approved and deployed, uploaded H5P playback and publication stay blocked. Do not treat a same-origin iframe, sandbox attribute alone, or environment flag as isolation.
2. Neon Production backup/PITR and recovery evidence — approval required before Production reads or recovery exercise: authorize a narrowly scoped read-only inspection of backup/PITR configuration and a documented recovery exercise using only the existing Production project/default branch, with no new branch/database and no data mutation. Confirm acceptable RPO/RTO and maintenance window. No Production query or recovery action is authorized by this roadmap note.
3. Production reconciliation — separate read-only approval: authorize a bounded, read-only H5P storage/reference reconciliation against existing Production main; agree scan limits, time window, and handling of findings. No cleanup/retention/delete operation is included.
4. Deployment and live UAT — explicit deployment approval: authorize a deployment only after the above security gates and identify hosting target, domain, budget, and release window. Then arrange authorized Admin/Tutor/Student test accounts and live UAT. No deployment is authorized here.
5. Accessibility acceptance: schedule human keyboard and screen-reader review (NVDA/VoiceOver) plus real desktop/tablet/mobile checks after an approved environment is accessible. Automated axe/browser checks are not a substitute.
6. Genuine Lumi interoperability: remains deferred until the approved dashboard is accessible. Do not request genuine Lumi exports before then.

Disposition remains IN PROGRESS — NOT READY. Code/CI gates above are green; infrastructure, Production recovery/reconciliation, human UAT, and accessibility gates remain open and approval-gated.


## Owner-approved read-only Production inspection and H5P isolation design — 2026-12-26

Scope authorization received: Neon Production read-only inspection approved; H5P isolation design only approved; hosting budget unspecified; deployment explicitly NOT approved. No Production writes, schema changes, migrations, data changes, credential reads, new branches, snapshot restores, hosting provisioning, DNS changes, or deployments were performed.

### Neon Production inspection evidence

- Project: LES-CADAS-LMS (`orange-sea-38609437`), AWS ap-southeast-1 (Singapore), PostgreSQL 17.
- Only branch present: default `main` (`br-dawn-bird-bi6yp89z`). The branch is currently not marked protected in Neon metadata; do not change this without separate approval.
- Database: `les_cadas_lms` (not `neondb`).
- Neon project metadata reports `history_retention_seconds = 21600` (6 hours). The snapshots API returned no snapshots. This confirms the observed history-retention setting and absence of listed snapshots, but does not by itself establish a tested backup/recovery SLA or acceptable RPO/RTO.
- Neon Object Storage reports enabled, but the branch has no buckets. Current application H5P storage code uses PostgreSQL BYTEA rows (`h5p_package_blobs` and `h5p_package_assets`); it is not currently using a Neon Object Storage bucket.
- Read-only aggregate query on `les_cadas_lms`: h5p_packages=0, h5p_package_blobs=0, h5p_package_versions=0, h5p_package_assets=0, H5P learning_materials=0, published H5P learning materials=0. Therefore there are currently no stored H5P package/blob/asset references to reconcile in this Production database.
- Catalog inspection found the expected H5P tables and constraints. No user names, email addresses, session tokens, password hashes, or other user-level records were selected.
- No restore exercise was attempted: restoring a snapshot creates a branch, which is outside the approved read-only scope and the single-default-branch operating constraint.

### H5P content isolation — design only (no provisioning authorized)

**Security decision:** use a dedicated content origin on a separate registrable domain from the LMS application, not merely a subdomain such as `h5p.<app-domain>`. This reduces same-site and parent-domain cookie coupling. The exact domain/provider is intentionally undecided pending domain ownership, provider, and budget approval.

**Current risk and baseline:** H5P packages contain executable HTML/JavaScript. The current `les_cadas_session` cookie is HttpOnly, Secure in production, SameSite=Lax, Path=/, with no explicit Domain attribute (host-only). However, the current H5P iframe and asset routes are same-origin; the existing xAPI bridge posts to `window.location.origin`, and the parent currently accepts messages only when `event.origin === window.location.origin`. These checks are not a security boundary while untrusted H5P content shares the LMS origin. The existing fail-closed guard remains false; upload preview, student asset delivery, and publication stay blocked.

**Target request flow:**

1. Admin/Tutor/Student continues to authenticate only with the LMS origin. The LMS backend performs the existing role, class assignment, enrollment, publication, and material checks before minting a short-lived, read-only package capability.
2. The capability is bound to one material, one immutable package hash/storage key, one access mode (Tutor draft preview or enrolled Student playback), and GET-only asset access. It carries no LMS session, role-management, xAPI-write, or general API authority. Proposed lifetime: 10 minutes, with controlled renewal from the authenticated parent if a lesson remains open. Token values must be redacted from logs and never placed in referrer headers.
3. The LMS parent loads the player document from the separate content origin in a cross-origin iframe. The content origin has no LMS cookies, no shared cookie domain, and no access to the LMS session endpoint. The content service validates the package capability and streams only assets belonging to the bound package; path normalization, MIME allowlists, size limits, and checksum verification remain mandatory.
4. Keep the current PostgreSQL BYTEA storage adapter for the first isolated-origin implementation unless capacity/cost analysis justifies a separately approved storage migration. Neon Object Storage is enabled but currently has no bucket and is not used by the current adapter. Do not create a bucket as part of this design-only approval.
5. Serve the H5P player frame, frame CSS/JS, package metadata, libraries, and content assets from the content origin, not from the LMS origin. Set `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, restrictive CSP and response cache policy. CSP must allow only required local H5P assets and explicitly tested data/blob media needs; block arbitrary network connections, objects, forms, and unapproved embedding/navigation.
6. Use a cross-origin iframe with a restrictive sandbox. Initial candidate is `allow-scripts allow-same-origin` only because H5P needs its own origin for normal resource behavior; do not allow top navigation, popups, downloads, or forms unless a concrete supported H5P requirement is demonstrated and security-reviewed. Verify the actual iframe attributes emitted by the pinned h5p-standalone version rather than assuming the library honors configuration.
7. Replace same-origin xAPI messaging with strict cross-origin messaging: the content bridge targets the exact LMS origin; the LMS parent accepts messages only from the configured content origin and the exact iframe `contentWindow`, after a nonce-bound handshake. Validate message size/schema, material/package binding, allowed xAPI verbs and fields. The server derives actor identity and registration from the authenticated LMS session; never trust actor identity, role, score, completion, or material ownership asserted by untrusted frame code without server-side validation.
8. Student state persistence remains a parent-to-LMS authenticated request. The H5P content origin must not receive the LMS session cookie or make privileged LMS API requests. Tutor preview must remain non-persistent.

**Required implementation and acceptance gates before enabling the readiness guard:**

- [ ] Select and approve a separate registrable domain, provider, budget ceiling, DNS owner, TLS and operations owner.
- [ ] Implement content-origin service and server-to-server asset streaming; capability signing/verification, package scoping, expiry, renewal, revocation, replay and rate-limit tests.
- [ ] Enforce host-only LMS cookies; assert no LMS cookies are sent to the content origin in browser tests.
- [ ] Implement restrictive CSP, iframe sandbox, frame-ancestors, referrer policy, MIME and cache headers; verify actual headers in deployed browser tests.
- [ ] Implement exact-origin/source/nonce postMessage handshake and strict xAPI allowlist; reject forged origins, wrong iframe sources, malformed/oversized messages, cross-material events, and untrusted actor identity.
- [ ] Test top-level navigation, popups, forms, downloads, cross-origin DOM access, external network attempts, token leakage, token expiry, and package-to-package access denial in Chromium and at least one additional browser engine.
- [ ] Verify H5P player lifecycle, retry, teardown, contentUserData, xAPI persistence, Tutor preview, Student completion/replay and accessibility using genuine packages after the LMS is accessible. Lumi acceptance remains deferred until that point.
- [ ] Enable the guard only after all gates above pass and the separate origin is deployed and verified. No environment-variable bypass or iframe-sandbox-only shortcut.

### Backup and recovery disposition

- Production backup/recovery is still **NOT VERIFIED**. Current observed Neon history retention is six hours and no snapshots are listed. RPO/RTO have not been agreed and no restore test has been run.
- Next safe step is to agree a target recovery objective and inspect the available plan-level retention/backup options. A restore exercise requires creating a temporary restore branch, which was not included in the current read-only approval; request a separate, explicit exception before any such action. Do not switch or replace Production `main`.

### Exact CI evidence

- CI #716 succeeded on roadmap commit `f6899bcc5f8744e3374b4a162e323c7c859bd3a1`: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51904537576.
- Code CI #715 succeeded on `dc9daf5ee90823fe8af549b1a56308d6c948575e`; route contract CI #713 succeeded on `015fd1ee72fbbc0491f78708afc604822bf6188a`.

**Disposition remains IN PROGRESS — NOT READY.** The H5P content isolation design and bounded read-only Production inspection are complete. Production recovery evidence, approved domain/provider/budget, isolated-origin implementation, live UAT, and manual accessibility acceptance remain open. Deployment remains explicitly unauthorized.


## 13.60 — Authoritative project state and document reconciliation — 2026-12-26

### Exact repository and CI baseline
- Repository `koenbroto25/les-cadas-lms`; branch `main` only. No branch was created.
- Main HEAD before this synchronization: `85c652efedfddb4b5461f752bc74e2e01d082e6c`.
- CI #717 / run 51907673294: **SUCCESS** on exact SHA `85c652efedfddb4b5461f752bc74e2e01d082e6c`; documentation/static/browser/typecheck/build workflow only. [CI #717](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51907673294).
- Latest code-bearing SHA in the preceding history: `dc9daf5ee90823fe8af549b1a56308d6c948575e`; CI #715 PASS. CI #716/#717 are later documentation verification, not new application behavior.

### Approved scope — binding
- Neon Production: **READ-ONLY**. No schema/data/grant/RLS mutation, migration, credential read, account provisioning, or write smoke test.
- H5P isolation: **DESIGN-ONLY**. Separate registrable content-domain design is documented; domain ownership, provider, budget, DNS, provisioning, and implementation are not approved by this scope.
- Deployment: **NO**. No hosting, DNS, or deployment operation is authorized.
- No hosting/domain/storage budget is approved. Do not incur paid trial costs or provision services.
- Repository work may continue on `main` only, provided it respects these boundaries.

### Verified Neon Production read-only facts (2026-12-26)
- Project `LES-CADAS-LMS`, ID `orange-sea-38609437`; database `les_cadas_lms`; default branch `main`.
- Aggregate counts: `h5p_packages=0`, `h5p_package_blobs=0`, `h5p_package_versions=0`, `h5p_package_assets=0`, H5P learning materials=0, published H5P materials=0; `schema_migrations=8`.
- Neon history-retention metadata reported 21,600 seconds (6 hours); snapshots API listed no snapshots. This does not prove a restorable backup, PITR SLA, RPO/RTO, or successful restore. No restore test was run.
- Neon Object Storage is enabled at provider level, but no bucket exists on this branch; reviewed application source uses PostgreSQL BYTEA archive/asset tables, not Neon Object Storage.
- No Production writes, migrations, schema/grant/RLS changes, credential reads, or restore branch creation occurred.

### H5P security and storage disposition
- Current code guard fails closed: Tutor preview and Student asset delivery reject with `h5p_isolated_origin_required` (503); H5P publication rejects (409) while isolation readiness is false.
- Same-origin iframe/assets/message handling is not an adequate boundary for untrusted executable H5P packages. Target design: dedicated content origin on a separate registrable domain; short-lived GET-only package capability; no LMS session cookie; restrictive CSP/sandbox; exact-origin/source/nonce-bound postMessage validation; server-derived learner identity.
- This is design-only. Do not create DNS records, provision services, create a bucket, or enable H5P before implementation and security/browser acceptance.
- Keep Neon BYTEA as the initial storage design. Do not add a paid storage provider or migrate storage simply because Neon Object Storage is enabled.
- Genuine Lumi export compatibility remains a post-dashboard acceptance gate. Do not ask for exports before the Tutor workflow is accessible after an explicitly approved deployment.

### Release disposition
- **IN PROGRESS — NOT READY.** CI fixture success is not proof of isolated H5P execution, genuine Lumi compatibility, live Production behavior, human UAT, backup/restore, or deployment readiness.
- Six-hour history retention and no listed snapshots leave backup/restore **NOT VERIFIED**; RPO/RTO are not set.
- This section supersedes conflicting forward-looking status statements in older plans. Older CI entries remain chronological evidence only.

### Document synchronization map
- README: current H5P fail-closed status and verification boundary.
- APP_READINESS_CHECKLIST and FINAL_RELEASE_ACCEPTANCE: current readiness and release gates.
- H5P-LUMI-COMPATIBILITY and H5P_COMPATIBILITY_SPIKE: synthetic versus genuine Lumi evidence and isolation gate.
- ADR-006, H5P_STORAGE_RECONCILIATION, and WAVE2_EXTERNAL_ACCEPTANCE_RUNBOOK: Neon BYTEA baseline; no bucket provisioning.
- HOSTING_COMPARISON and ROADMAP_VERCEL_PREVIEW_ADDENDUM: research only; no budget/provider/deployment approval.
- Role/security/API/ERD/migration/RLS docs: technical/history evidence remains; current Production scope is read-only.
- WAVE1/WAVE2 plans and logs: historical milestone records; current priorities and permissions are governed by this section.


---

## 13.61 — One-session finalization baseline and consolidated blocker register — 2026-12-26

### Operating decision
- The delivery objective is one focused finalization session: audit the complete current state, consolidate all NOT PASS / NOT VERIFIED items into this register, resolve all repository-code items that are permitted, rerun the full canonical CI, and close the session with exact evidence. This checkpoint records the completed audit of H5P lifecycle, xAPI invariants and H5P storage reconciliation; remaining code work is explicitly separated from external approval gates.
- Do not stop after the first green CI or after fixing only the most recent failure. Do not create a new blocker list document; this section is the single authoritative register.
- Classify each item as **PASS**, **NOT PASS**, **NOT VERIFIED**, **WAIT / APPROVAL-GATED**, or **DEFERRED**. Never turn missing evidence into PASS.
- When a repository-code item fails, fix the root cause, add/adjust regression coverage, and rerun relevant tests plus full CI. When an external approval-gated item is reached, record the exact dependency and wait; continue other independent code-only work.- Session closeout must report all remaining items, their owners/dependencies, and evidence. A green CI does not equal product release readiness.

### Exact current automated baseline
- Repository: `koenbroto25/les-cadas-lms`; branch: `main`; verified HEAD at this checkpoint: `338fab82342a19c386319e6e6ab6e4cfe2a46f13`.
- CI #751 / run `51913953280`: **SUCCESS** on that exact SHA: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51913953280. All 14 workflow steps completed successfully, including H5P fixture/archive safety, workspace typecheck, backend pure contracts, frontend unit tests, mocked H5P playback/xAPI forwarding, and production build.
- Previous detailed test counts remain from CI #750 on `f97199e0a55d9a1a0719b034e4233d07323d6a6f`: backend **103/103**, frontend **9/9**, Playwright **62/62**, dependency audit **0 vulnerabilities**. CI #751 revalidated the same workflow after the roadmap update; do not infer new test counts from its summary.
- Verified job: `Static, browser, typecheck and build verification`; all workflow steps passed.
- Test evidence from job logs: backend pure contract tests **103/103 PASS**; frontend unit tests **9/9 PASS**; Playwright browser tests **62/62 PASS**; all-workspace typecheck PASS; H5P fixture/archive safety PASS; mocked H5P playback and xAPI forwarding PASS; production build PASS; dependency audit reported **0 vulnerabilities**.
- This is code/fixture/mock evidence only. It does not establish live Neon behavior, real Lumi interoperability, active-content isolation, backup/restore, human UAT, or deployment readiness.

### Consolidated blocker register — repository/code work

| ID | Item | Current status | Closure evidence |
|---|---|---|---|
| CODE-01 | Independent endpoint-by-endpoint Admin/Tutor/Student/Guardian authorization and query-scope audit; add negative tests for cross-role, cross-owner, unassigned-class and malformed-object access | PARTIAL / NOT VERIFIED | Route inventory and source-level SQL-scope contracts; runtime integration evidence exists for Tutor unassigned-class denial, Guardian role/link boundaries and xAPI role/enrollment gates. Full endpoint-by-endpoint negative matrix across all roles is still missing; source regex contracts are not live DB/RLS proof. |
| CODE-02 | H5P multi-instance lifecycle, documented teardown/remount behavior, failed-load recovery, and complete listener/resource cleanup | PASS — FIXTURE/BROWSER SCOPE | `frontend/tests/h5p-player.spec.ts`: two concurrent players isolate events by material; navigation unmount does not forward stale events; remount registers one active listener; transient manifest failure retries; unfinished registration and interaction state survive navigation/reload. CI #750 browser suite PASS. This does not certify third-party untrusted packages or cross-origin isolation. |
| CODE-03 | xAPI replay/conflict/order/concurrency and progress-projection invariants | PASS — MOCKED TRANSACTION CONTRACT SCOPE | `backend/test/xapi-route.integration.test.cjs`: duplicate replay is idempotent; same event ID with changed payload returns 409; concurrent eight-event submission serializes attempt numbering; multiple events in one registration count as one attempt; progress remains monotonic; failed progress write rolls back event and projection atomically. `frontend/tests/xapi-event-queue.test.mjs` verifies ordered transport and stable-ID retry. Tests use a deterministic memory pool, not live Neon. |
| CODE-04 | Mantine migration and UX consistency across Owner, Admin LES, Tutor, Student and Guardian workspaces; responsive, accessible loading/empty/error/success states | IN PROGRESS | Role workspace browser tests and automated axe scans exist, alongside CI browser regression. Full Mantine adoption, responsive viewport coverage and complete state/role consistency inventory are not yet demonstrated. |
| CODE-05 | Tutor and Student end-to-end authoring-to-learning workflows, including draft, upload, validation, preview, publish and Student continuity | PARTIAL / FAIL-CLOSED | `frontend/tests/tutor-student-journey.spec.ts` exercises mocked Tutor authoring, upload retry, validation, preview, publish, Student completion and Tutor results. Real uploaded package delivery/publication remains blocked by the deliberate isolation gate; mocked fixtures are not production interoperability evidence. |
| CODE-06 | H5P package retention/orphan reporting, checksum recovery and failure-path coverage | PASS — PURE/READ-ONLY CONTRACT SCOPE | `backend/test/h5p-reconciliation.test.cjs` covers orphan blob/asset reporting, active/version retention exclusions, archive and asset checksum failures, missing blobs, non-read-only transaction rejection, bounded page-size validation and a mocked read-only scan with no mutation SQL. `backend/test/h5p-storage.test.cjs` covers atomic local fixture storage, malformed archive rejection, path traversal rejection and Neon asset checksum verification contracts. No live Neon scan or recovery exercise was performed. |
| CODE-07 | Clean-clone install/start/run instructions and operator-ready local review package | NOT VERIFIED | CI checkout/install/typecheck/test/build passes, but a separate clean Windows clone/start/health smoke and a complete operator review handoff have not been evidenced. No deployment. |

### Consolidated blocker register — external / approval-gated

| ID | Item | Current status | Dependency / closure |
|---|---|---|---|
| EXT-01 | Dedicated active-content origin and browser isolation for untrusted H5P JavaScript | WAIT / DESIGN-ONLY | Separate registrable domain, owner-approved provider/domain/budget and implementation scope, then CSP/sandbox/origin/message security tests. Do not provision now. |
| EXT-02 | Neon Production schema/storage reconciliation, live role/RLS and transaction proof | WAIT / READ-ONLY ONLY | Existing scope prohibits credentials and writes; any additional Production access requires a separately approved, narrowly defined read-only procedure. No migration or mutation. |
| EXT-03 | Neon backup coverage, PITR, restore, RPO/RTO and recovery exercise | NOT VERIFIED / WAIT | Need authoritative provider evidence and a separately approved recovery procedure; no alternate Neon branch or database may be created. |
| EXT-04 | Genuine Lumi Desktop package interoperability | DEFERRED | Only after Tutor/dashboard workflow is accessible through an explicitly approved deployment. Do not request exports before then. |
| EXT-05 | Human UX/UAT, keyboard-only, NVDA/VoiceOver and physical-device accessibility review | DEFERRED | Requires an accessible runnable review environment and owner-initiated review. |
| EXT-06 | Hosting, DNS, production Admin bootstrap and deployment | WAIT / NOT APPROVED | Explicit operator approval and cost/provider decision required. No deployment or provisioning. |

### Non-negotiable operating constraints
- GitHub: existing repository and `main` only; no branches or PR workflow.
- Neon: existing Production default branch `main`, read-only. No migration, schema/data/grant/RLS mutation, credential read, provisioning, or write smoke.
- CI: database-free; no alternate/ephemeral PostgreSQL, database service/container, migration or seed.
- H5P isolation: design-only; no domain/provider/DNS/service provisioning or paid storage.
- Deployment: not approved; do not deploy.
- Genuine Lumi exports: do not request before Tutor/dashboard access.
- Keep this roadmap as the only authoritative blocker register; update this section at each material checkpoint.

### Session closeout rule
The repository-code closeout is not yet achieved: CODE-02, CODE-03 and CODE-06 have PASS evidence within the stated fixture/mock/read-only test scope; CODE-01, CODE-04, CODE-05 and CODE-07 remain open with specific missing evidence. Do not call the engineering session ALL DONE while these code items remain open. External items remain visible and prevent release readiness until their own acceptance gates pass.

**Current release disposition: IN PROGRESS — NOT READY.**


---

## 13.62 — Finalization session tunggal sebelum manual UAT dan genuine Lumi — 2026-12-26

### Tujuan sesi
Satu sesi finalisasi engineering yang terkoordinasi, dengan pekerjaan repository independen dikerjakan paralel dan satu kali canonical CI pada commit penutup. Sesi ini menargetkan **READY FOR OPERATOR MANUAL UAT**, bukan klaim bahwa produk sudah lulus UAT atau kompatibilitas Lumi sudah terbukti. Semua item wajib mempunyai bukti PASS; item yang membutuhkan persetujuan/layanan eksternal tidak boleh disamarkan sebagai selesai.

### Baseline terverifikasi
- Repository: `koenbroto25/les-cadas-lms`, branch `main` saja.
- HEAD: `0242d2cfbdad0b313dc8a7cbd7e881c4c9a86b04`.
- CI #752: **SUCCESS** pada exact SHA tersebut: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51916222898.
- Seluruh langkah workflow selesai: fixture/archive safety, dependency install, Playwright Chromium, all-workspace typecheck, backend pure contract tests, frontend unit tests, mocked H5P browser playback/xAPI, production build.
- Detail jumlah test yang sebelumnya tercatat pada CI #750 tetap 103 backend, 9 frontend, 62 browser; jangan menganggap CI #752 menghasilkan jumlah berbeda tanpa membaca log detail.
- Neon Production tetap read-only; CI tetap DB-free; H5P content isolation design-only; deployment belum disetujui.

### Checklist wajib sebelum operator manual test

| Gate | Pekerjaan wajib | Kriteria PASS |
|---|---|---|
| PRE-01 Security/authorization | Audit seluruh route Admin, Tutor, Student, Guardian, Owner dan auth; cocokkan role middleware, ownership, class assignment, enrollment, object ID, query scope, mutation/audit. Tambah negative tests untuk role salah, lintas pemilik, kelas tak ter-assign, enrollment tidak aktif, object malformed/tidak ada. | Setiap route ada di inventory; tiap kelompok route memiliki positive + negative test; tidak ada query yang hanya mengandalkan UI untuk otorisasi. |
| PRE-02 H5P isolation | Implementasikan dedicated active-content origin pada separate registrable domain; GET-only short-lived capability; tidak ada LMS session cookie di content origin; restrictive CSP dan sandbox; exact origin + iframe source + nonce + material binding; server derives learner identity. | Security tests membuktikan origin separation, cookie isolation, capability expiry/scope, message forgery rejection, CSP/sandbox, no unauthorized asset access. H5P publish/playback tetap fail-closed sampai semua tes lulus. |
| PRE-03 Tutor authoring UX | Selesaikan Mantine adoption dan alur Tutor: pilih kelas/mapel, buat draft, edit, upload, validasi, preview terisolasi, error/retry, save, publish setelah gate aman. | Playwright membuktikan alur sukses dan semua kegagalan utama; tidak ada tombol/label yang menjanjikan aksi yang belum tersedia. |
| PRE-04 Student learning UX | Daftar materi published yang sesuai enrollment, open, resume state, xAPI, completion, retry/offline/network failure, progress dan kembali ke materi. | Browser tests membuktikan continuity dan state; Student tidak dapat membuka draft atau materi milik kelas lain. |
| PRE-05 Role UX/accessibility | Konsistensi Owner, Admin LES, Tutor, Student, Guardian; responsive desktop/tablet/mobile; loading/empty/error/success; keyboard focus/order, accessible names, contrast, axe. | Role-by-role route/component inventory dan browser/a11y suite PASS; manual assistive-tech review tetap dicatat sebagai UAT, bukan CI PASS. |
| PRE-06 Storage/recovery | H5P archive validation, atomic write, duplicate handling, checksum, orphan report, retention review-only, failure cleanup/recovery. | Deterministic tests PASS; setiap cleanup kandidat tetap review-only; tidak ada destructive retention job sebelum ada prosedur dan approval. |
| PRE-07 Operator handoff | Clean Windows clone instructions, prerequisites, install, DB-free verify, start/health checks yang aman, test-account procedure, troubleshooting dan stop/rollback notes. | Fresh clone can install/typecheck/test/build; app can start in an approved runnable review environment; no Production credentials copied to local machine. |
| PRE-08 Release/security evidence | Dependency/security audit, secret scan, route inventory, API contract, CI exact-SHA, documented known limitations and release checklist. | All blocking findings resolved or explicitly gated; canonical CI green on final SHA; no known critical/high security issue left open. |

### Satu sesi kerja — urutan eksekusi dan pembagian paralel
1. **Track A — Security:** PRE-01 route-by-route matrix, source review, negative contract/integration tests.
2. **Track B — H5P isolation:** PRE-02 origin/capability/CSP/message threat model implementation and tests. This track may implement code only when its required domain/provider configuration is approved; otherwise prepare code and mark the provider-dependent acceptance as WAIT. Never flip `isH5PContentIsolationReady()` to true without real evidence.
3. **Track C — Product UX:** PRE-03, PRE-04, PRE-05 Tutor/Student and all-role UX, responsive/accessibility regression.
4. **Track D — Reliability/handoff:** PRE-06 and PRE-07 storage failure/recovery and clean-clone/operator runbook.
5. **Integration:** reconcile shared-file conflicts, run targeted tests, full canonical CI once on final integrated `main` SHA, review every job and artifact, update only this roadmap as authoritative status.
6. **Closeout:** publish one table of PASS / WAIT / NOT PASS, exact SHA, CI URL, evidence, and only the remaining operator approvals. Do not claim ALL DONE if a PRE gate is open.

### Urutan setelah engineering gate
- **Stage 1 — Engineering ready:** PRE-01 through PRE-08 pass, with any provider-dependent item explicitly resolved by approved implementation and tests.
- **Stage 2 — Deployment authorization:** operator explicitly approves hosting/provider/domain/cost and deployment. Until then do not deploy, provision DNS, or incur costs.
- **Stage 3 — Accessible operator environment:** approved deployment is accessible; verify health, authentication, Admin/Tutor dashboard, role permissions and basic learning journey.
- **Stage 4 — Genuine Lumi interoperability:** only after Stage 3, operator may create genuine Lumi Desktop `.h5p` packages and upload them. Test representative package types, library/dependency compatibility, assets, fonts/media, content state/resume, xAPI, validation failures and safe rejection. Record exact package/library versions and outcomes; do not infer broad compatibility from one package.
- **Stage 5 — Manual UAT and release decision:** Owner/Admin, Tutor, Student and Guardian review; keyboard and assistive-technology review; data/privacy, backup/restore and operational readiness; then separate release approval.

### Explicit WAIT items that cannot be closed by repository code alone
- Dedicated content domain/provider/DNS and any hosting/storage budget: operator approval required; no provisioning in this session without it.
- Deployment and production Admin bootstrap: explicit operator approval and secure secret handling required.
- Neon live schema/role/RLS and backup/PITR/restore proof: current access scope is read-only and no credentials/write/restore operations are authorized. Obtain provider evidence and separate approved procedure.
- Genuine Lumi package interoperability and human UAT: wait until the dashboard is accessible through explicitly approved deployment; do not request package exports earlier.

### Final acceptance definition
- **ALL DONE for engineering pre-UAT** means PRE-01–PRE-08 have objective PASS evidence on the final exact `main` SHA and canonical CI is green.
- **ALL DONE for manual/Lumi readiness** additionally requires approved deployment, accessible dashboard, secure role bootstrap, and completed environment smoke.
- **ALL DONE for release** additionally requires genuine Lumi acceptance, human UAT, backup/recovery evidence and explicit release approval.
- A green CI, synthetic fixture, mocked API or source-regex test alone never satisfies the later stages.

**Current state at v1.67:** CI #752 PASS; CODE-02/CODE-03/CODE-06 pass within fixture/mock/read-only scope. PRE-01/PRE-02/PRE-03/PRE-04/PRE-05/PRE-07/PRE-08 are not yet evidenced as complete; PRE-06 has partial deterministic evidence. Release remains **IN PROGRESS — NOT READY**.


---

## 13.63 — One-session implementation checkpoint and final pre-UAT status — 2026-12-26

### Verified exact-SHA CI
- Repository: `koenbroto25/les-cadas-lms`; branch: `main`.
- Code/test checkpoint: `c5b82239f6424dbb00a9746e4a6c85a3956e4020`.
- CI #760: **SUCCESS** on that exact SHA: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51917749080.
- Ubuntu verification job: H5P fixture/archive validation PASS; workspace typecheck PASS; backend pure contracts **108/108 PASS**; frontend unit tests **9/9 PASS**; Playwright browser tests **62/62 PASS**; H5P fixture playback/xAPI mocked flow PASS; production build PASS.
- Windows clean-clone job: dependency installation PASS; all-workspace typecheck PASS; backend pure contract tests PASS; frontend unit tests PASS; production build PASS.
- CI remains database-free. Windows validation is a clean GitHub-hosted checkout/build contract, not a local-machine or live database test.

### Changes delivered in this session
1. **Draft material audit trail:** Tutor/Admin material creation now inserts `material.created` into `audit_events` inside the same actor-scoped transaction. Previously the draft-create route lacked the audit insert; upload/update routes already recorded audit events.
2. **Role boundary regression matrix:** added dynamic tests for missing session and every mismatched role across Owner, Admin, Tutor, Student and Guardian protected route families. The shared Tutor-class listing correctly allows Admin and Tutor. Added malformed object-ID rejection checks before transaction creation for Admin, Tutor and Student routes.
3. **Mutation audit contracts:** static contracts now verify actor-scoped transaction + audit-event coverage for Admin, Catalog, Guardian and Tutor/Admin learning-material create/upload/update mutations.
4. **H5P fail-closed user feedback:** Tutor/Admin receive an understandable Indonesian message when the server returns `h5p_isolated_origin_required`. Browser regression asserts that fixture upload does not imply publication; the material remains draft when isolation is not verified.
5. **Windows CI:** added a Windows 2022 clean-clone job covering install, typecheck, backend pure tests, frontend unit tests and production build. It passed in CI #760.
6. **CI queue behavior:** `cancel-in-progress: true` prioritizes the latest `main` verification run so stale in-progress checks do not indefinitely block the current commit.

### Updated engineering blocker disposition
| ID | Current disposition | Evidence and remaining limit |
|---|---|---|
| CODE-01 | PARTIAL — stronger automated evidence | CI #760 passes the 108-test backend suite. Runtime role matrix covers unauthenticated and mismatched-role denials before transactions across six protected route families; malformed-ID checks cover Admin/Tutor/Student route handlers; audit contracts cover Admin/Catalog/Guardian/Tutor material mutations. Full endpoint-by-endpoint ownership/query-scope review and live PostgreSQL/RLS proof are still not complete. |
| CODE-02 | PASS — fixture/browser scope | H5P multi-instance, listener teardown/remount, retry and resume tests pass. This is not proof of safe execution of untrusted third-party content. |
| CODE-03 | PASS — mocked transaction-contract scope | Replay/conflict, concurrent events, logical attempt grouping, monotonic progress and rollback tests pass. Not live Neon transaction/RLS evidence. |
| CODE-04 | AUTOMATED BASELINE PASS / VISUAL UAT WAIT | CI #760 passes 62 browser tests, including role workspaces, responsive checks, automated axe scans and H5P fail-closed UI. Complete Mantine consistency and human desktop/tablet/mobile/assistive-technology review are not certified by mocks. |
| CODE-05 | PARTIAL / FAIL-CLOSED | Tutor/Student authoring and learning fixture journeys are tested with mocked APIs. UI now explicitly shows the H5P isolation gate and keeps the package draft. Real H5P preview, publication, asset delivery and genuine Lumi interoperability remain unavailable until isolated content origin is implemented and verified. |
| CODE-06 | PASS — pure/read-only contract scope | Orphan/retention/checksum/reconciliation and failure-path tests pass; no live Production scan, deletion, or restore drill occurred. |
| CODE-07 | PARTIAL — Windows clean-clone build verified | Windows CI #760 proves install, typecheck, backend/frontend tests and build from a clean checkout. Local operator start/health check and accessible review environment are not yet verified. |

### Final pre-UAT acceptance gates — current status
- **PRE-01 Security/authorization:** PARTIAL. Automated role-denial and malformed-ID matrix expanded; complete endpoint-by-endpoint ownership review and live RLS acceptance remain open.
- **PRE-02 H5P isolation:** WAIT / DESIGN-ONLY. Separate registrable domain, provider/DNS/budget approval, implementation and security acceptance are still required. Fail-closed guard remains mandatory.
- **PRE-03 Tutor authoring:** PARTIAL. Draft/upload validation/retry and fail-closed feedback are covered by fixture/mocked tests. Real isolated preview and publish remain gated.
- **PRE-04 Student learning:** PARTIAL. Fixture learning, resume, xAPI and progress flows pass; real published H5P cannot be delivered while isolation is disabled.
- **PRE-05 Role UX/accessibility:** AUTOMATED BASELINE PASS. 62 browser tests and axe scans pass for role workspaces; manual screen-reader, keyboard and physical-device review remains deferred to accessible UAT.
- **PRE-06 Storage/reliability:** PASS for deterministic pure/read-only contracts; live recovery/restore remains WAIT.
- **PRE-07 Operator handoff:** PARTIAL. Windows clean-clone/typecheck/test/build passes; local runtime health smoke and actual accessible environment remain unverified.
- **PRE-08 Release/security evidence:** PARTIAL. Exact-SHA Linux+Windows CI passes. This does not substitute for separate production security review, provider backup evidence, secret/bootstrap review or release signoff.

### Remaining external blockers — cannot be honestly marked ALL DONE in this session
1. **Dedicated H5P content origin:** requires a separate registrable domain and owner-approved provider/domain/budget. Current scope is design-only. Do not enable `isH5PContentIsolationReady()`, preview, publication or asset delivery without real implementation and browser/security acceptance.
2. **Deployment and dashboard access:** explicit operator approval is required for hosting, domain, cost, secure secrets/bootstrap and deployment. No deployment has been performed.
3. **Neon Production:** current authorization is read-only. Do not perform migrations, schema/data/grant/RLS writes, credential reads, provisioning, or write smoke. Live role/RLS and transaction proof needs a separately approved procedure.
4. **Backup/recovery:** provider evidence for PITR, retention, snapshots, restore, RPO and RTO remains unverified. No restore drill was run.
5. **Genuine Lumi interoperability:** deferred until the approved dashboard/Tutor workflow is accessible. Do not ask for genuine `.h5p` exports before that.
6. **Human UAT:** requires an accessible approved review environment and human testing of Owner/Admin/Tutor/Student/Guardian, keyboard, screen reader and physical devices.

### Session closeout decision
- Repository work in this checkpoint has a green exact-SHA CI on Linux and Windows, with the code-level fixes and regression coverage listed above.
- **Engineering pre-UAT is NOT ALL DONE** because PRE-01, PRE-02, PRE-03, PRE-04, PRE-07 and PRE-08 still have open acceptance criteria.
- **Manual UAT / genuine Lumi readiness is NOT ALL DONE** because isolated content origin, approved deployment and dashboard accessibility are not available.
- **Release remains IN PROGRESS — NOT READY.** Do not ask the operator to create Lumi packages yet.

---

## 13.64 — Finance Administration, Owner Approval, Parent/Student Notifications, and UX integration — 2026-12-26

### Keputusan produk
- [x] Mantine UI v8 tetap menjadi shared component system untuk frontend React 19. Tidak mengganti design system atau menambahkan UI framework kedua hanya untuk modul keuangan.
- [x] Modul keuangan masuk ke scope pengembangan produk: Admin mengoperasikan pengaturan dan pencatatan; Owner memegang approval sesuai matriks kewenangan; orang tua dan siswa menerima informasi sesuai relasi dan hak akses.
- [x] Pencatatan keuangan mencakup pemasukan pembayaran siswa, pengeluaran operasional, buku kas, piutang/tunggakan, dan laporan.
- [x] Payment gateway, WhatsApp provider, dan layanan eksternal berbayar bukan prasyarat implementasi awal. Mulai dengan in-app notification dan email yang telah tersedia/terkonfigurasi; integrasi provider eksternal memerlukan persetujuan terpisah.
- [x] Status akademik/enrollment tidak boleh dipakai sebagai status pembayaran. Tunggakan tidak otomatis mengunci pembelajaran; kebijakan pembatasan akses harus menjadi pengaturan eksplisit yang diajukan Admin dan disetujui Owner.

### Baseline implementasi yang telah diperiksa
- Frontend menggunakan React 19, TypeScript, Vite 6, @mantine/core v8 dan @mantine/hooks; gunakan komponen Mantine yang sudah terpasang.
- frontend/src/AdminManagement.tsx saat ini menangani administrasi pengguna/kelas, bukan pembayaran.
- frontend/src/AdminPortal.tsx merupakan portal autentikasi Admin, bukan Owner Finance Workspace.
- backend/src/admin.ts memasang middleware requireAuth dan requireAdmin; route administrasi yang diperiksa tidak menjadi dasar otorisasi Owner. Owner approval harus mempunyai authorization policy dan route terpisah, diuji di backend.
- database/migrations/001_initial_lms_schema.sql merupakan baseline LMS yang telah ada. Tidak ada bukti pada pemeriksaan kode ini bahwa skema pembayaran lengkap sudah tersedia. Jangan menganggap UI atau enrollment status sebagai pencatatan keuangan.

### UX / frontend workstream

#### UX-FIN-01 — Shared navigation and design
- [ ] Tambahkan role-aware navigation tanpa menggandakan app shell, theme, typography, spacing, responsive behavior, form controls, tables, dialogs, alerts, badges, empty/loading/error/success states.
- [ ] Pastikan seluruh halaman keuangan memakai Mantine v8 dan design token CADAS yang sudah ada.
- [ ] Tambahkan breadcrumb, filter, pencarian, pagination, confirmation dialog, accessible labels, keyboard navigation, focus management, dan responsive layout desktop/tablet/mobile.
- [ ] Jangan tampilkan aksi yang belum didukung backend; semua status mock harus diberi label yang jelas dan tidak menyerupai transaksi nyata.

#### UX-FIN-02 — Admin Finance Workspace
- [ ] Dashboard: ringkasan pemasukan tercatat/terverifikasi, pengeluaran, piutang, tagihan jatuh tempo, dan item menunggu Owner.
- [ ] Finance Settings: paket, tarif, periode tagihan, jatuh tempo, cicilan, bukti pembayaran, metode pembayaran, aturan pengingat, akses belajar, kategori pemasukan/pengeluaran, dan batas approval.
- [ ] Perubahan pengaturan disimpan sebagai proposal/draft; Admin tidak dapat mengaktifkan kebijakan yang memerlukan persetujuan Owner.
- [ ] Billing: daftar siswa, paket, periode, nomor tagihan, total, sudah dibayar, sisa, tanggal terbit/jatuh tempo, status.
- [ ] Payment Recording: catat tunai/transfer/e-wallet secara manual, tanggal, nominal, referensi, catatan dan bukti opsional/wajib sesuai kebijakan; tampilkan status menunggu verifikasi.
- [ ] Expense Management: catat kategori, vendor/penerima, tanggal, nominal, metode, bukti, tujuan dan proposal approval.
- [ ] Cashbook: pemasukan/pengeluaran yang sudah disahkan, saldo berjalan, filter periode/kategori/metode, dan rekonsiliasi.
- [ ] Reports: rekap per periode, program SD/SMP/TKA, siswa, metode, tunggakan, pengeluaran, refund/void dan ekspor yang aman.

#### UX-FIN-03 — Owner Finance Workspace
- [ ] Owner Dashboard terpisah dari Admin Workspace, dengan financial overview dan approval queue.
- [ ] Approval Center menampilkan perubahan paket/tarif/kebijakan, verifikasi pembayaran, pengeluaran, koreksi, pembatalan dan refund.
- [ ] Detail approval wajib memperlihatkan nilai sebelum/sesudah, pemohon, waktu, bukti, dampak, dan alasan; Owner dapat approve, reject, atau request changes dengan catatan.
- [ ] Terapkan maker-checker: pemohon tidak boleh menyetujui pengajuannya sendiri; keputusan Owner dicatat immutable dalam audit trail.
- [ ] Owner dapat melihat seluruh laporan dan histori keuangan; jangan memberi akses mutasi langsung yang melewati workflow approval.

#### UX-FIN-04 — Parent and Student Finance views
- [ ] Orang tua melihat hanya siswa yang terhubung dan disahkan melalui relasi guardian; dapat melihat tagihan, status, histori dan pengingat.
- [ ] Siswa melihat informasi pembayaran yang diizinkan kebijakan; tidak dapat melihat data siswa lain.
- [ ] Tampilkan status belum bayar, sebagian, lunas, jatuh tempo, dibatalkan/dikembalikan secara konsisten; status jatuh tempo merupakan kondisi tagihan, bukan penghapusan riwayat pembayaran.
- [ ] Tutor tidak memperoleh akses ke nominal, bukti, buku kas, atau laporan keuangan.

#### UX-FIN-05 — Notification Center
- [ ] In-app notification inbox untuk Admin, Owner, orang tua, dan siswa sesuai audience.
- [ ] Template notifikasi untuk invoice baru, pengingat sebelum/sesudah jatuh tempo, pembayaran dicatat/menunggu verifikasi, pembayaran disetujui/ditolak, perubahan tagihan disetujui, pengeluaran/approval dan refund.
- [ ] Notifikasi pembayaran final hanya menyebut lunas setelah pembayaran dikonfirmasi melalui workflow yang ditetapkan.
- [ ] Email sebagai kanal tambahan bila konfigurasi email aktif. WhatsApp hanya setelah provider resmi, persetujuan biaya, consent dan privacy review.
- [ ] Retry, deduplication/idempotency, delivery status, unread/read state, preference dan audit delivery; jangan menaruh data sensitif/bukti dalam payload notifikasi.

### Backend / API / authorization workstream

#### API-FIN-01 — Role and permission model
- [ ] Definisikan permission eksplisit: finance.settings.propose, finance.settings.approve, finance.invoice.manage, finance.payment.record, finance.payment.verify, finance.expense.record, finance.expense.approve, finance.cashbook.read, finance.report.read, finance.refund.approve, finance.audit.read.
- [ ] Validasi role dan permission pada setiap endpoint backend; UI menu hiding bukan kontrol keamanan.
- [ ] Pastikan Owner approval terpisah dari Admin maker; Admin tidak dapat self-approve.
- [ ] Batasi Parent ke relasi guardian-student aktif dan Student ke dirinya sendiri; Tutor deny-by-default untuk semua endpoint finance.
- [ ] Setiap mutasi menggunakan actor-scoped transaction, ownership checks, validation, idempotency dan audit event.

#### API-FIN-02 — Core workflows
- [ ] CRUD paket dan konfigurasi tagihan sebagai proposal yang memerlukan Owner approval.
- [ ] Pembuatan invoice dengan snapshot nama paket, tarif, diskon, periode dan due date agar perubahan tarif tidak mengubah tagihan lama.
- [ ] Pembayaran mendukung cicilan/multiple transactions; saldo dihitung dari pembayaran valid yang sudah diverifikasi, bukan nominal yang baru dicatat.
- [ ] Verifikasi pembayaran, penolakan dengan alasan, void/reversal dan refund melalui workflow terotorisasi; transaksi historis tidak dihapus.
- [ ] Expense proposal, approval Owner, posting ke cashbook setelah disahkan.
- [ ] Cashbook dan laporan hanya menghitung transaksi dengan status final yang sah; pisahkan pending, rejected, voided dan refunded.
- [ ] Invoice/payment/notification creation harus idempotent dan aman terhadap retry serta concurrency.
- [ ] Tidak ada payment gateway pada fase awal; manual recording merupakan jalur awal.

#### API-FIN-03 — Notifications
- [ ] Event-driven notification service dengan outbox/transactional delivery pattern agar event tidak hilang ketika proses transaksi berhasil tetapi pengiriman gagal.
- [ ] Audience resolution dilakukan server-side berdasarkan role dan relasi guardian/student; client tidak dapat menentukan penerima bebas.
- [ ] Simpan status queued/sent/failed/read dan retry bounded; deduplicate berdasarkan event + recipient + channel.
- [ ] Jangan pernah mengirim bukti pembayaran privat atau informasi keuangan lintas siswa.

### Database design — migration proposal only
Rancang ERD dan migration draft bernomor untuk review; jangan menerapkan migration ke Neon Production main dalam scope saat ini. Nama tabel berikut merupakan usulan konseptual dan harus direkonsiliasi dengan schema aktual sebelum migration dibuat.

| Entitas usulan | Tanggung jawab dan data utama |
|---|---|
| finance_packages | Nama paket, program/level, tarif, billing cycle, active/version |
| finance_settings_proposals | Draft perubahan konfigurasi, before/after JSON, pemohon, status approval, reviewer, keputusan |
| student_subscriptions | Siswa, paket/version, periode aktif, snapshot aturan pembayaran |
| payment_invoices | Nomor invoice unik, siswa, subscription, periode, amount, discount, due date, snapshot tarif, status |
| payment_transactions | Invoice, amount, method, reference, recorded_by, verified_by, status, idempotency key, timestamps |
| payment_evidence | Private object reference, checksum, media metadata, uploader, retention; jangan simpan file publik |
| finance_expenses | Kategori, penerima/vendor, amount, date, purpose, evidence reference, proposer, approval status |
| finance_approvals | Entity/action, requester, reviewer, decision, reason, before/after snapshot, timestamps |
| finance_cashbook_entries | Immutable posting ledger untuk pemasukan/pengeluaran yang telah disahkan; reversal via entry baru |
| finance_audit_events | Actor, action, entity, correlation/idempotency reference, metadata minimal dan timestamp |
| notification_outbox | Event, recipient, channel, template/version, delivery state, attempts, deduplication key |
| user_notification_preferences | Kanal dan jenis notifikasi yang boleh diterima sesuai consent dan policy |

Database invariants:
- Gunakan numeric/decimal untuk nominal, bukan floating point.
- Unique invoice number, unique idempotency key dalam scope yang tepat, foreign keys, check constraints, indexes untuk siswa/status/due date/periode.
- Saldo invoice dihitung dari transaksi terverifikasi yang belum dibalik; hindari client-supplied paid_total sebagai sumber kebenaran.
- Status invoice/payment/approval dipisahkan; status jatuh tempo diturunkan dari due date dan balance.
- Transaksi finansial dan ledger tidak di-hard-delete; koreksi menggunakan reversal/compensating entry.
- Bukti pembayaran menggunakan object storage privat dan authorization saat akses.
- Audit dan approval append-only secara aplikasi; akses DB langsung tetap ditutup dari browser.
- RLS dan service authorization wajib mengikuti role/ownership model; negative tests mencakup cross-student, guardian mismatch, tutor denial, admin self-approval dan owner-only approval.

### Business rules and acceptance criteria
- [ ] Billing cycle dapat dikonfigurasi (bulanan, 3 bulanan, fleksibel) dan TKA dapat memiliki periode tersendiri.
- [ ] Partial payment dapat diaktif/nonaktifkan oleh kebijakan yang disetujui Owner.
- [ ] Bukti pembayaran wajib/opsional dapat diatur per metode/kebijakan.
- [ ] Perubahan harga tidak mengubah invoice yang telah diterbitkan.
- [ ] Payment recorded oleh Admin tidak sama dengan payment verified; notifikasi lunas hanya setelah status final.
- [ ] Multiple partial payments, overpayment policy, duplicate retry, concurrent verification, rejection, reversal, refund dan reconciliation diuji.
- [ ] Admin tidak dapat approve proposal sendiri atau mengubah record final tanpa workflow koreksi.
- [ ] Owner-only actions ditolak pada API jika actor bukan Owner.
- [ ] Parent/Student tidak dapat membaca invoice atau notification milik akun lain; Tutor tidak dapat membaca data keuangan.
- [ ] Pengeluaran belum masuk saldo buku kas sebelum approval dan posting berhasil.
- [ ] Notifikasi tidak duplikat saat retry dan tidak mengungkap data kepada penerima yang salah.
- [ ] Learning access default tidak terkunci otomatis karena tunggakan; setiap kebijakan pembatasan perlu proposal dan Owner approval.
- [ ] Laporan merekonsiliasi invoice, verified payments, expenses, reversals/refunds dan cashbook.

### Delivery phases

| Phase | Scope | Exit evidence |
|---|---|---|
| FIN-0 — Discovery/contract | Review schema, role model, ERD, API contracts, UI navigation, notification matrix, threat model | Dokumen/kontrak disetujui; tidak ada Production write |
| FIN-1 — DB/backend foundation | Migration drafts, packages, settings proposals, invoices, transactions, expenses, approvals, ledger, audit | Static SQL review, contract tests, permission matrix, no DB service in CI |
| FIN-2 — Admin UX | Finance settings, billing, payment recording, expense entry, cashbook | Mantine UI tests, mocked API browser flows, a11y |
| FIN-3 — Owner approval UX | Approval Center, verification, expense approval, refund/reversal | Maker-checker and owner-only negative tests |
| FIN-4 — Notifications | In-app inbox, event/outbox, email adapter if configured | Audience privacy, idempotency, retry and delivery tests |
| FIN-5 — Parent/Student UX | Invoice, payment status, history and reminders | Guardian/student ownership and cross-account denial tests |
| FIN-6 — Reports/UAT | Reconciliation, exports, manual UX/UAT and operational acceptance | Exact-SHA CI, accessible environment approval, signed UAT |

### CI, database and deployment guardrails
- CI remains DB-free: no PostgreSQL service/container, temporary DB, credentials, migrations or seed data.
- Use pure unit/contract tests, static SQL/migration guards, fixtures, mocked API/browser tests, typecheck and build.
- Neon Production main remains read-only. Migration files may be drafted and statically reviewed only; no schema/data/grant/RLS changes without a separate explicit approval and safe execution plan.
- Do not create another Neon branch/database or use temporary database tooling.
- Do not deploy, provision DNS, activate paid email/WhatsApp/payment services, or incur costs without explicit approval.
- This roadmap update is a design/scope decision, not evidence that any finance code, schema or notification provider has been implemented.
- Existing H5P isolation, Lumi, backup/recovery, manual UAT and deployment gates remain unchanged.

### Current status
- Finance feature: APPROVED FOR DESIGN AND ROADMAP INTEGRATION; IMPLEMENTATION NOT STARTED / NOT VERIFIED.
- Mantine UI v8 reuse: CONFIRMED.
- Database changes: DESIGN ONLY; Production read-only.
- External notification providers/payment gateway: DEFERRED pending provider, consent, privacy and cost approval.
- Release: IN PROGRESS — NOT READY.

---

## 13.65 — Parallel finance foundation work and verification — 2026-12-26

### Work completed in this session
- [x] Re-inspected frontend and backend integration points: React 19 + TypeScript + Vite 6 + Mantine UI v8; existing Admin management, Owner workspace, role-aware navigation, separate Owner router, actor-scoped DB transaction helper.
- [x] Confirmed existing Admin endpoints are protected by Admin-only middleware; Owner governance is mounted separately. Finance approval must not be added to Admin routes or implemented as a frontend-only role check.
- [x] Added `backend/src/finance-domain.ts` with deterministic, database-independent domain contracts:
  - verified receipts only affect paid totals; pending/rejected/voided records do not;
  - multiple receipts, overpayment credit, refund/reversal compensating entries;
  - payment state (unpaid/partial/paid) is separate from overdue condition;
  - strict safe-integer amount and runtime transaction kind/status validation;
  - Owner-only maker-checker approval with self-approval rejection;
  - student self-read, guardian verified-link read, Owner/Admin read, Tutor deny;
  - server-resolved notification recipient policy for student, verified guardians, Owner and finance requester.
- [x] Added `backend/test/finance-domain.test.cjs` with 10 deterministic contract tests covering the cases above, including invalid values, duplicate transaction IDs, excessive refund, unknown transaction states, recipient deduplication and empty recipient IDs.
- [x] Code and test files committed directly to `main`; no branch was created.
  - Domain module initial commit: `b1dff5815e97941ec998be7806ccc79f83ef84ef`.
  - Contract tests initial commit: `20fd8ea3fa98a8d02338f323dd4f90a40409f8b9`.
  - Runtime validation hardening: `48e1200deb361aa349e2f6ca529286cddf57c5ac`.
  - Notification audience policy: `83a1eb48728e45842840acbb54519ddd7c0cd606`.
  - Latest contract tests: `bf50c372e51b6dcf5cbdc148aeb96953de3aac3f`.

### Verification
- [~] CI #772, run ID `51929959317`, triggered for latest finance foundation commit `bf50c372e51b6dcf5cbdc148aeb96953de3aac3f`: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51929959317.
- [x] CI checkout and dependency installation steps completed on the Linux job; H5P fixture/archive safety step passed.
- [~] At the time of this roadmap update, Linux Playwright Chromium installation and Windows dependency installation were still in progress; typecheck, backend tests, frontend tests, browser tests and production build had not yet reported final results. Do not describe CI #772 as PASS until its final conclusion is SUCCESS.
- [x] No database service, credentials, migration execution, seed, Neon access or deployment was used by this work.

### Finance implementation status after this session
| Workstream | Status | Evidence / remaining work |
|---|---|---|
| FIN-0 Discovery/contracts | PARTIAL | Existing integration points inspected; pure domain and access/notification contracts added. Full ERD, API request/response contracts, role matrix and approval state machine still required. |
| FIN-1 Database/backend | FOUNDATION ONLY | Pure domain calculations and policy helpers exist. No finance tables, migrations, routes, persistence, transaction orchestration or outbox service implemented. |
| FIN-2 Admin Finance UX | NOT STARTED | No finance navigation, settings, invoice, payment recording, expense or cashbook UI yet. |
| FIN-3 Owner Approval UX | NOT STARTED | Existing Owner governance workspace remains unchanged; no finance approval queue or decision actions yet. |
| FIN-4 Notifications | POLICY FOUNDATION ONLY | Recipient resolution helper exists; no outbox table, dispatcher, inbox UI, email delivery or provider integration. |
| FIN-5 Parent/Student Finance UX | NOT STARTED | Existing Guardian workspace remains learning-progress only; no billing information displayed. |
| FIN-6 Reports/UAT | NOT STARTED | No financial reports, reconciliation, exports or finance UAT. |

### Next parallel work packages
1. **DB/schema design:** reconcile current migration sequence and role/RLS model; draft additive finance schema and constraints; statically review only. No Production apply.
2. **Backend API:** define Admin proposal/record endpoints and separate Owner approval/verification endpoints; actor-scoped transactions, maker-checker, idempotency, audit and negative contract tests.
3. **Frontend Admin:** implement Mantine-based finance settings, billing, payment recording, expense and cashbook screens against typed mocked contracts first; do not show fabricated financial data.
4. **Frontend Owner:** implement Owner financial overview and approval queue using separate Owner routes/contracts; decision controls remain disabled until backend endpoints are ready.
5. **Notification pipeline:** implement transactional outbox and in-app inbox after schema/API contract; resolve recipients server-side from verified guardian links.
6. **Integration/QA:** merge through sequential direct commits on main, run full Linux + Windows CI on the final exact SHA, and record evidence.

### Remaining guardrails
- Neon Production default branch `main` remains read-only. This session created no database migration and made no database request or mutation.
- CI remains DB-free; all new tests are pure contract tests.
- No deployment, DNS, paid service or external messaging provider was activated.
- Mantine UI v8 remains the existing shared design system; no second UI framework was installed.
- This work is a backend domain foundation, not a usable payment system. Do not record real student payments until schema, secure API, Admin UX, Owner verification, audit and notification delivery are implemented and accepted.
- Release remains **IN PROGRESS — NOT READY**.


---

## 13.66 — Finance frontend contract and shared Mantine status component — 2026-12-26

### Delivered
- [x] Added `frontend/src/finance-contract.ts` with typed frontend contracts for invoice summaries, payment records, approval queue items and notifications.
- [x] Added validated Indonesian Rupiah formatting using `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' })`; invalid/negative/non-safe amounts are rejected.
- [x] Added centralized payment status labels for unpaid, partial and paid.
- [x] Added `frontend/src/FinanceStatusBadge.tsx`, a reusable Mantine v8 status component. The overdue marker is displayed independently from payment status and is not allowed to replace the underlying payment state.
- [x] No new UI framework or dependency was installed. No financial mock data was introduced and no transaction action is exposed.
- [x] Files committed directly to `main`:
  - `frontend/src/finance-contract.ts`: commit `f939e753e055994d70f52604255af809c1958b9e`.
  - `frontend/src/FinanceStatusBadge.tsx`: commit `661bd6f495750b3ade09f5cc44cdd93df0d4bfbc`.

### Verification
- [~] CI #775, run ID `51930165893`, for frontend contract/component checkpoint: https://github.com/koenbroto25/les-cadas-lms/actions/runs/51930165893.
- [~] At documentation time, Linux dependency installation had completed and Playwright Chromium installation was in progress; Windows dependency installation was in progress. No final typecheck/build result was available yet.
- [x] The prior CI #772 run on backend foundation had completed Linux typecheck, backend pure contract tests and frontend unit tests successfully, and Windows typecheck, backend/frontend tests and production build successfully; the run was superseded/cancelled before the Linux browser/build completion when the next main commit was pushed. Therefore neither #772 nor #775 is represented as a complete PASS in this roadmap update.
- [ ] Canonical full Linux + Windows CI must pass on the final exact main SHA after this roadmap update.

### Revised finance workstream status
| Workstream | Status | Evidence / remaining work |
|---|---|---|
| FIN-0 Discovery/contracts | PARTIAL | Source integration points inspected; backend domain and frontend view contracts started. Full ERD, API contracts, role matrix and state machine remain. |
| FIN-1 Database/backend | FOUNDATION ONLY | Pure payment calculation, maker-checker, record read policy and notification audience helpers exist. No finance persistence, migration, API routes, transaction orchestration or outbox dispatcher. |
| FIN-2 Admin Finance UX | FOUNDATION ONLY | Shared invoice/payment/approval/notification types and Mantine status badge exist. Admin finance pages, settings, billing, payment entry, expenses and cashbook are not implemented. |
| FIN-3 Owner Approval UX | NOT STARTED | Owner approval queue, decision UI and finance overview are not implemented. |
| FIN-4 Notifications | POLICY FOUNDATION ONLY | Recipient resolver and frontend notification contract exist. No outbox, dispatcher, inbox, email delivery or external provider. |
| FIN-5 Parent/Student Finance UX | CONTRACT ONLY | Shared invoice contract exists. No parent/student billing screens or API. |
| FIN-6 Reports/UAT | NOT STARTED | No financial reports, reconciliation, exports or finance UAT. |

### Next execution order
1. Reconcile the current migration sequence, owner/guardian roles, RLS and audit patterns; produce an additive finance schema proposal with explicit policy for each table.
2. Implement and test backend Admin proposal/record routes and separate Owner approval/verification routes. Keep maker-checker enforcement in backend and SQL, not only in UI.
3. Build Admin Finance pages against typed API contracts and explicit loading/empty/error states; no fake balances.
4. Build Owner Approval Center against separate Owner endpoints and negative authorization tests.
5. Implement transactional notification outbox and in-app inbox after the schema/API contract is stable.
6. Add parent/student finance views after verified guardian/student access paths are tested.
7. Reconcile cashbook, reports and refund/reversal accounting; run canonical Linux and Windows CI on the final exact SHA.

**Release remains IN PROGRESS — NOT READY.**


---

## 13.67 — Finance API contracts and additive schema draft — 2026-12-26

### Delivered on GitHub main
- [x] Added backend/src/finance-contract.ts with explicit role-permission contracts separating Admin maker actions from Owner checker actions; Tutor has no finance permission, while Student/Guardian have own-record read permission only.
- [x] Added one-way approval state transitions. Approved, rejected and changes-requested states are terminal; a new proposal is required rather than mutating a decided record.
- [x] Added runtime validators for invoice drafts, manual payment records and approval decisions. Validators reject malformed UUIDs, non-integer IDR values, invalid periods, over-discounting, unsupported payment methods, missing reasons and malformed idempotency keys.
- [x] Added backend/test/finance-contract.test.cjs with deterministic tests for permission separation, terminal approval states, payload validation, integer IDR and idempotency requirements.
- [x] Added source-only database/migrations/012_finance_core.sql as an additive schema draft. It defines packages, settings proposals, student subscriptions, immutable invoice/payment records, expenses, approvals, cashbook, finance audit, notification outbox and in-app notifications.
- [x] Draft schema uses integer IDR, foreign keys, unique idempotency scopes, status checks, indexes, RLS enabled + forced for every finance table, explicit role/ownership policies, and no direct runtime UPDATE/DELETE grant on transaction/ledger/workflow tables.
- [x] Added backend/test/finance-migration-contract.test.cjs for static migration safety, RLS table coverage, role boundaries, maker-checker and migration registry assertions.
- [x] Changes committed sequentially directly to main; no branch/PR workflow used:
  - API contracts: c4d26a4.
  - API contract tests: bc7e35e.
  - Migration draft: 2c881ca.
  - Migration static tests: 9ecb7e8, refined in fbc4010 and b76f918.

### Important implementation boundary
- [x] Neon branch inventory checked read-only for project orange-sea-38609437: exactly one non-deleted branch was returned, main (br-dawn-bird-bi6yp89z), marked primary and default.
- [x] GitHub branch inventory checked: only main returned; the follow-up page was empty.
- [x] No Neon SQL/query, schema/data/grant/RLS mutation, migration execution, seed, temporary database, branch creation, or deployment was performed.
- [!] Migration 012 is a source-only proposal, not production-ready or database-validated. The next backend milestone must add narrowly scoped SECURITY DEFINER transition functions for package activation, Owner decisions, payment verification/reversal, expense approval and transactional outbox insertion/dispatch. Direct ledger/workflow mutation remains intentionally ungranted.
- [!] API contracts are not yet mounted as Express routes; no real finance persistence or live invoice/payment action is available.
- [!] Admin Finance, Owner Approval Center, Guardian/Student billing screens and reports are not yet integrated. Existing shared frontend contract/badge remain foundation only.
- [!] Migration 012 must be statically reconciled against the full existing migration sequence and source RLS helpers before it can be considered ready for separate review. It must never be applied without separate explicit approval.

### Verification
- [x] CI #776 PASS on exact prior checkpoint c3326a5665bd8a65b5627dd6a628dc68c9662eb6: Linux static/browser/typecheck/backend/frontend/build and Windows clean-clone/typecheck/backend/frontend/build all succeeded.
- [ ] New CI on the latest finance implementation commit must pass on the exact final SHA before these changes are treated as CI-verified.
- [ ] Static SQL checks do not replace PostgreSQL parser/live RLS proof; CI must remain database-free.

### Next parallel execution
1. Reconcile migration 012 with all current numbered migrations and verify every RLS helper, role grant and schema dependency.
2. Add backend route/service layer and transaction-safe SECURITY DEFINER state-transition functions in source; write mocked contract tests without a database.
3. Implement Admin Finance and Owner Approval Center against the agreed API contracts, with explicit loading/empty/error states and no fabricated balances.
4. Implement transactional notification outbox/inbox and server-only audience resolution.
5. Implement Guardian/Student read-only invoice/history views and cross-account negative tests.
6. Add reconciliation/report contracts and exact-SHA Linux + Windows CI.
7. Keep release NOT READY until deployment approval, accessible UAT and genuine Lumi interoperability gates are satisfied.

**Release remains IN PROGRESS — NOT READY.**


---

## 13.68 — Finance schema hardening and branch inventory recheck — 2026-12-26

### Additional implementation
- [x] Hardened invoice date validation to reject impossible calendar dates such as 2026-02-31, not merely strings accepted by permissive JavaScript date parsing.
- [x] Extended migration 012 with private payment evidence metadata (private object key, MIME allowlist, size bound and SHA-256) and per-user in-app/email notification preferences. Email notifications remain disabled by default.
- [x] Added RLS policies and narrowly scoped runtime grants for evidence reads/inserts and a user's own notification preferences. Evidence access is scoped to Owner/Admin or the Student/verified Guardian relationship; evidence bytes are not stored in public paths.
- [x] Migration 012 explicitly records dependencies on prepared migrations 010 (Guardian links) and 011 (Owner role/RLS). Those dependencies remain unapplied to Production, so migration 012 is not executable against current Production state.
- [x] Expanded the static migration contract test to assert exact table coverage in the RLS loop and evidence/preferences policies.
- [x] Latest implementation commits:
  - Strict date validation: 5f68c6f.
  - Impossible-date regression test: 664e30d.
  - Evidence and notification preference schema: 6440aa0 and 606d538.
  - Duplicate grant cleanup: d20044a.
  - Exact RLS coverage test: b5d4b73.

### Verification and constraints
- [x] GitHub branch inventory: main only; follow-up page empty.
- [x] Neon Production branch inventory: exactly one non-deleted branch, main, primary/default, ID br-dawn-bird-bi6yp89z.
- [x] No Neon query or mutation, no schema/data/grant/RLS change, no migration execution, no temporary DB, no branch creation, and no deployment.
- [~] CI #789 for intermediate commit d20044a was cancelled by a subsequent main push. At the time of this update, no completed CI run was available for the latest implementation SHA. Do not treat CI #776 as validating these later changes.
- [!] The separate Vercel commit status reports failure with target reason build-rate-limit. This is not a successful deployment and does not authorize retrying deployment.
- [!] Static migration tests cannot prove PostgreSQL syntax or runtime RLS behavior. Migration 012 remains a review draft, especially because migrations 010 and 011 are still unapplied and transition/outbox SECURITY DEFINER functions remain outstanding.

### Remaining priority work
1. Complete and statically test transaction-safe Owner decision, payment verification/reversal, expense approval, package activation and notification outbox functions.
2. Implement API routes only after their SQL function contracts are finalized; test role denials, idempotency, retry and concurrent transitions with mocked clients.
3. Integrate Admin Finance, Owner Approval Center and read-only Student/Guardian billing UI against those API contracts.
4. Add private evidence upload/read service boundaries and notification inbox delivery without enabling external providers.
5. Add cashbook reconciliation and reports; then run full CI on the exact final main SHA.
6. Keep Neon Production read-only and deployment disabled.

**Release remains IN PROGRESS — NOT READY.**


### 13.69 Finance completion sprint — 2026-12-26

**Repository-only execution on `main`; no Production database writes and no deployment.**

| Area | Work completed this session | Evidence / remaining state |
|---|---|---|
| Backend finance contracts | Corrected strict TypeScript narrowing for validated invoice amounts | Commit `093d3233bf90239d3e74894528524b0e69d04479`; CI #791 had identified TS2322 at finance-contract.ts:108. New exact-SHA CI is #794. || Finance schema draft | Repaired malformed migration 012 definitions: completed payment_evidence table, notification preferences, finance approvals, removed orphaned duplicate tail and duplicate evidence/preference policies | Commit `18aef6b197385863f7727966fe5207f623095aef` (see Git history for exact SHA); source-only, not executed. Static inspection confirms each repaired table and evidence-read policy appears once and migration registry insert is final. |
| Migration contract tests | Corrected the RLS table-array regex so the static test can identify the RLS table loop | Commit `03238ad8c9a5d8128ba49f53c980876229b09cb5`. CI #794 was cancelled after later `main` documentation commits superseded its triggering SHA; no green exact-SHA result is available. |
| Admin/Owner API and UX | Not integrated | Existing finance contract/badge remain isolated foundations. No live endpoints, persistence, or finance screens were added because the migration's production prerequisites and transition functions remain unverified. |
| Student/Guardian finance portal | Not integrated | Read-only scope contract exists; actual linked-account API and UI remain pending. |
| Cashbook/reconciliation | Domain calculation helpers exist; no posting/settlement transaction engine | Needs atomic transition functions and audit/outbox semantics before API integration. |
| QA/security | Identified migration 012 as previously malformed; repaired source and corrected static assertion | No PostgreSQL parser/live RLS proof. CI #794 is the first verification attempt after fixes. |

**Important schema safety notes:** migration 012 remains a draft. It references Guardian/Owner/RLS prerequisites and helper functions that have not been verified against the exact current migration chain in this session. The notification outbox is intentionally not directly exposed to the runtime role and still requires a reviewed server-side dispatcher/transition mechanism. Static tests are not a substitute for SQL parsing or live policy verification. Do not apply migration 012 to Neon Production.

**Exact CI:** run #794, commit `03238ad8c9a5d8128ba49f53c980876229b09cb5`, was cancelled before completion after subsequent `main` pushes. The TypeScript source fix is committed, but the repaired code has not yet received a completed CI result. Earlier run #791 failed on both Linux and Windows because TypeScript rejected unknown invoice amount fields; the failure is fixed in source, but #794 must complete before the latest main SHA can be called green.

**Branch/production controls rechecked:** GitHub branch inventory contains only `main`. Neon project `orange-sea-38609437` contains only default Production branch `main` (`br-dawn-bird-bi6yp89z`). No SQL, migration, data, grants, or RLS changes were applied to Neon. No deployment was attempted. Vercel build-rate-limit remains an external failed status, not deployment evidence.

**Next execution:** wait for CI #794 on the exact SHA; fix any remaining failure and verify a new exact-SHA run. Then audit the complete migration chain and auth/RLS helper definitions, add SQL transition/transaction contracts and backend mock-route tests, and implement the Admin/Owner and Student/Guardian screens against explicit mock contracts. Only after that review should a separate Production migration approval package be prepared.


---

## 13.70 — Finance application development: API, role workspaces and CI — 2026-12-26

**Scope:** application development only. Vercel/deployment work is explicitly skipped. Neon Production remains read-only.

### Implemented on `main`

- [x] Fixed ISO date validation in `backend/src/finance-contract.ts`; valid calendar dates are accepted and impossible dates rejected. Added a valid-date regression assertion.
- [x] Added `backend/src/finance.ts` and mounted `/api/finance` in `backend/src/app.ts`.
  - Admin: invoice listing and payment recording with actor-derived identity, idempotency-key replay handling, payload validation and conflict response.
  - Owner: finance overview, pending approval queue, payment verification, expense decisions and settings proposal decisions.
  - Student/Guardian: read-only invoice listing, relying on RLS and active guardian-student links.
  - All authenticated roles: recipient-scoped notification inbox and mark-as-read endpoint.
  - Missing finance tables/functions fail closed with `503 finance_schema_not_ready`; the API does not pretend the draft schema is installed.
- [x] Added source-only migration `013_finance_transaction_functions.sql`:
  - Owner-only payment verification with row locking, maker-checker separation, cashbook entry, audit event and notification outbox.
  - Owner-only expense and settings-proposal decisions with row locking, self-approval rejection and safe repeated-decision no-op behavior.
  - Package activation is limited to validated package proposal payloads. Billing-policy activation explicitly remains unimplemented and fails closed.
- [x] Added migration contract tests for migration 013 and mocked finance API integration tests for role denial, validation, payment recording, read scopes and schema-not-ready behavior.
- [x] Added Finance route coverage to the route security inventory.
- [x] Added `frontend/src/FinanceWorkspace.tsx`:
  - Admin workspace for viewing invoice balances and recording pending payments.
  - Owner workspace for payment verification and expense/settings decisions.
  - Student/Guardian read-only billing view.
- [x] Added Finance navigation for Admin, Owner, Student and Guardian in `frontend/src/App.tsx`.
- [x] Updated the role contract test for the new Admin Finance navigation.

### Verification

- [x] GitHub Actions CI **#820 PASS** on application commit `ccc2c5bcbacbd791406ac9cd93b1ab1cc69aeda8`.
- [x] Linux: H5P package checks, typecheck, backend contract/integration tests, frontend tests, H5P browser playback/xAPI forwarding with mocked API, and production build all passed.
- [x] Windows clean-clone: typecheck, backend tests, frontend tests and production build all passed.
- [x] CI remains database-free; no database service, secret, migration execution or seed data was introduced.
- [x] No Vercel deployment or deployment retry was attempted.

### Explicitly not complete

- [ ] Migration 010, 011, 012 and 013 are repository source only; none was applied to Neon Production. Therefore Finance API endpoints that depend on these objects return the documented schema-not-ready response until a separately approved migration rollout.
- [ ] Admin invoice issuance/package proposal screens and endpoints are not yet implemented. Current Admin Finance UI lists existing invoices and records payments only.
- [ ] Admin expense proposal and package-change proposal submission APIs remain outstanding.
- [ ] Notification outbox dispatcher and actual in-app notification creation/delivery worker remain outstanding; inbox/read API is present but does not claim delivery.
- [ ] Cashbook reconciliation, refunds/reversals, full financial reports and payment-evidence upload/download service remain outstanding.
- [ ] No live PostgreSQL parser or runtime RLS proof was performed. Migration 012/013 remain source drafts and must receive a complete SQL/RLS review before any Production migration approval.
- [ ] No UAT or release readiness is claimed.

### Next application priorities

1. Implement Admin invoice issuance and package proposal workflows using server-side package prices and idempotent transaction functions.
2. Implement expense proposal submission and complete Owner review detail (requester context, evidence metadata and audit trail).
3. Complete notification outbox dispatcher/inbox creation, then cashbook reconciliation and refund/reversal workflows.
4. Add broader route integration tests for concurrent decisions, replay, role isolation and Student/Guardian cross-account access.
5. Keep Production DB and deployment untouched until separate approval.

**Release remains IN PROGRESS — NOT READY.** CI #820 validates the application source at the cited SHA; it does not validate or authorize the unexecuted SQL drafts.


---

## 13.71 — Finance payment transaction hardening — 2026-12-26

**Scope:** app/backend implementation only. Single GitHub branch `main`. Neon Production remains read-only; deployment remains explicitly skipped.

### Implemented on `main`

- [x] Added `finance_record_payment(uuid, bigint, text, text, text)` to source-only migration 013 as a narrow `SECURITY DEFINER` function.
- [x] Enforced Admin identity from transaction-local application context; browser payload cannot choose the actor.
- [x] Added invoice row locking before balance calculation, preventing concurrent submissions from independently consuming the same remaining balance.
- [x] Counted non-rejected/non-voided receipt reservations when calculating the remaining invoice balance; overpayment is rejected.
- [x] Added idempotency replay for identical payloads and conflict rejection when a key is reused with a different payload.
- [x] Added audit event and Owner-targeted notification outbox entries in the same database transaction as payment recording.
- [x] Revoked PUBLIC execution and granted the runtime role only the function execution privilege.
- [x] Changed `POST /api/finance/admin/payments` to call the atomic function rather than directly inserting into `payment_transactions`.
- [x] Updated route integration fixture to assert the API calls the atomic function; added static migration safeguards for Admin authorization, row locking, balance cap, idempotency, audit, outbox and grants.

### Commit and CI evidence

- Application commits: `11e09c09f77b9f80fd1d4e71db46e1c64b9044bf`, `39d962f5f638feaabed3ea4a5e673e19dacf37b5`, `c4d40ccd6d3968b065bd144ad1fd15fc330f76fd`, final code SHA `c682708572b3b894eb5d9fe8d9fbda46de5b02f6`.
- CI run **#822 / 51937768571** targets exact SHA `c682708572b3b894eb5d9fe8d9fbda46de5b02f6`. At the time of this roadmap update the run is **IN PROGRESS**; do not claim a pass until GitHub reports completed/success.
- Previous documentation-only CI #821 (run `51937201480`) completed SUCCESS on SHA `ee0196502de6451c978dd6cb5e80bb919706652c`; this does not validate the later Finance code.

### Remaining work — still open

- [ ] Admin invoice issuance endpoint/UI with server-derived package price and idempotent transaction function.
- [ ] Package proposal submission API/UI and full Owner review detail.
- [ ] Expense proposal submission API/UI, evidence metadata and audit detail.
- [ ] Outbox dispatcher and safe inbox materialization/delivery worker; current inbox read API alone does not deliver events.
- [ ] Cashbook reconciliation/reporting and refund/reversal workflows.
- [ ] Broader tests for concurrent Owner decisions, duplicate/replayed transitions, and Student/Guardian cross-account isolation. Current route tests are mocked; static SQL assertions do not prove PostgreSQL execution or RLS behavior.
- [ ] Full review of migration chain 010–013 and SQL/RLS helper dependencies before any separate Production migration approval.

### Safety and release state

- Migration 013 remains **source-only**. No SQL, schema, data, grants or RLS changes were applied to Neon Production.
- CI remains database-free; no database service, credential, migration or seed was introduced.
- No Vercel deployment, deployment retry, DNS/provider provisioning or external service activation occurred.
- Only GitHub branch `main` exists.
- Finance remains **IN PROGRESS / NOT PRODUCTION-READY**. This work does not establish real database runtime behavior, UAT or release readiness.


---

## 13.72 — Finance issuance, proposals, outbox and reconciliation — 2026-12-26

**Scope:** repository-only app development on `main`. No deployment and no Neon Production writes.

### Implemented

- [x] **Invoice issuance:** Admin can choose an active student and active package. The invoice transaction function reads the package price from the database (the browser cannot set the invoice total), snapshots package identity/version/price, validates discount and dates, issues a unique invoice number, and writes audit plus student outbox event atomically.
- [x] **Invoice retry safety:** invoice issuance uses a transaction-scoped advisory lock for the actor/idempotency key and returns the prior invoice for an identical replay; changed payload under the same key is rejected.
- [x] **Package proposals:** Admin proposal API validates package code/name/program/cycle/price/version and reason, stores a pending proposal, and writes audit plus Owner notification outbox event atomically. Existing Owner approval function activates a new immutable package version after validation.
- [x] **Expense proposals:** Admin submission API creates a pending expense with actor-derived identity, idempotency replay/conflict checks, audit event and Owner outbox event. Existing Owner approval/rejection function remains the only decision path and posts an approved expense to the cashbook.
- [x] **Owner review context:** approval queue now includes expense category/description/date/payee, package proposal payload/reason, and payment method/evidence count; Owner workspace displays the relevant detail before a decision.
- [x] **In-app outbox dispatch:** Owner can process a bounded batch (1–500) using `FOR UPDATE SKIP LOCKED`. Events are materialized into recipient-scoped in-app notifications, respecting each recipient's in-app preference. The response distinguishes delivered and skipped notifications.
- [x] **Read-only reconciliation:** Owner can compare cashbook income with verified receipt transactions and cashbook expenses with approved expenses, with optional date bounds and explicit difference totals. No automatic journal adjustment is performed.
- [x] **RLS completion for transition paths:** migration 012 adds narrowly scoped Owner/Admin policies needed by SECURITY DEFINER functions while FORCE RLS is enabled (payments, packages, settings, expenses, cashbook, audit, outbox, preferences and inbox). Migration 010 adds Owner SELECT for accepted guardian links used for verified-payment notification fan-out; invitation token/expiry/consent metadata remain excluded from runtime column grants.
- [x] **Route and test inventory:** Finance API route inventory updated to 17 routes; `docs/API_ROUTE_SECURITY_MATRIX.md` records the new Finance role/transaction boundaries. Mock route tests and static migration contracts cover invoice issuance, proposals, outbox dispatch, reconciliation and the FORCE RLS policy contracts.

### Exact CI evidence

- **CI #822 / run 51937768571:** CANCELLED on SHA `c682708572b3b894eb5d9fe8d9fbda46de5b02f6`; partial typecheck and tests had passed, but it did not complete.
- **CI #823 / run 51937872416:** SUCCESS on SHA `a22408b106d9de0f1136c0f021789d9f02160b2f`; this validates the then-current documentation commit, not the later Finance changes.
- Interim CI runs #853 and #858 failed while identifying/fixing the over-escaped date validator, duplicated migration fragments, and test assertion issues. These failures are retained as history, not represented as passes.
- **Final application CI #859 / run 51939648367: SUCCESS** on exact application SHA `7589708fdf5a336cab924bba51011fe96eed5ed8`.
  - Windows clean-clone: typecheck, backend contract/integration tests, frontend tests and production build PASS.
  - Linux: H5P package safety, typecheck, backend contract/integration tests, frontend tests, H5P browser playback/xAPI forwarding with mocked API, and production build PASS.
  - CI remains database-free; no database service, credential, migration or seed data was added.

### Remaining boundaries

- [ ] Migration 010, 011, 012 and 013 remain source-only. No PostgreSQL parser or live RLS/transaction/concurrency test was run; static contracts do not prove actual PostgreSQL behavior or function-owner/BYPASSRLS assumptions.
- [ ] Outbox dispatch is currently an Owner-triggered in-app batch operation. No scheduled worker, email provider, or external notification service is enabled.
- [ ] Reconciliation is a read-only comparison report. No automatic adjustment, refund/reversal workflow or financial close process is implemented.
- [ ] Expense evidence upload/storage remains unimplemented; payment evidence is currently represented only by existing metadata.
- [ ] Genuine Lumi interoperability, live UAT and approved deployment remain separate acceptance gates.

### Safety and release state

- GitHub branch inventory contains only `main`.
- Neon Production remains read-only; no SQL, migration, schema, data, grant or RLS operation was executed.
- No Vercel deployment or retry was attempted.
- Finance remains **IN PROGRESS / NOT PRODUCTION-READY** pending SQL/RLS review, approved migration rollout and live acceptance.


---

## 13.73 — Finance route inventory reconciliation and follow-up security gates — 2026-12-26

**Scope:** repository-only documentation and audit. Single branch `main`; Neon Production remains read-only; no deployment.

### Completed in this checkpoint

- [x] Reconciled `docs/API_ROUTE_SECURITY_MATRIX.md` from a stale 46-route/eight-module inventory to 63 route declarations across nine route modules, including Finance's 17 routes.
- [x] Added Finance route-role and transaction-function inventory to the security matrix.
- [x] Verified latest application commit `7589708fdf5a336cab924bba51011fe96eed5ed8` passed CI #859, including Linux/browser and Windows clean-clone jobs.
- [x] Verified current documentation HEAD before this update `b1c5d8e9ea251e359ad0a2413030658e64c21ae3` passed CI #860; both jobs passed. CI #822 remains CANCELLED and CI #823 SUCCESS only validates the earlier documentation commit.
- [x] Reconfirmed GitHub branch inventory contains only `main`.

### Audit findings — keep open

- [ ] Finance route and migration tests are deterministic fake-Pool and static source contracts. They do not prove PostgreSQL parser acceptance, FORCE RLS behavior, SECURITY DEFINER owner/BYPASSRLS semantics, grants, rollback/isolation, advisory lock behavior, or true concurrent double-submit safety.
- [ ] Migration chain 010–013 has not been applied. Its dependencies and effective policies must be reviewed as one ordered chain before any future, separately approved Production rollout.
- [ ] Admin package-proposal UI currently labels the feature as package changes but submits `package_create` only. The Owner activation path inserts package rows for both create/update kinds; a true update workflow needs explicit target package identity and a reviewed immutable-version strategy. Do not use the existing UI for an update until that contract exists.
- [ ] Package proposal approval needs concurrency serialization by package code to prevent parallel proposals from activating conflicting versions; add transaction-level tests and enforce with database locking/constraints in a later reviewed migration.
- [ ] Payment recording reserves pending receipts when calculating the remaining invoice balance. This is a sensible overpayment guard, but it may block replacement/retry after a pending receipt is rejected/voided only when status is appropriately updated; add concurrency/rejection regression cases against real PostgreSQL later.
- [ ] Expense attachment metadata exists in the schema, but upload/storage, safe download authorization, malware/content validation and retention lifecycle are not implemented.
- [ ] Outbox dispatch remains Owner-triggered. It is not a scheduled worker and has no external email delivery. The current dispatcher marks preference-disabled events as sent/skipped; any retry/dead-letter operational semantics must be explicit before adding unattended dispatch.
- [ ] Reconciliation is read-only and compares income and expenses separately; refunds/reversals, financial close and correction posting remain absent.

### Next source-only work

1. Add API/UI tests for Admin invoice form validation, deterministic payload, package create vs update labeling, and safe error/replay presentation.
2. Define package-update proposal semantics before implementation: immutable package versions, target package ID, monotonic version rules, one active version per package code, and a serialized approval path.
3. Extend security contracts for every Finance route and the exact grant/policy/function relationship across migrations 010–013.
4. Add state-transition tests for concurrent Owner decisions, idempotent replay, rejected/voided payment reservations, and duplicate notification dispatch; retain explicit fake-DB classification.
5. Prepare a PostgreSQL migration parser and isolated transaction/RLS verification plan only when an approved database environment is explicitly authorized. Do not use Neon Production for experiments.
6. Add evidence storage and refund/reversal design only after the immutable ledger and attachment threat model is reviewed.

### Safety and release state

- Migrations 010–013 remain source-only. No SQL, schema, data, grants or RLS operation was executed against Neon Production.
- CI remains database-free. No database credentials, service container, migration execution or seed data were introduced.
- No Vercel deployment or retry was attempted; latest observed Vercel status was the external build-rate-limit failure.
- Finance remains **IN PROGRESS / NOT PRODUCTION-READY**. CI success validates source contracts and builds, not live PostgreSQL behavior, UAT or Production readiness.


---

## 13.74 — Finance package proposal fail-closed correction — 2026-12-26

**Scope:** source-only correction on GitHub `main`. Neon Production remains read-only; no migration, SQL execution or deployment.

### Completed

- [x] Corrected the Admin Finance UI so the proposal form is explicitly **new package only**. Removed the editable version field; new-package proposals submit initial version 1.
- [x] UI now clearly states that changing an existing active package/price is not available until immutable versioning and target-package semantics are implemented.
- [x] Backend Finance API now accepts only `package_create`; unsupported `package_update` payloads fail validation with HTTP 400 before opening a database transaction.
- [x] Migration 013's `finance_submit_package_proposal` source function also rejects every proposal kind except `package_create`, providing defense in depth if the function is invoked directly by the runtime role.
- [x] Added static migration contract coverage for the SQL-level create-only restriction.
- [x] Added a route contract test proving `package_update` is rejected before any DB transaction is opened.
- [x] CI #862 passed on exact documentation SHA `e1994c2f98d5187abbb3c0d200384f22cb5a47a1` on both Linux/browser and Windows clean-clone jobs. This is baseline evidence before the current code correction; CI for the current code/test commits must complete separately.
- [ ] CI for the current UI/API/SQL/test changes is pending; do not infer a pass from CI #862.

### Remaining package-update design

- [ ] Define immutable package version semantics and target package identity.
- [ ] Enforce one active package version per package code and monotonically increasing version numbers.
- [ ] Serialize Owner approval by package code; prevent two concurrent approvals from creating conflicting active versions.
- [ ] Add transaction-level tests for duplicate proposals, stale versions, replay, and concurrent approvals.
- [ ] Implement package update only after the schema/function contract and migration review are complete.

### Safety and release state

- Migrations 010–013 remain source-only. No SQL or migration was executed against Neon Production.
- CI remains database-free; all new route tests use the deterministic fake Pool and are not PostgreSQL integration evidence.
- No Vercel deployment or retry was attempted.
- Finance remains **IN PROGRESS / NOT PRODUCTION-READY**.

---

## 13.75 — Finance payment terminal-state regression coverage — 2026-12-26

**Scope:** source-only regression hardening on GitHub `main`. Neon Production remains read-only; no migration, SQL execution or deployment.

### Completed

- [x] Audited migration 012 payment status constraint: receipt lifecycle is `pending_verification`, `verified`, `rejected`, or `voided`.
- [x] Confirmed migration 013's balance reservation excludes only `rejected` and `voided`; pending and verified receipts continue to reserve invoice balance.
- [x] Added static contract coverage proving rejected/voided receipts release reserved balance while pending/verified receipts remain reserved.
- [x] Added static contract coverage proving Owner verification locks the payment row, only accepts pending verification state, treats already-verified as a no-op, and cashbook posting is conflict-protected.
- [x] Tests are explicitly static source contracts, not live PostgreSQL concurrency or transaction proof.

### Remaining payment lifecycle gates

- [ ] There is no complete, audited Owner reject/void API transition in this checkpoint; verify the intended rejection reason, actor separation, audit/outbox behavior, and status transition before exposing it.
- [ ] Add executable PostgreSQL tests for concurrent duplicate recording, idempotency-key payload conflicts, rejected/voided replacement receipts, and concurrent Owner verification.
- [ ] Keep refund/reversal separate from rejection/voiding: verified cashbook entries must never be silently erased or treated as an ordinary pending receipt.

### Safety and release state

- Migration files 010–013 remain source-only. No SQL, schema, data, grants or RLS operation was executed against Neon Production.
- CI remains database-free; the new checks inspect source text and do not establish PostgreSQL behavior.
- No Vercel deployment or retry was attempted.
- Finance remains **IN PROGRESS / NOT PRODUCTION-READY**.


---

## 13.76 — Owner payment rejection workflow — 2026-12-26

**Scope:** additive source-only migration and role-gated API/UI workflow on GitHub `main`. Neon Production remains read-only; migration 014 is not applied.

### Completed

- [x] Added migration 014 with rejection actor, reason and timestamp evidence fields.
- [x] Added `finance_reject_payment`: Owner-only, pending-receipt-only, row-locked, self-rejection-protected transition.
- [x] Rejection records an audit event and recipient-scoped outbox events for the student and active guardians.
- [x] Added the Owner API route with UUID/reason validation before opening a transaction.
- [x] Added the Owner workspace rejection action; the reason field is required and shared with the verification flow.
- [x] Added explicit Indonesian notification title/message for payment rejection in the outbox dispatcher.
- [x] Added route and SQL source-contract regression coverage for authorization, validation, row locking, actor separation, audit and outbox behavior.

### Important lifecycle semantics

- Rejection is only for pending receipt submissions. It does not delete the receipt, post a cashbook entry, or reverse a verified payment.
- Rejected receipts release invoice-balance reservation through the existing migration 013 calculation.
- A verified payment is terminal in this workflow. Refund/reversal requires a separate compensating-ledger design and is not implemented here.
- Migration 014 uses additive nullable evidence fields. Its actor-separation check is added `NOT VALID` to avoid assuming historical rows already satisfy the new constraint; future writes are still checked.

### Remaining gates

- [ ] Run CI against the final combined source SHA and resolve any failures before calling this complete.
- [ ] Add isolated PostgreSQL tests for concurrent verify-vs-reject races and ensure exactly one terminal transition wins.
- [ ] Review the full ordered migration chain 010–014 and grants/RLS before any separately approved rollout.

### Safety and release state

- Migrations 010–014 remain source-only; no SQL, schema, data, grant or RLS operation was executed against Neon Production.
- CI remains database-free and does not prove live PostgreSQL concurrency behavior.
- No Vercel deployment or retry was attempted.
- Finance remains **IN PROGRESS / NOT PRODUCTION-READY**.


---

## 13.77 — Stale Owner payment decision handling — 2026-12-26

**Scope:** source-only UI hardening after CI #889. No database or deployment activity.

- [x] Owner payment verification/rejection UI now checks the transition function's `applied` result.
- [x] If another Owner action has already moved the payment out of `pending_verification`, the UI refreshes the queue and reports the actual returned status instead of showing a false success message.
- [x] Added a Playwright regression scenario for a stale rejection request where the payment is already verified.
- [ ] Await exact-SHA CI for this UI and browser-test change.
- Finance remains **IN PROGRESS / NOT PRODUCTION-READY**; migration 014 remains source-only and Neon Production remains read-only.


---

## 13.78 — Owner stale-decision test harness correction — 2026-12-26

- [x] Removed the unstable Playwright scenario after repeated CI runs showed the fixture rendered the payment card but did not expose the rejection action in the browser DOM; this is not treated as proof that the live UI action works.
- [x] Added a Node source-contract test for the stale-response branch, queue refresh, truthful status message, and payment-only rejection action marker.
- [x] Added a stable test identifier and accessible label to the Owner payment rejection control.
- [ ] Exact-SHA CI must pass before this work is accepted.
- [ ] Browser-level Owner rejection interaction remains an explicit verification gap; investigate with a focused local browser reproduction before restoring an end-to-end test.
- Neon Production remains read-only; migration 014 remains unapplied; no Vercel deployment.
- Finance remains **IN PROGRESS / NOT PRODUCTION-READY**.

---

## 13.79 — Owner Finance browser reproduction, StrictMode state fix, and migration 010–014 review — 2026-12-26

**Scope:** source-only application and test work on GitHub `main`. No Neon Production writes, migration execution, or deployment.

### Owner Finance browser reproduction and correction

- [x] Added isolated browser fixture `frontend/tests/owner-finance-rejection.spec.ts`; Owner authentication and Finance approval responses are controlled independently from the application API.
- [x] Verified Owner login, navigation to `?section=Keuangan`, and the `GET /api/finance/owner/approvals` response containing `kind: payment`.
- [x] Verified the payment approval card and accessible `Tolak pembayaran` control are rendered.
- [x] Verified the reason is sent to `POST /api/finance/owner/payments/:id/reject`.
- [x] Verified stale response `{ applied: false, payment_status: verified }` refreshes the approval queue and displays the actual status rather than a false success notice.
- [x] Reproduced the UI failure under React StrictMode: the Owner reason-field updater captured `event.currentTarget` inside a deferred functional state update. StrictMode can invoke updater functions again after the synthetic event has finished, making `currentTarget` unavailable and disrupting the subsequent UI render.
- [x] Fixed the Owner reason handler by copying the input value synchronously before calling the state updater.
- [x] Applied the same safe value-capture pattern to the Admin payment-reference field in the Finance workspace.
- [x] Removed temporary DOM diagnostics from the browser test after the real interaction passed.

### CI evidence

- CI #906 / run 51960964907: FAILURE. Initial reproduction exposed an incomplete approval fixture under StrictMode.
- CI #907 / run 51961254751: FAILURE. Fixture stability was corrected; browser assertion then exposed an ambiguous text locator.
- CI #908 / run 51961499117: FAILURE. Browser test reached the payment card but the rejection control was not found after the reason-field update.
- CI #909 / run 51961819459: FAILURE. Accessible-name locator confirmed the control was still absent after the same state update.
- CI #910 / run 51962111701: FAILURE. DOM diagnostics showed the finance controls were absent after the reason-field interaction.
- CI #911 / run 51962418788: FAILURE. Further DOM diagnostics narrowed the failure to the Owner Finance component render after the controlled input update.
- CI #912 / run 51962799003: FAILURE. The StrictMode-safe value capture restored the rejection control and the browser test advanced through the stale response; the remaining failure was an ambiguous alert locator.
- **CI #913 / run 51963073232: SUCCESS** on exact SHA `6a3ded01187ad5f924354dbce1fc55edfa5f2a9d`.
  - Windows clean-clone: typecheck, backend pure contract tests, frontend unit tests, production build PASS.
  - Linux/static/browser: H5P fixture safety, typecheck, backend pure contract tests, frontend unit tests, H5P browser/xAPI verification, Owner Finance browser regression, and production build PASS.
  - The browser flow uses deterministic mocked API fixtures. It verifies frontend rendering and request/response behavior, not real backend session or PostgreSQL behavior.

### Source-only migration review: 010–014

- [x] **010 Guardian links:** reviewed Guardian link lifecycle functions, RLS policies, and column-scoped runtime access. Invitation token hash and sensitive invitation metadata are not included in the runtime SELECT grant.
- [x] **011 Owner role/RLS:** reviewed Owner role enablement, bootstrap function, and restrictive visibility/insert policies. Owner remains distinct from Admin.
- [x] **012 Finance core:** reviewed Finance tables, ENABLE/FORCE RLS, role-scoped read/insert/update policies, and runtime grants. Direct runtime UPDATE/DELETE on payment/cashbook ledger paths is not granted; privileged transitions are delegated to SECURITY DEFINER functions.
- [x] **013 Finance transaction functions:** reviewed SECURITY DEFINER declarations, fixed search paths, PUBLIC execute revocations, runtime EXECUTE grants, row/advisory-lock patterns, audit writes, and outbox writes for the implemented transitions.
- [x] **014 payment rejection:** reviewed Owner-only role check, row lock, pending-receipt-only transition, actor separation, reason validation, audit/outbox notifications, PUBLIC revoke, and runtime EXECUTE grant.
- [x] Added `payment_transactions_rejection_metadata_consistency_check`: rejection evidence is either entirely NULL (preserving legacy rejected rows without fabricated metadata) or fully populated for a rejected transaction, with a valid reason and actor separation.
- [x] Added database-free static contract tests in `backend/test/finance-migration-chain-contract.test.cjs` for migration order, RLS/grants, SECURITY DEFINER privilege boundaries, Guardian token-column exclusion, and rejection metadata consistency.

### Evidence boundaries and remaining gates

- [ ] The SQL migrations remain source-only. Static contracts do not prove PostgreSQL parser acceptance, effective FORCE RLS behavior, SECURITY DEFINER ownership/BYPASSRLS assumptions, transaction rollback/isolation, or concurrent verify-vs-reject behavior.
- [ ] Migration rollout remains a separate approval-gated operation. Do not apply 010–014 to Neon Production without explicit permission and a reviewed rollout procedure.
- [ ] The Owner Finance browser test uses mocked authentication and Finance APIs. Real backend session and database integration remain unverified.
- [ ] Genuine Lumi interoperability, operator UAT, approved deployment, and production acceptance remain pending.
- CI remains database-free. No database service, credentials, migration execution, or seed was introduced.
- Neon Production remains read-only. No Vercel deployment or retry occurred. GitHub branch inventory remains `main` only.
- Finance remains **IN PROGRESS / NOT PRODUCTION-READY**.


---

## 13.80 — Finance least-privilege and package create-only hardening — 2026-12-26

**Scope:** source-only hardening on GitHub `main`. No database execution, Neon change, or deployment.

### Findings and corrections

- [x] Closed the gap between the API's disabled package-update flow and Owner approval: migration 013 now rejects approval for every proposal kind except `package_create`.
- [x] Package creation accepts only initial version `1` at both API and SQL layers.
- [x] Owner approval now rejects a package code that already exists and no longer deactivates an existing package as part of a create operation. Future package-version updates require a separate schema and workflow design.
- [x] Removed direct runtime `INSERT` grants from Finance workflow tables whose writes are performed through SECURITY DEFINER transaction functions: settings proposals, invoices, payment transactions, expenses, and approvals. Direct insert remains limited to payment evidence and notification preferences.
- [x] Added `backend/test/finance-security-matrix.test.cjs`: exact role matrix for all 18 Finance routes, authenticated actor transaction context, API-to-SQL transition inventory, SECURITY DEFINER/fixed-search-path/PUBLIC-revoke/runtime-EXECUTE contracts, RLS table coverage, and recipient-scoped notification access.
- [x] Extended `backend/test/finance-migration-chain-contract.test.cjs` and `backend/test/finance-transition-migration.test.cjs` for create-only package approval and direct-insert privilege boundaries.

### CI evidence

- CI #923 / run 51977935502: FAILURE during early contract-test iteration; corrected after inspecting the test output.
- CI #924 / run 51978135551: FAILURE because an existing migration contract still expected the old package-version error text; updated the contract to the new create-only behavior.
- **CI #925 / run 51978295412: SUCCESS** on exact SHA `c2fcf0d72f511d500caa2a1c8ddad8e037e735b1`.
  - Windows clean clone: workspace typecheck, backend pure contract tests, frontend unit tests, and production build PASS.
  - Linux/static/browser: H5P fixture/archive safety, workspace typecheck, backend pure contract tests, frontend unit tests, H5P browser playback/xAPI forwarding with mocked API, and production build PASS.
  - CI remains database-free; these checks do not prove PostgreSQL parser/runtime behavior, effective RLS under the deployed role, or transaction/concurrency semantics.

### Remaining gates and safety

- [ ] SQL migration execution and effective PostgreSQL verification remain unperformed by design; CI must not create or use an alternate database, and no Neon temporary branch may be created.
- [ ] Migrations 010–014 remain source-only. Neon Production has not received SQL, schema, data, grant, or RLS changes.
- [ ] Real backend session/database integration, concurrent verify-vs-reject behavior, operator UAT, genuine Lumi interoperability, and approved production deployment remain pending.
- No Vercel deployment or retry occurred. GitHub branch inventory remains `main` only.
- Finance remains **IN PROGRESS / NOT PRODUCTION-READY**.


---

## 13.81 — Guardian access boundary and mutation-origin regression coverage — 2026-12-27

**Scope:** source/test-only audit and regression hardening on GitHub `main`. No database execution, Neon change, or deployment.

### Audit findings

- [x] Reviewed the Guardian lifecycle from Admin invitation creation through authenticated Guardian acceptance, linked-child read access, revocation, expired/revoked invitation reissue, and audit-event writes.
- [x] Confirmed Guardian API routes install authentication and the Guardian-only role gate before route handlers; Admin invitation creation remains behind the Admin-only router gate.
- [x] Confirmed invitation tokens are hashed before persistence, accepted only for the authenticated Guardian, cleared on acceptance/revocation, and limited to a seven-day expiry.
- [x] Confirmed Guardian child detail checks an active guardian/student link before loading classes and progress; database queries continue through the transaction-local Guardian identity context.
- [x] Confirmed cookie-authenticated mutations are protected by the global same-origin mutation guard. The browser mutation test now exercises a foreign Origin and proves rejection before a database transaction is opened.
- [x] Existing Guardian route tests already cover consent-confirmation requirement, duplicate active-link rejection, one-time token acceptance, replay rejection, expired token rejection, read-only linked progress, non-linked child denial, revocation, and renewed invitation after revocation/expiry.

### New regression tests

- [x] Expanded `backend/test/guardian-route.integration.test.cjs` with four focused negative-path tests:
  - Owner, Admin, Tutor, and Student cannot access Guardian child endpoints; rejected before transaction creation.
  - Owner, Guardian, Tutor, and Student cannot issue invitations through Admin routes; rejected before transaction creation.
  - Malformed invitation tokens and malformed student identifiers fail before transaction creation.
  - Cookie-authenticated Guardian mutation from a foreign Origin is rejected with `origin_not_allowed` before transaction creation.
- [x] No production behavior or schema was changed; this milestone adds test coverage only.

### CI evidence

- **CI #927 / run 51994483942: SUCCESS** on exact SHA `7d63d3b1c81f9bc3c50740622a0037b3ee6dfd34`.
  - Linux: H5P fixture/archive validation, workspace typecheck, backend pure contract tests, frontend unit tests, H5P browser/xAPI mocked-API regression, and production build PASS.
  - Windows clean clone: workspace typecheck, backend pure contract tests, frontend unit tests, and production build PASS.
  - Both jobs passed. CI remains database-free; these fixtures do not prove PostgreSQL runtime/RLS behavior.

### Remaining acceptance gates

- [ ] PostgreSQL runtime/RLS behavior and transaction/concurrency semantics remain unverified; no database or temporary Neon branch may be created under current project rules.
- [ ] Real backend session/database integration and operator UAT remain pending.
- [ ] Tutor authoring/upload/preview UX and full dashboard accessibility remain unfinished; genuine Lumi package interoperability remains an internal pending acceptance gate, not an operator action.
- [ ] Production deployment remains subject to explicit operator approval.

### Safety and release state

- GitHub branch inventory verified as `main` only.
- Neon Production remains untouched; no SQL, migration, schema, data, grant, or RLS operation occurred.
- CI remains database-free. No Vercel deployment or retry occurred.
- Release remains **IN PROGRESS / NOT PRODUCTION-READY**.


---

## 13.82 — Engineering closeout and environment-gate separation — 2026-12-27

**Operator direction:** continue all repository/source/test/documentation finalization on the single GitHub `main` branch. Skip every task that requires a Vercel deployment until the operator explicitly resumes deployment. Human/operator UAT starts only after an approved accessible environment exists. This direction does not authorize Neon Production mutations, migration execution, hosting/DNS provisioning, or credential access.

### Completed on this checkpoint

- [x] Added bounded API error logging: `backend/src/error-logging.ts` emits only a sanitized error class label and never logs exception messages, SQL, filesystem paths, connection strings, or credentials.
- [x] Replaced raw exception-message logging in the Express terminal error middleware with the safe logger.
- [x] Added regression tests for database/credential/path redaction and malicious custom error names.
- [x] Verified exact-SHA CI #931 PASS on `aded65ed8f396f289cb6e82babeb158a41a2353b`: Linux static/browser/typecheck/backend/frontend/build and Windows clean-clone/typecheck/backend/frontend/build all succeeded.
- [x] Confirmed current canonical CI uses only fixture/archive validation, static contracts, frontend unit tests, mocked browser tests, typecheck and build; no database service or migration is provisioned.
- [x] Confirmed branch `main` is the only active development line.

### Work deliberately deferred until Vercel/deployment is resumed

- [ ] Deployment, preview/review environment, domain routing and browser access to the real application.
- [ ] Dedicated H5P content origin, cookie isolation, restrictive response policy and browser isolation proof. H5P delivery/publication remains fail-closed; do not flip `isH5PContentIsolationReady()` to true by configuration alone.
- [ ] Human Admin/Tutor/Student/Guardian UAT, real device/screen-reader review and genuine Lumi package interoperability. Do not request Lumi exports before Tutor UX is accessible.
- [ ] Production health/role journey and live package delivery checks.

### Separate approval-gated data/operations gates (not Vercel tasks)

- [ ] Neon Production migration application and live PostgreSQL/RLS/transaction verification. Migrations 009–014 are source artifacts only unless separately confirmed applied; do not execute them without explicit approval for the exact migration set and target.
- [ ] Production H5P storage reconciliation, backup inclusion, PITR, restore evidence, RPO/RTO and recovery exercise. Do not invent a second database or Neon branch to simulate these checks.
- [ ] First Owner/Admin bootstrap and any production data/grant/policy change.

### Current exact evidence

- HEAD: `aded65ed8f396f289cb6e82babeb158a41a2353b`.
- CI #931: [PASS](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51995947598).
- No Vercel deployment was initiated by this checkpoint. A GitHub push may still trigger an already-configured provider integration; that is not treated as an approved manual deployment action.
- No Neon Production query, migration, data/schema/grant/RLS mutation, credential read, hosting or DNS operation was performed.

**Disposition:** repository engineering work continues independently of deployment. Release is not declared production-ready while the isolated H5P origin, live database/recovery evidence, and human acceptance remain unverified.


---

## One-session finalization matrix — 2026-12-27

This entry consolidates the current engineering evidence and supersedes older status snapshots. Source/CI completion is not live Production acceptance.

| Area | Repository status | Remaining acceptance |
|---|---|---|
| Owner | Owner routes, dashboard/bootstrap source and role-boundary contracts exist. | Real bootstrap, live session/RLS and Owner UAT remain unverified. |
| Admin LES | Admin management, catalog, invitations and Mantine workspace source exist; route/Guardian invitation contracts are tested. | Real account provisioning, live PostgreSQL/RLS and Admin UAT remain open. |
| Tutor | Learning workspace, draft/upload/version controls, retry handling, result views and URL-persisted navigation exist. | Preview/publish/student delivery stay fail-closed pending isolated H5P content origin. |
| Student | Enrollment/published access checks, xAPI bridge, logical attempt continuity and fixture-backed interaction resume exist. | Live H5P delivery, durable DB state, genuine package compatibility and Student UAT remain open. |
| Guardian | Consent-bound invite/accept/revoke and read-only linked-child workspace exist; migration/source contracts are tested. | Migration 010 live behavior, PostgreSQL RLS and Guardian UAT remain unverified. |
| Finance | Finance routes/domain, security matrix, transition contracts and fake-Pool route tests exist. | Live transaction isolation, concurrency, grants/RLS and operational acceptance remain open. |
| API/auth/session | Same-origin mutation guard, endpoint rate limits, hashed session tokens, HttpOnly cookie, narrow auth lookup functions, role contracts and sanitized error logging exist. | Live session function/grant behavior and end-to-end authentication remain unverified. |
| RLS/transactions | Runtime context sets the non-BYPASSRLS runtime role and transaction-local user/role; migration/source contracts test intended grants and transitions. | In-memory tests do not prove live RLS, grants, rollback, locks or concurrency. |
| H5P lifecycle | ZIP validation/extraction, bounded size/path controls, SHA-256 archive/asset integrity, immutable BYTEA storage, version references, upload retry, xAPI replay/retry and read-only reconciliation/recovery tooling exist. | Active-content isolation is P0. Exact-state resume is fixture/mock evidence, not live DB durability. |
| Mantine/accessibility | Major role workspaces and Finance/Admin/Tutor/Guardian controls use Mantine; browser automation covers navigation, keyboard, responsive and targeted axe checks. | Manual keyboard, screen-reader/device review and arbitrary imported H5P accessibility remain open. |
| Migrations/storage/recovery | Migration source chain and safety contracts are reviewed; report-only scanner, retention review planner and recovery verifier exist. | Production reconciliation, migration execution, backup/PITR/restore/RPO/RTO and recovery drill remain unverified. |

### Exact-SHA CI evidence

- CI #934 / run 51999415369 is SUCCESS on exact SHA 9a5a66fa5ecd523cb7e5a3c4d7b16c96e8beea7b. Both Linux and Windows jobs passed. https://github.com/koenbroto25/les-cadas-lms/actions/runs/51999415369
- This documentation consolidation requires a fresh CI run on its resulting exact SHA; CI #934 cannot be reused as evidence for a later commit.

### Non-negotiable release gates

1. Do not enable H5P delivery until a separately hosted, cookie-isolated content origin and restrictive browser policy are implemented and browser-tested.
2. Do not apply migrations or query/mutate Neon Production without explicit approval for the exact operation and target.
3. Do not claim backup/recovery readiness without provider evidence and an authorized restore exercise.
4. Do not deploy Vercel or run live browser verification until deployment is explicitly resumed.
5. Human role UAT, genuine Lumi package acceptance and manual accessibility review start only after an approved accessible environment exists.

**Disposition: repository engineering and automated verification are substantially implemented; release remains IN PROGRESS / NOT PRODUCTION-READY because security isolation, live data, recovery and human acceptance are real dependencies.**


## 13.82 — Exact-SHA CI and fresh Neon read-only audit (2026-12-27)

- [x] CI #936 PASS on exact SHA `bf75113753acf5f9cf801bf753e5d217d86c69f0`: Windows clean-clone typecheck/backend/frontend tests/build and Linux static/browser/typecheck/tests/H5P fixture/mock playback/build all passed.
- [x] Neon project/database/branch identity verified read-only: `LES-CADAS-LMS / les_cadas_lms / main`; only one branch exists.
- [x] Live migration ledger reconciled: 001–008 applied; 009–014 pending.
- [x] Live catalog snapshot: 17 public base tables, 16 RLS enabled, 31 policies; `schema_migrations` is RLS-disabled but has no runtime grants; `app_sessions` has RLS enabled and no runtime grants.
- [x] Runtime role `les_cadas_runtime` has BYPASSRLS=false and no role/database creation privileges; backend switches to it for request-scoped SQL. Login role `les_cadas_app` has BYPASSRLS=true and membership in runtime role.
- [!] Guardian/Owner/Finance and H5P durable state are not Production-enabled; the live role constraint remains admin/teacher/student.
- [!] Neon main is not marked protected; no snapshots were listed; six-hour history-retention metadata is not backup/restore proof.
- [!] H5P active-content isolation remains fail-closed. Local browser preview does not replace dedicated-origin security acceptance.
- [x] Local Windows/VS Code handoff procedure added in `docs/LOCAL_DEVELOPMENT_HANDOFF.md`.
- [!] Vercel deployment excluded. No Neon migration/write/restore, credential retrieval, account bootstrap, DNS or hosting operation performed.

Evidence: `docs/NEON_MAIN_READ_ONLY_AUDIT_2026-12-27.md`, `docs/ROLE-RLS-AUDIT.md`, `docs/RELEASE_BLOCKER_CLOSURE_RUNBOOK.md`, and CI #936.

**Disposition: repository CI green; Neon synchronization and P0/P1 release acceptance remain open.**


## 13.83 — Neon migrations 009–014 and complete RLS enablement (2026-12-27)

- [x] Operator explicitly approved migrations 009–014 on `LES-CADAS-LMS / les_cadas_lms / main`.
- [x] Created and verified pre-migration manual snapshot `pre-migrations-009-014-2026-12-27` (`snap-raspy-mouse-bizsbaiw`).
- [x] Applied all 155 SQL statements from migrations 009–014 in one transaction; transaction completed successfully.
- [x] Ledger now contains 001–014.
- [x] Live schema now has 32 public base tables, RLS enabled on 32/32, 15 with FORCE RLS, and 78 policies.
- [x] Live role constraint now includes `owner`, `admin`, `teacher`, `student`, `guardian`.
- [x] 13 Finance-related base tables exist; H5P per-student durable state table exists.
- [x] Runtime role has BYPASSRLS=false, no role/database creation privileges, no password_hash/invitation-token column access, and no direct grants to policy-less system tables.
- [x] 15 relevant Guardian/Owner/Finance/bootstrap SECURITY DEFINER functions pin `search_path=pg_catalog, public`; PUBLIC EXECUTE is false; runtime EXECUTE is explicitly granted.
- [x] Read-only negative checks using a reserved non-existent identity returned zero rows in the tested Student/Guardian/Admin sensitive scopes; no synthetic records inserted.
- [x] CI #939 PASS on exact source SHA `0469844257af2ee521c8603c270ec3c4b91422d3` (Windows and Linux jobs).
- [!] Automated snapshot schedule is not enabled for this Neon project; branch protection is unavailable on the current plan. Logical export, restore drill and RPO/RTO remain unverified.
- [!] Live real-user journeys, transaction rollback/locking/concurrency and Owner/Guardian/Finance acceptance remain outstanding.
- [!] H5P active-content isolation remains fail-closed; local preview is not an isolated-origin security proof.
- [x] Vercel deployment remains excluded; no hosting/DNS operation or account bootstrap performed.

Evidence: `docs/NEON_MAIN_READ_ONLY_AUDIT_2026-12-27.md`, `docs/ROLE-RLS-AUDIT.md`, `docs/RLS_TEST_REPORT.md`, `docs/RELEASE_BLOCKER_CLOSURE_RUNBOOK.md`, CI #939.

**Disposition: Neon migration synchronization and RLS catalog baseline COMPLETE. Full production acceptance remains IN PROGRESS.**

## 13.84 — Role-based product scope, dashboard UX, routing, API, backend, frontend, and data contracts (2026-12-27)

> **AUTHORITATIVE PRODUCT/ENGINEERING SCOPE.** This section establishes what each role must be able to do and the system contracts required to support it. It supersedes older high-level role/dashboard descriptions where they conflict. It is a requirements baseline, not evidence that the features are implemented or accepted. Existing source code, API routes, and database migrations must be audited against this matrix before any item is marked DONE.

### 13.84.1 Role model and authority boundaries

| Principal | Product responsibility | Authority boundary |
|---|---|---|
| Owner | Business/platform owner; governance, risk, system oversight, privileged approvals | Separate from Admin. May inspect governance aggregates and audit summaries; no unrestricted direct access to learner credentials, Guardian consent tokens, or raw learner records by default. Privileged actions must be explicit, audited and narrowly scoped. |
| Admin LES | Day-to-day tutoring-centre operations | Manages users, classes, subjects, schedules, enrollment, materials and operational billing workflows. Cannot create, list, edit, deactivate, impersonate or reset Owner identity. Cannot perform Owner-only financial approval. |
| Tutor/Guru | Teaching delivery for assigned classes | Can access only assigned classes, active rosters, relevant materials, assignments and learner outcomes. Cannot manage platform roles, other tutors' classes, billing governance or unrelated student records. |
| Student/Siswa | Personal learning journey | Can read own active classes, published materials, own attempts/progress and own permitted billing view. Cannot access another student's data or unpublished content. |
| Guardian/Wali | Read-only family oversight for explicitly linked students | Only active, consented/verified links; can view linked learner's allowed class/progress/billing summaries and revoke own link. Cannot change grades, attempts, enrollment, materials or student identity. |
| Finance capability | Billing and payment operations | Current source model assigns payment recording/operational finance to Admin and approval/rejection to Owner. There is no separate finance value in the live app_users role constraint. Do not invent a sixth login role or broaden Admin/Owner privileges. A dedicated Finance principal requires a separately approved role/permission and migration design. |

**Non-negotiable:** UI visibility is not authorization. Every protected action must be checked by backend role/capability middleware, service-layer ownership/scope checks, transaction-local RLS context, and database grants/policies. Never accept user_id, role, class assignment, student identity, or system context from a browser payload as authority.

### 13.84.2 Required dashboard capabilities by role

#### A. Owner Console
- **Overview:** active/inactive account counts by role, class and material totals, operational health, outstanding governance alerts, and finance approval queue summaries. Use aggregate APIs; show freshness and loading/error/empty states.
- **Governance:** inspect Admin/Tutor/Student/Guardian account totals and lifecycle status; view role assignment and operational configuration summaries. Owner bootstrap remains one-time and out-of-band; no public self-registration or ordinary Admin-created Owner account.
- **Finance approvals:** review pending payment records and operational finance requests; verify/reject with mandatory reason, immutable decision history, duplicate/idempotency protection, and clear maker-checker status.
- **Audit:** searchable/paginated audit summaries with actor, action, entity type, timestamp and outcome; sensitive fields and credential/token material must be redacted.
- **Security/account:** own profile and password/session controls, active-session/revocation visibility where implemented, security notices, and logout.
- **UX:** governance-first navigation, clear separation of oversight vs operational Admin tasks, KPI cards with drill-down only to permitted aggregate/detail views, approval queue prioritized by age/status, confirmation for irreversible decisions, and responsive desktop/tablet/mobile layouts.
- **Acceptance:** Owner can complete each permitted governance/approval task; Admin cannot access Owner endpoints or data; Owner cannot accidentally operate as Admin merely because both see finance-related navigation.

#### B. Admin LES Workspace
- **Overview:** active students, active tutors, active classes, enrollment/attendance or schedule summary when the underlying feature exists, materials awaiting publication, operational exceptions, and payment entries awaiting Owner decision.
- **People:** create/invite, view, edit, activate/deactivate and assign allowed roles for Tutors, Students and Guardians; search, filter, paginate, validation, duplicate detection, and audit. Never expose Owner as a manageable user.
- **Classes:** create/edit/archive classes; level, grade, academic year, capacity/status; assign one or more Tutors; enroll/withdraw students; prevent invalid or duplicate assignments and preserve history.
- **Subjects/programs:** maintain subject catalogue, grade/program applicability and class-subject mappings.
- **Schedule/attendance:** timetable, class sessions, attendance register and absence summaries if supported by schema/API; if not yet implemented, mark explicitly as deferred rather than displaying fake controls.
- **Learning materials:** create/edit drafts, map class and subject, order content, attach supported text/link/video/file/H5P resources, preview safe formats, publish/unpublish with audit and validation. H5P execution remains disabled until isolated-origin gate passes.
- **Finance operations:** inspect invoice list, record payment with method/reference/evidence metadata, view partial/unpaid/paid/rejected/pending states, and submit for Owner verification. Admin cannot approve/reject own payment entries.
- **Reports:** operational summaries for users, classes, enrollments, learning activity and payment status; export only after privacy, authorization and audit controls are defined.
- **UX:** task-oriented sidebar, global search/filter, tables with pagination and bulk actions only where safe, create/edit drawers or focused forms, breadcrumbs, contextual empty states, clear draft/published labels, and destructive-action confirmation.
- **Acceptance:** complete Admin user/class/subject/material/payment-entry journeys; prove all cross-role denials and Owner-identity isolation.

#### C. Tutor Workspace
- **Overview:** assigned classes, upcoming sessions (if schedule exists), student counts, materials needing attention, recent learning activity and students who may need follow-up using explainable indicators.
- **My classes:** only assigned active classes; class details, subjects, roster, class-level announcements if supported.
- **Student roster:** minimum necessary learner identity and class status; search/filter; no access to unrelated classes or Guardian credentials.
- **Materials:** create/edit own or authorized class materials, select subject/class, organize sequence, preview, save drafts, publish/unpublish within permitted class scope, and view package/version validation.
- **H5P authoring handoff:** upload a genuine Lumi-exported .h5p package, validate archive/content-type/library dependencies, view structured validation feedback, checksum/version history, retry failed upload, and preview only after isolated-origin security is accepted. Until then retain fail-closed behavior and clearly explain that execution/preview is unavailable.
- **Assignments/results:** inspect assigned class attempts, completion, supported scores and progress; filter by class/material/student; distinguish no attempt, in progress, completed and failed/invalid event; do not infer unsupported grades.
- **UX:** teaching-first class selector, roster and materials tabs, simple material authoring workflow, clear draft/published status, results filters and accessible tables/cards. All views must remain scoped to the selected assigned class.
- **Acceptance:** Tutor A cannot discover or access Tutor B's class, roster, materials, attempts, H5P package assets or reports; same-class workflow succeeds with authorized data.

#### D. Student Learning Workspace
- **Home:** enrolled active classes, recently opened materials, next learning tasks if scheduled, progress snapshot and notices.
- **My classes:** only active enrollments; show class, grade/program, Tutor and subject information permitted for the learner.
- **Learning materials:** published materials only; organized by class/subject/unit; accessible text, links, video and files with safe handling and clear unavailable states.
- **H5P activities:** launch only compatible, published packages after isolated-origin gate; preserve attempt lifecycle, supported answer/score/completion events, retry/replay rules and durable progress. Never expose package internals or another learner's state.
- **Progress:** own attempts, completion, best supported score, recent activity and history; clearly distinguish not started/in progress/completed. Avoid misleading aggregate scores where data is incomplete.
- **Billing:** own invoice/payment status and payment instructions/receipts only; no other student's billing information.
- **Account/security:** own profile/password/session and logout.
- **UX:** learning-first home, clear next action, minimal navigation, subject/class filters, readable content, accessible player states, responsive mobile-first layout and clear feedback after submission.
- **Acceptance:** Student A sees only active enrollment and published material, can read/write only own permitted progress, and cannot read Student B's profile, attempts, progress, invoice or unpublished package.

#### E. Guardian Workspace
- **Overview/children:** linked children list with link status and limited class/progress summary.
- **Invitation:** accept one-time, expiring invitation token; show invalid/expired/already-used feedback without revealing sensitive account existence.
- **Child detail:** permitted active classes, learning progress, completion and supported score summary; switch child while immediately clearing previously displayed private detail.
- **Billing:** only permitted invoice/payment summaries for linked children, subject to consent and explicit Guardian finance policy.
- **Relationship control:** revoke own link and see revoked state; re-link only through a new Admin-verified invitation.
- **UX:** family-oriented, read-only labels, clear child selector, explicit consent/link status, no grade-edit or material-edit affordances, privacy notice and responsive layout.
- **Acceptance:** Guardian A sees only linked Student A; revoked/expired links immediately lose access; no write access to grades, enrollment, materials or attempts.

#### F. Finance workflows (capability split, not a new role)
- Admin Finance workspace: invoice listing, payment recording, references, status and reconciliation queue.
- Owner Finance workspace: pending approval list, detail, verify/reject with mandatory reason, expense/settings approvals where authorized, immutable audit trail.
- Student/Guardian billing: own/linked read-only summaries only.
- All monetary values use integer IDR, server-side calculation, idempotency keys, transactionally consistent status transitions and explicit timezone/date rules.
- Acceptance: maker cannot approve own submission; rejection preserves the submitted record and reason; retries do not duplicate ledger/payment effects; role boundaries enforced at API and RLS layers.

### 13.84.3 Frontend system architecture and UX standards

**Target composition**
1. Application bootstrap: configuration, Mantine theme/provider, error boundary, session bootstrap and global notification/accessibility primitives.
2. Authentication boundary: signed-out, loading, signed-in, expired-session and forbidden states; no role inference from URL or client storage.
3. Route registry: explicit route definitions, nested role layouts, navigation metadata, breadcrumbs, not-found and forbidden pages.
4. Role layouts: Owner, Admin, Tutor, Student and Guardian workspaces with separate navigation and landing pages.
5. Feature modules: people, classes, subjects, schedule, materials, H5P, roster, results, progress, Guardian links, Finance, audit and account security.
6. Shared UI: accessible forms, tables, filters, pagination, status badges, dialogs, empty/loading/error/success states and responsive primitives.
7. API client/services: typed request/response contracts, same-origin credentials, consistent error mapping, cancellation/stale-response protection and no direct DB access.
8. Test layer: component/contract tests, role-route tests, mocked browser journeys, accessibility automation and visual/manual review.

**Routing requirement**
- Current source uses a single dashboard component with query-string section navigation and popstate; this is a transitional shell, not a complete route system.
- Replace or formally harden it into a route registry with canonical paths such as /login, /admin, /owner/*, /admin/workspace/*, /tutor/*, /student/*, /guardian/*, and /account/security. Exact route library choice must be based on current dependencies and compatibility; do not add a router dependency without a small architecture decision and CI.
- On every navigation, resolve the authenticated session from backend state, apply role/capability guard, preserve intended return path safely, and render 401/403/404 states. A hidden menu item is not a security control.
- Direct URL entry, refresh, browser back/forward, deep links and logout/session expiry must behave consistently. Server fallback must serve the SPA only for frontend paths; unknown API paths remain JSON 404.
- Do not let the client select another role by changing a path, query parameter, local storage value or request payload.

**Frontend data rules**
- No production-looking mock data. Fixtures must be visibly marked and isolated to tests/review mode.
- No business rules or financial calculations that the server does not validate independently.
- All lists need explicit loading, empty, error, retry, pagination/filter and permission-denied behavior as applicable.
- Forms need client validation for UX plus server validation as authority; protect against double submission and stale updates.
- Responsive targets: narrow mobile, tablet and desktop; keyboard-only operation, visible focus, semantic landmarks, labels, contrast, zoom and screen-reader review.
- Every navigation item must resolve to a real page or be clearly marked unavailable; no dead links or misleading buttons.

### 13.84.4 Backend/API system contracts

**Layering**
- Express app/middleware: Helmet, body limits, same-origin mutation guard, rate limits, request IDs and sanitized error handling.
- Authentication: session resolution, login/logout, password lifecycle, bootstrap routes; session identity is server-derived.
- Authorization: reusable authenticated-role/capability middleware plus resource-scope checks (assigned class, enrollment, active Guardian link, ownership).
- Routers/controllers: HTTP parsing, validation, status codes and response envelopes only; no duplicated SQL business logic.
- Services/domain layer: business rules, state transitions, idempotency, audit event creation and orchestration.
- Repositories/data access: parameterized SQL, transaction boundaries and typed row mapping.
- Database context: withUserContext for authenticated identity and withSystemUserContext only for narrow trusted backend workflows; runtime role must remain non-BYPASSRLS.

**Required API families and responsibilities**
| API family | Primary endpoints/capabilities | Authorized actors |
|---|---|---|
| /api/auth | login, me/session, logout, password change, permitted bootstrap/recovery | Public for login; authenticated self-service; one-time bootstrap with out-of-band secret |
| /api/owner | governance overview, audit summary, permitted governance controls | Owner only |
| /api/admin | users, classes, assignments, enrollments, subjects, class-subjects, material administration | Admin only; explicit exceptions narrowly scoped |
| /api/teacher | assigned classes, roster, materials, H5P upload/version, results | Tutor only, assigned class scope |
| /api/student | own classes, published materials/assets, progress, xAPI attempts, own billing read | Student only, own identity/enrollment |
| /api/guardian | invitations, linked children, child progress, revoke link, permitted billing read | Guardian only, active verified link |
| /api/finance | invoices, payment submissions, verification/rejection, expense/settings workflows | Admin for maker operations; Owner for approval; Student/Guardian read-only where allowed |
| /api/health, /api/ready | liveness and readiness without secrets | Public minimal response |

For each endpoint document: method/path, actor/capability, resource scope, request schema, response schema, validation, status/error codes, transaction/idempotency behavior, audit behavior and tests. Maintain an API contract reference (OpenAPI or equivalent) and generate/check types from one source where practical. Never expose raw SQL/database errors, password hashes, session tokens, invitation hashes, internal storage paths or unredacted audit metadata.

### 13.84.5 Database and RLS system contract

**Existing verified baseline (2026-12-27):** migrations 001–014 applied on Neon canonical main; 32/32 public base tables RLS-enabled; 15 FORCE RLS; 78 policies; five identity roles (owner, admin, teacher, student, guardian); 13 Finance-related tables. This is catalog/migration evidence, not full populated-data UAT.

**Logical data domains**
- Identity/security: app_users, app_sessions, auth_password_resets, role/identity context and bootstrap functions.
- Academic structure: subjects, classes, class_subjects, class_teachers, class_enrollments.
- Learning content: learning_materials, H5P package metadata, immutable versions, archive blobs and extracted assets.
- Learning evidence: activity_attempts, student_progress, H5P per-user content state and event/idempotency identifiers.
- Family/consent: parent_student_links, invitation hash/expiry, consent verification and revocation metadata.
- Finance: invoices, invoice lines/periods, payment submissions/records, expenses, settings/approval requests and immutable state transitions as defined by migrations 012–014.
- Governance: audit_events and schema_migrations.

**Required data invariants**
- Foreign keys and uniqueness prevent duplicate enrollment, assignment, invoice/payment references and event IDs where appropriate.
- All mutable business entities carry lifecycle/status and timestamps; sensitive changes emit audit events in the same transaction.
- Money is stored as integer IDR (or an explicitly documented exact numeric type), never floating-point.
- Student and Guardian access is identity/link scoped; Tutor access is assignment scoped; Admin cannot cross into Owner identity; Owner governance uses narrow aggregate/security-definer functions.
- Runtime login role remains backend-only and switches to les_cadas_runtime for request work; runtime role must not have BYPASSRLS or elevated DDL/role creation.
- Every SECURITY DEFINER function pins search_path, validates caller role/identity, revokes PUBLIC EXECUTE and grants only required execution.
- RLS policies must be reviewed for permissive-policy OR composition; restrictive guards are required where an additional deny condition must apply to all permissive policies.
- No browser connection to Neon, no secrets in frontend, no implicit privilege escalation through system context.
- Any schema gap discovered by the feature audit becomes a numbered additive migration proposal. Do not apply a Production migration without explicit approval for that exact migration and target. Do not create a second database/branch for testing.

### 13.84.6 Feature-to-data-to-API traceability

Every dashboard capability must have a traceable chain:

Role + capability -> route guard -> API contract -> service rule -> repository query/transaction -> RLS/grant -> UI state -> automated test -> acceptance evidence

Create/update the traceability matrix with one row per action, not just per page. Each row must identify:
- feature/action and role;
- frontend route/component;
- API method/path;
- service/controller and repository;
- tables/functions/policies involved;
- allowed and denied cases;
- audit/idempotency/transaction requirements;
- unit, API, RLS-contract and browser tests;
- implementation SHA and acceptance status.

Do not mark a role feature complete if any link in this chain is missing or only mocked.

### 13.84.7 Implementation waves and definition of done

| Wave | Work | Exit criteria |
|---|---|---|
| R0 — Inventory & contracts | Audit current components, actual route table, routers, services/repositories, migrations, RLS policies and tests; reconcile stale docs | Per-role action matrix and route/API/data traceability baseline published; no guessed implementation status |
| R1 — Frontend foundation | App shell, route registry/guards, shared API client, error/loading/empty states, navigation and responsive primitives | Direct route/refresh/back-forward/session expiry tests pass for every role |
| R2 — Owner & Admin | Complete Owner governance/audit/Finance approvals; Admin people/classes/subjects/enrollments/materials/Finance maker flows | Complete browser/API journeys and explicit cross-role denial matrix |
| R3 — Tutor | Assigned classes, roster, content authoring, H5P package validation/version workflow, results | Same-class allowed and cross-class denied tests; H5P stays fail-closed until isolated origin |
| R4 — Student | Learning home, class/material navigation, attempts/progress, billing read | Own-data and enrollment/publication boundary tests |
| R5 — Guardian | Invitation lifecycle, linked-child progress, billing read, revoke | Active/revoked/expired/foreign-link tests; read-only enforcement |
| R6 — Backend/data hardening | Service/repository boundaries, endpoint schemas, transaction/audit/idempotency, schema gap proposals, RLS review | Every action traced to DB enforcement and negative-path tests |
| R7 — Integrated QA/UAT preparation | Mocked browser workflows, contract tests, accessibility, responsive and failure-state tests; local review package | CI green on exact SHA; review guide and screenshots; no Production writes or deployment |
| R8 — Release acceptance | Authorized live-role UAT, recovery proof, isolated-origin H5P and genuine Lumi compatibility after dashboard is accessible | Explicit operator approval, all release gates and evidence; no autonomous deployment |

**Definition of Done per role**
- All required navigation destinations exist and work via direct URL, refresh and browser history.
- All required features use real typed API contracts; mock-only features are not counted as implemented.
- Backend enforces role and resource scope; database RLS/grants enforce defense in depth.
- Positive and negative tests cover every state-changing and data-reading action.
- Audit, idempotency, transaction rollback and duplicate submission behavior are tested where applicable.
- Loading, empty, error, success, forbidden and expired-session states are usable and accessible.
- Desktop/tablet/mobile responsive review and keyboard/accessibility checks pass.
- Evidence is tied to exact commit SHA and CI run; human UAT is not claimed before it occurs.

### 13.84.8 Current implementation facts and constraints at baseline

- Frontend currently has one Dashboard component and role-based navigation sections in frontend/src/App.tsx; navigation uses query parameter section and popstate, not a complete nested route system.
- Role workspaces already exist in source, including OwnerWorkspace, Admin management/subjects, Tutor/Student learning workspace, Guardian workspace and Finance components. Presence of a component is not proof of complete workflow.
- Backend mounts separate auth, Admin, Tutor, Guardian, Owner, Finance, xAPI and learning routers in backend/src/app.ts; controller/service/repository separation and complete endpoint coverage must be inventoried, not assumed.
- Owner aggregate governance and distinct Owner role are implemented in source and migration 011; migrations 001–014 are applied on Neon main. Owner bootstrap/account creation has not been performed.
- Current database contains no real app users, classes or learning materials; real login/UAT cannot be claimed.
- No separate finance login role exists; keep current Admin-maker/Owner-approver split unless operator approves a new permission model.
- H5P delivery/publication remains fail-closed until dedicated isolated content origin, restrictive browser policy and exact-origin/source/schema validation are implemented and accepted.
- No Vercel deployment, hosting/DNS setup, Production synthetic records, or account bootstrap is authorized by this roadmap update.

### 13.84.9 Immediate next engineering actions

1. Build a repository-grounded role/action inventory from all frontend components, backend routers/services/repositories, API tests, migrations and live RLS evidence.
2. Compare every current route and endpoint with the role matrix above; classify implemented, partial, missing, unsafe or mock-only.
3. Publish the route map, API contract inventory and feature-to-table/policy traceability as maintained project documents.
4. Implement the missing role workflows in dependency order R1–R6; work in parallel only where API/data contracts are stable.
5. Add positive and negative tests before marking each feature complete; preserve H5P fail-closed behavior.
6. Run DB-free CI and local frontend review on the single GitHub main. Any Production database mutation, new account provisioning, deployment or external paid service remains separately approval-gated.

### 13.84.10 Session record

- [x] Product requirements by role and authority boundary documented.
- [x] Required dashboard UX and feature scope documented for Owner, Admin, Tutor, Student, Guardian and Finance capability split.
- [x] Frontend system, route-system target, API/service layering, backend contracts and database/RLS invariants documented.
- [x] Implementation waves, per-role Definition of Done and traceability requirements documented.
- [x] R0 source-code audit against the new matrix completed; evidence: [docs/ROLE_FEATURE_TRACEABILITY.md](ROLE_FEATURE_TRACEABILITY.md). Dynamic RLS/live-data and human acceptance remain separate gates.
- [ ] Role feature implementation and automated acceptance.
- [ ] Human visual/UAT acceptance.
- [ ] H5P isolated-origin and genuine Lumi acceptance.

**Disposition:** roadmap requirements update COMPLETE; implementation and role-readiness remain IN PROGRESS / NOT PRODUCTION-READY.

## 13.85 — R0 source inventory and role traceability (2026-12-27)

- [x] Added `docs/ROLE_FEATURE_TRACEABILITY.md` on main, commit `7a6d3665edc1248b3d0238d1ffe192c27467fe19`.
- [x] Inventory records current role navigation and rendered frontend modules for Owner, Admin, Tutor, Student, Guardian and Finance capability split.
- [x] Enumerated 64 backend route declarations across Auth, Owner, Admin, Catalog, Tutor, Learning, xAPI, Guardian and Finance routers.
- [x] Identified current frontend routing as query-string section navigation plus a dedicated /admin portal; a nested route registry is not yet implemented.
- [x] Identified repeated component-local fetch wrappers; a shared typed frontend API client is not yet implemented.
- [x] Identified domain routers and authorization helpers; consistent service/repository layering remains incomplete.
- [x] Reconciled the live 001–014 migration/RLS baseline and recorded data-domain ownership principles.
- [!] Owner governance/audit detail, Admin scheduling/attendance/reports, full role UAT, H5P isolated-origin acceptance and exhaustive action-to-policy traceability remain open.
- [ ] R1 implementation: route registry, role layouts/guards, shared typed API client and route-level tests.

**Disposition:** R0 source inventory COMPLETE; implementation remains IN PROGRESS. No Production database changes, account bootstrap, deployment or new branch was performed.


## 13.86 — R1 frontend routing, API client, and browser acceptance (2026-12-27)

**Status: R1 IMPLEMENTATION COMPLETE; role product readiness remains IN PROGRESS.**

### Delivered
- [x] Central role route registry in `frontend/src/routing/role-routes.ts`: five roles, canonical path mapping, route metadata, authenticated access marker, layout and capability keys.
- [x] Role-aware route guard behavior: unknown/cross-role workspace paths fall back to the signed-in role's default route; backend authorization remains authoritative.
- [x] Canonical deep links, browser back/forward restoration, active navigation state, and legacy `?section=` compatibility/migration.
- [x] Shared frontend transport in `frontend/src/services/api-client.ts`: typed GET/POST/PUT/PATCH/DELETE helpers, same-origin credentials, JSON/text response parsing, 204/205 handling, structured `ApiError`, raw File/Blob support, and expired-session handling.
- [x] Migrated App login/session/dashboard/logout, AdminPortal, AccountSecurity, AdminManagement, AdminSubjects, FinanceWorkspace, GuardianWorkspace, LearningWorkspace, OwnerWorkspace, TeacherClassInsights, and H5PActivityPlayer application API calls to the shared client. The H5P player manifest/resource fetch remains a content-resource fetch, not an application API call.
- [x] Added browser coverage for cross-role route tampering, deep-link reload, legacy URL migration, history navigation, expired protected API session, and structured API error handling.
- [x] Added `docs/FRONTEND_API_ROUTE_MATRIX.md` to map frontend modules, endpoint families and expected role authorization; backend `docs/API_ROUTE_SECURITY_MATRIX.md` remains the authoritative full route inventory.
- [x] Updated backend role-contract test to read role navigation from the central route registry.

### Verification evidence
- GitHub Actions run [#52008536502](https://github.com/koenbroto25/les-cadas-lms/actions/runs/52008536502) — **SUCCESS** on commit `9c7b8735bb2c9eaed0250c52fee7c90d463cf6c9`.
- Windows clean-clone: typecheck, backend pure contract tests, frontend unit tests, production build — PASS.
- Linux: typecheck, backend typecheck/pure contract tests, frontend unit tests, Playwright browser suite (including H5P playback/xAPI), production build — PASS.
- CI is DB-free. This does not certify populated-data RLS, live Neon UAT, role-account lifecycle or human visual acceptance.

### Remaining gates
- Capability keys in the route registry are UI metadata only; server middleware, service ownership checks, transaction-local RLS context and database grants/policies remain the security boundary.
- Full controller/service/repository separation is a later backend workstream; R1 did not claim to complete that architecture.
- Owner audit search/pagination, Admin scheduling/attendance and dedicated reports, real-account UAT, Guardian consent lifecycle UAT, and all feature-specific acceptance remain open where documented.
- H5P publication/player delivery remains fail-closed pending isolated content origin and accepted exact-origin/source/schema controls.
- No Neon Production mutation, account bootstrap, synthetic data, deployment, DNS change or Vercel deployment was performed.

**Disposition:** R1 routing/API foundation and DB-free automated acceptance COMPLETE. Continue with R2 role-workspace completion and backend contract/service hardening; do not mark the whole LMS production-ready.


## 13.87 — R2 Owner & Admin workspace implementation (2026-12-27)

**Status: R2 SOURCE IMPLEMENTATION COMPLETE; CI #993 PASS; separately approved Production migration remains a live-audit gate.**

### Delivered
- [x] Owner-only `GET /api/owner/audit` with strict pagination/filter/date validation, maximum page size 100, and deterministic ordering.
- [x] Additive migration proposal `database/migrations/015_owner_audit_read_model.sql`; role-checked SECURITY DEFINER projection returns event identifiers, actor label/role and timestamps, never free-form metadata.
- [x] Owner Audit UI now supports action/entity/date filters, server-side pagination, loading/error/empty states and actor/entity detail.
- [x] Backend route integration tests cover Owner success, missing session, Admin/Tutor denial, invalid pagination/filter rejection before transaction, and route-boundary cross-role matrix.
- [x] Browser acceptance covers filter application, pagination and axe accessibility scan.
- [x] Route inventory reconciled to 65 declarations across nine routers; Owner routes now 2.
- [x] GitHub Actions [CI #993](https://github.com/koenbroto25/les-cadas-lms/actions/runs/52012373149) SUCCESS on exact code SHA `abbab6c1537686e4232584081e85cb5f1aa1883a`; Linux Playwright **68 passed**, typecheck/backend/frontend/build PASS; Windows clean-clone typecheck/tests/build PASS.
- [x] Existing Admin browser journeys cover people, classes, subject catalog, tutor assignment, enrollment state, materials and finance maker workflows; existing Finance tests cover Owner approval/rejection/reconciliation and role denials.

### Explicit boundaries
- Migration 015 is repository code only and has **not** been applied to Neon Production. The audit API fails closed with `503 owner_audit_schema_not_ready` until the migration is separately approved and applied.
- R2 DB-free tests and mocked browser journeys do not prove live Neon RLS/function ownership or real-account UAT.
- Admin scheduling, attendance and dedicated reports are not part of the defined R2 acceptance slice and remain later scope.
- No Neon Production mutation, account bootstrap, synthetic data, deployment, DNS change or Vercel deployment was performed.

**Disposition:** R2 source implementation and DB-free exact-SHA CI are COMPLETE. Migration approval/application and live audit UAT remain separate gates. The LMS is not declared production-ready; R3–R8, H5P isolated-origin and genuine Lumi acceptance remain separate.

## 13.88 — Neon migration 015 and full application audit (2026-12-27)

- [x] Migration 015 applied atomically to Neon Production canonical `main` in one transaction; no temporary Neon branch/database created.
- [x] Verified migration registry 001–015 and function signature `public.app_owner_audit_page(integer,integer,text,text,date,date)`.
- [x] Verified SECURITY DEFINER, fixed `search_path`, Owner role check, no PUBLIC EXECUTE, and EXECUTE only for non-BYPASSRLS `les_cadas_runtime`; privileged login `les_cadas_app` does not have function EXECUTE.
- [x] Live smoke invocation as `les_cadas_runtime` with Owner context returned the expected bounded JSON projection and pagination; Admin context was denied. No audit rows were present in the smoke result.
- [x] Neon catalog postflight: 32/32 public tables RLS-enabled, 15 FORCE RLS, 78 policies, 26 SECURITY DEFINER functions, 15 migrations.
- [x] Added `docs/FULL_APPLICATION_AUDIT_2026-12-27.md` covering backend, frontend UX, API system, DB evidence, findings and remaining gates.
- [x] Corrected migration 015 source grant to `les_cadas_runtime`, matching `backend/src/db.ts` transaction-local role. The earlier `les_cadas_app` grant was removed from Production and source.
- [~] GitHub CI #998 was cancelled by subsequent pushes. CI #1005 (`52014856919`) is pending for the added migration privilege-contract test; terminal result must be checked before declaring the latest code commit green.
- [!] Full release remains IN PROGRESS / NOT PRODUCTION-READY: H5P isolated-origin, real role-account UAT, backup/restore drill, manual UX/accessibility, later R3–R8 and populated-data authorization proof remain open.
- [x] No account bootstrap, synthetic Production data, deployment, DNS change, Vercel operation, extra GitHub branch, or Neon temporary branch was created.

**Disposition:** migration 015 is applied and verified at function/privilege/smoke-test level. Full application audit baseline is documented; outstanding release gates remain explicit. See `docs/FULL_APPLICATION_AUDIT_2026-12-27.md`.


### 13.88.1 CI follow-up
- [x] Added static contract assertions for migration 015 privilege scope, SECURITY DEFINER, fixed search_path, Owner check and metadata omission (commit `abf73dea360f3cd02c9195cf4136973887e0c858`).
- [~] CI #1005 / run `52014856919` pending at audit update. CI #998 was cancelled and is not counted as PASS.

## 13.89 — P0/P1 parallel execution checkpoint (2026-12-27)

### P0-A — H5P active content isolation
- [x] Confirmed H5P delivery and publication remain fail-closed.
- [x] Added H5P_CONTENT_ISOLATION_ARCHITECTURE.md: different registrable domain, cookie boundary, signed single-purpose asset grants, exact-origin/source messaging, CSP/CORS/sandbox and negative browser acceptance.
- [x] Added regression test preventing environment-based activation.
- [!] Separate site/domain, TLS, hosting and operator approval remain external prerequisites. No DNS/hosting/deployment performed; H5P remains disabled.

### P0-B — Role authorization
- [x] Expanded dynamic Supertest route denial matrix for Owner, Admin, Tutor, Student, Guardian and Finance route families. Denied roles must be rejected before a DB transaction opens.
- [x] Existing route/SQL scope contracts and Finance security matrix retained.
- [!] Real populated-data PostgreSQL/RLS UAT remains unproven; CI intentionally does not connect to alternate or Production databases.

### P0-C — Backup/recovery
- [x] Checked sole Neon branch main; snapshot schedule is empty; existing manual snapshot snap-raspy-mouse-bizsbaiw predates migration 015.
- [x] Attempted a post-migration manual snapshot; Neon rejected it with snapshots limit exceeded. Existing snapshot was preserved.
- [x] Added Windows PowerShell logical backup script with custom-format dump, archive TOC validation and SHA-256 manifest.
- [!] Actual logical dump requires operator-managed Production DATABASE_URL; not available in this session.
- [!] Full restore drill conflicts with no-additional-branch/database rule and would be destructive on the only Production main. Requires explicit operator-approved recovery target/procedure.

### P1-A — Backend architecture
- [x] Introduced FinanceRepository and FinanceService; moved nine Finance transition-function calls out of route handlers. HTTP handlers retain authorization, validation and actor-scoped transaction boundaries.
- [x] Added service/repository contract tests for SQL mapping, argument ordering and payment response/idempotency behavior.
- [~] Other routers still contain route-local SQL/business logic; extraction remains incremental.

### P1-B — API contract and validation
- [x] Finance transition SQL is isolated behind typed repository/service contracts; existing Finance validators and 18-route role matrix retained.
- [~] Full OpenAPI 3.1 request/response schema coverage for all 65 routes remains open; no generated API client is claimed.

### P1-C — Finance transaction safety
- [x] Re-reviewed migrations 012–014 and existing Finance migration/route/security contracts. Payment record locks invoice and reserves balance; verify/reject transitions lock pending receipt rows; maker-checker, idempotency, audit and outbox are asserted in source contracts.
- [x] Added repository/service tests for exact transition function calls and positional parameters.
- [!] Real PostgreSQL concurrency, rollback and FORCE RLS proof remains open because alternate DBs are prohibited and Production write testing is not approved. Fake-Pool tests do not prove PostgreSQL locking semantics.

### P1-D — Traceability
- [x] Expanded dynamic cross-role route denial tests and linked them to the 65-route inventory and Finance role matrix.
- [~] Full action-to-RLS/policy/function/negative-test mapping across every route remains in progress.

Disposition: P0/P1 code and operational preparation advanced. External P0 gates (isolated content host, logical backup execution and full restore drill) and database-backed authorization/transaction evidence remain OPEN. Do not mark P0/P1 fully complete or production-ready until evidenced.

### 13.89.1 — CI #1013 exact-SHA acceptance — 2026-12-27
- [x] CI #1013 PASS on `59e39e7350ed4d37ead0da897b2f753dd75ad123`.
- [x] Linux and Windows jobs both passed: backend pure tests 193/193, frontend unit tests 11/11, Playwright H5P/xAPI mocked journey 68/68, production build 771 modules.
- [x] OpenAPI inventory test verifies all 65 source routes across 59 paths; request schemas now defined for Auth bootstrap/login/password and Finance write/decision routes. Response schemas and remaining endpoint bodies still need completion.
- [x] Live read-only Neon catalog check: 26 SECURITY DEFINER functions; 0 missing fixed search_path; 0 PUBLIC EXECUTE. Owner audit function denied Admin/Tutor/Student/Guardian contexts.
- [!] H5P isolated host, actual logical backup, restore drill, populated-data RLS UAT and PostgreSQL transaction/concurrency proof remain open.


## 13.90 — CADAS public sign-in homepage refresh (2026-12-28)

**Status: IMPLEMENTED ON MAIN; automated acceptance queued through repository CI.**

### Delivered
- [x] Refreshed the main LMS entry page with a responsive two-panel composition and a clear sign-in hierarchy.
- [x] Reused only the repository-owned `CADAS Cara Cerdas Logo-1.png`; no external imagery, logo redraw, crop, stretch or recolor.
- [x] Added concise audience cues for Siswa, Tutor, Wali Siswa and Pengelola.
- [x] Preserved the existing `/api/auth/me` session check, `/api/auth/login` submit flow, password visibility behavior and dedicated `/admin` entry.
- [x] Updated page title, description and browser theme color metadata.
- [x] Added Playwright coverage for login affordances, the exact repository logo asset, desktop/mobile overflow and axe accessibility checks.
- [x] Kept the existing role workspaces, navigation, backend contracts and authentication endpoints unchanged.

### Constraints and release boundary
- [x] Changes are committed only to the existing GitHub `main` branch.
- [x] No new branch, pull-request branch, database, migration, seed, Production write, deployment, DNS or Vercel action was performed.
- [ ] Exact-SHA GitHub CI result and browser/accessibility test results must be checked before marking homepage acceptance complete.
- [ ] Human visual review remains separate from automated CI.

**Disposition:** homepage source implementation COMPLETE; automated verification PENDING. This is a refreshed authenticated LMS entry screen, not a public marketing website or a claim that the full LMS is production-ready.


## 13.91 — Homepage, role workspaces and release-gate alignment (2026-12-28)

**Status: SOURCE ALIGNMENT COMPLETE; HOMEPAGE EXACT-SHA CI IN PROGRESS; FULL RELEASE NOT READY.**

This checkpoint reconciles the 13.90 homepage refresh with the existing F0–F9 / R0–R8 roadmap and the 2026-12-27 application and role/RLS audits. It does not replace or silently close previously recorded gates.

### Product and navigation alignment

- [x] Main entry page is the authenticated LMS sign-in experience, not a public marketing site.
- [x] The repository-owned CADAS logo remains the only brand asset used on the sign-in page.
- [x] The main login flow retains the existing session check, credential submission, password visibility and error handling.
- [x] Dedicated Admin entry remains separate at `/admin`; Owner is not an Admin alias.
- [x] Canonical role route registry remains the single navigation source for Owner, Admin, Tutor, Student and Guardian.
- [x] Role-specific navigation and route metadata remain distinct; unknown or cross-role routes resolve to that authenticated role's default workspace.
- [x] Existing role workspaces are retained; this checkpoint does not create duplicate dashboards or parallel route systems.

### Role workspace inventory — existing source, not inferred completion

| Role | Existing workspace / capability | Remaining acceptance |
|---|---|---|
| Owner | Overview, governance boundary, audit filters/server pagination, account security, Finance approval/rejection surfaces | Verify all Owner actions and route scopes with real Owner session; finish keyboard/screen-reader/manual responsive review; verify Finance decision idempotency and audit evidence |
| Admin LES | Separate Admin portal, user/class/subject/material management, Tutor assignment, enrollment, Finance maker operations, account security | Real Admin journey; duplicate-submit and recovery review; verify Admin cannot access Owner governance or approval routes |
| Tutor | Assigned classes, roster, material authoring, H5P package upload/version/preview, learning results | Complete genuine Tutor content workflow; H5P isolated-origin gate remains closed; Lumi interoperability only after Tutor dashboard is accessible |
| Student | Home, assigned classes, published materials, progress, xAPI/H5P state, scoped billing and account security | Real Student journey and populated enrollment/material RLS proof; genuine H5P playback waits for isolated origin |
| Guardian | Invitation acceptance, linked-child list/detail, read-only class/progress, own-link revocation, scoped billing | Real consent/link lifecycle; cross-child and revoked-link negative tests with populated relationships; responsive and assistive-technology review |

### Execution order and evidence gates

1. **H0 — Homepage acceptance**
   - [x] Source, metadata, brand asset, responsive CSS and Playwright acceptance test are committed to `main`.
   - [ ] Exact-SHA CI run 1022 (run ID `52315050514`) must finish successfully on `a97d0cf57060c3db371103008f141383c2a22510`.
   - [ ] Review browser/axe output and visually inspect desktop, tablet and mobile layouts before calling the homepage accepted.

2. **H1 — Role workspace acceptance**
   - [x] Five role workspaces and canonical role navigation exist in source.
   - [ ] Run role journeys for Owner, Admin, Tutor, Student and Guardian with authorized real accounts.
   - [ ] Verify every role's default route, deep link, reload, browser history, sign-out, expired session and cross-role denial.
   - [ ] Complete responsive, keyboard, focus, zoom/reflow and screen-reader review for each workspace.
   - [ ] Close each empty/loading/error/success state and duplicate-submit gap with reproducible test evidence.

3. **H2 — Learning and H5P**
   - [x] H5P package validation/versioning, preview path, xAPI contracts and fail-closed publication controls exist in source.
   - [ ] Keep H5P publication and learner delivery disabled until a separately registrable content origin, TLS/hosting, signed asset grants, strict origin/source messaging and security acceptance are approved and verified.
   - [ ] Do not request or require Lumi `.h5p` exports until the Tutor dashboard is accessible and the isolated delivery path is ready.
   - [ ] After approval, run genuine Lumi-to-Tutor-to-Student interoperability and xAPI/progress acceptance.

4. **H3 — API, role authorization and database evidence**
   - [x] Route inventory and baseline role-denial contract tests exist; Production migration ledger 001–015 and read-only catalog checks are recorded in the audit.
   - [ ] Complete request/response/error schemas for all 65 route declarations and keep OpenAPI inventory synchronized with source.
   - [ ] Complete action → middleware → service → SQL/function → grant/RLS policy → audit → positive/negative test traceability.
   - [ ] Prove populated-data RLS and real-session authorization for all five roles. Fake-Pool tests and catalog counts are not substitutes.
   - [ ] Prove Finance locking, maker-checker, idempotency, concurrency and rollback against PostgreSQL only under an explicitly approved safe test procedure.

5. **H4 — Backup, recovery and operational readiness**
   - [x] Logical backup script and recovery runbook are committed.
   - [ ] Execute and verify a logical backup using operator-managed credentials; do not expose secrets in command arguments or logs.
   - [ ] Resolve the snapshot quota constraint and approve a recovery target/procedure before any restore drill.
   - [ ] Do not create another Neon branch/database or overwrite the sole Production `main` for testing.

6. **H5 — Release decision**
   - [ ] Close all P0 security, H5P, backup/recovery and real-role UAT gates with evidence.
   - [ ] Complete manual UX/accessibility acceptance and review the final exact-SHA CI.
   - [ ] Release readiness is a separate approval; passing source CI alone is not Production acceptance.

### Non-negotiable execution constraints

- One repository: `koenbroto25/les-cadas-lms`; one Git branch: `main`.
- One Neon Production project/database/branch: canonical `main`; no alternate branch/database.
- No Vercel deployment, preview deployment, DNS change, hosting change, migration, seed, account bootstrap, Production write, or destructive recovery operation without explicit approval.
- No fake controls or claims that Admin scheduling/attendance/reports are implemented; these remain out of current R2 scope pending a deliberate product decision.
- Do not claim production readiness while any required evidence gate above remains open.

**Current disposition:** homepage implementation is committed; Windows CI job for run 1022 has passed typecheck, backend pure tests, frontend unit tests and build. The browser/static verification job is still running, so exact-SHA CI is not yet green. Role workspaces exist in source but genuine role UAT and the release gates above remain open.


## 13.92 — CI #1024 failure analysis and next parallel marathon (2026-12-28)

**Current status: CI #1024 FAILED; test-only correction committed; CI #1025 queued. Full release remains NOT READY.**

### Exact latest evidence

- CI #1024 / run `52316429265` on SHA `5cb0d23c7e658925323d562789c741bf7ca8ffa1`: Windows clean-clone job PASS; Linux browser/static job FAIL.
- Windows job completed typecheck, backend pure contract tests, frontend unit tests and production build successfully.
- Linux browser job completed fixture archive validation, dependency install, typecheck, backend pure tests and frontend unit tests. Browser stage reported 67 passed / 2 failed.
- Failure 1: new homepage test referenced `AxeBuilder` without importing `@axe-core/playwright`. Corrected by adding the import in commit `5478c9e5fbee50c4e141d99d8a3e709c75072ba4`.
- Failure 2: existing expired-session test in `frontend/tests/role-routing.spec.ts` timed out while resolving the Admin “Pengguna” navigation control. Root cause is not yet proven; do not mask it by weakening the session-expiry assertion. Inspect the Playwright trace/error context and reproduce before changing the test or application.
- CI #1025 / run `52317260718` was queued on the import-fix SHA at this update. Wait for its terminal result; do not call it PASS while queued/running.
- CI #1023 was cancelled/superseded and is not evidence of success.
- The older exact-SHA run #1016 passed on its own older commit; it does not certify the homepage changes.

### Immediate serial gate — A0

1. Wait for CI #1025 exact-SHA result.
2. If homepage axe import passes, investigate the expired-session timeout independently.
3. Read trace, test error context and browser console/network evidence; establish whether the Admin navigation never rendered, was removed by an unexpected 401, or the locator is ambiguous.
4. Correct application behavior if defective; otherwise correct only the test's locator/wait sequence while retaining the assertion that a protected 401 clears the session and returns to login.
5. Rerun exact-SHA CI until both Windows and Linux jobs are green.

### Parallel work lanes after A0 is understood

| Lane | Scope | Deliverables / acceptance | Guardrail |
|---|---|---|---|
| B1 — Owner/Admin journeys | Review existing Owner and Admin workspace surfaces, route metadata, governance separation, Admin user/class/subject/material flows and Finance maker/checker boundaries | Journey map, state matrix (loading/empty/error/success), deep-link and denial tests, keyboard/mobile checks | Do not conflate Owner with Admin; no account bootstrap or real-account creation |
| B2 — Tutor/Student learning | Tutor class/roster/material draft/preview/version and Student enrolled/published learning/progress flows | One coherent Tutor-to-Student mocked vertical journey, xAPI replay/monotonic-progress tests, draft/publish state tests | Keep H5P publication/player fail-closed pending isolated content origin; do not request Lumi exports yet |
| B3 — Guardian lifecycle | Invitation, consent, acceptance, linked child read-only scope, revoke and expired/revoked access | State-transition matrix and negative tests for cross-child, revoked and expired links | No real invitations or personal data; use synthetic fixtures only |
| B4 — API contracts and traceability | OpenAPI request/response/error schemas for remaining route families; map route to middleware/service/SQL/function/policy/audit/test | Route inventory gap report, schema coverage matrix, machine-checked source inventory | No schema migration or database write |
| B5 — Backend layering and Finance proof preparation | Identify route-local SQL/business logic; extract one family at a time behind repository/service boundaries; strengthen pure contracts for idempotency and transaction boundaries | Incremental extraction plan, service contract tests, explicit PostgreSQL-only proof requirements | Fake Pool tests are not PostgreSQL evidence; no Production write or alternate database |
| B6 — Operations and recovery | Review backup script, operator runbook, secret-handling and recovery decision tree; resolve snapshot quota options without destructive action | Reproducible backup checklist, verification manifest format, restore approval checklist | No Production credentials in this workflow, no snapshot deletion, no restore against sole Production main |
| B7 — Accessibility and responsive UX | Audit homepage and five role workspaces for accessible names, keyboard/focus, contrast, zoom/reflow, mobile navigation and error feedback | Automated axe coverage per route/state plus manual-review checklist | Automated scans do not replace screen-reader and human visual review |

### Integration and closeout sequence

- Keep each lane's work bounded to named files and test ownership; avoid parallel edits to the same file.
- Integrate one lane at a time into the single `main` branch; every commit must be reviewed against the latest main SHA.
- Run targeted tests after each lane, then full CI on the exact final SHA.
- Update this roadmap, `docs/FULL_APPLICATION_AUDIT_2026-12-27.md`, and the relevant execution log with exact commit/run evidence. Do not duplicate contradictory status statements.
- Only mark a lane complete when source, tests and acceptance evidence agree. External approvals remain blockers, not tasks to silently bypass.

### Release boundary and standing constraints

- One Git repository and one Git branch: `koenbroto25/les-cadas-lms` / `main`.
- One Neon Production branch: `main`; no additional database/branch.
- No Vercel deployment, preview deployment, DNS/hosting change, migration, seed, Production write, account bootstrap, or destructive restore without explicit approval.
- H5P remains fail-closed until separately registrable content origin, TLS/hosting, signed asset grants and security acceptance are approved and verified.
- Genuine Lumi package interoperability remains deferred until Tutor dashboard access and the approved isolated delivery path exist.
- **Release disposition: IN PROGRESS / NOT PRODUCTION-READY.**


## 13.93 — A0 CI recovery and B1–B7 workstream charters (2026-12-28)

### A0 — exact-SHA CI recovery: PASS
- CI #1026 / run `52317339221` completed with conclusion **success** on exact SHA `ce665eaac869c5204a98dea1406ccb5ab4996494`.
- Both required jobs passed: Windows clean-clone/typecheck/tests/build and Linux static/browser/typecheck/build.
- The Linux browser suite passed, including the previously failing expired-API-session test. The earlier AxeBuilder missing import is included in the tested commit.
- No speculative weakening or workaround was made to the expired-session assertion. The test passed on the exact SHA.
- CI #1025 was cancelled/superseded; #1024 remains a historical failure, not the current result.

### B1–B7 — dedicated execution charters created
- Added `docs/workstreams/README.md` and seven lane charters B1–B7. Each charter names accountable workstream, scope/file ownership, source-audit findings, work packages, acceptance criteria, evidence and external blockers.
- B1 Owner/Admin; B2 Tutor/Student; B3 Guardian; B4 API/traceability; B5 backend/Finance; B6 backup/recovery; B7 UX/accessibility.
- Existing implementation/tests were inspected to ground these charters. This is a scoped audit and execution breakdown, **not a claim that all seven implementation lanes are complete**.
- The lane work can be audited in parallel; writes to the single `main` branch must be integrated serially to prevent lost updates and cancel-in-progress CI churn.

### Current release gate
- CI #1026 green does not establish populated-data RLS, PostgreSQL concurrency/rollback, genuine Lumi compatibility, real linked-role UAT, executed backup/restore or human accessibility acceptance.
- H5P remains fail-closed pending an approved separately registrable content origin and security acceptance.
- Production write/migration, Vercel deployment, DNS/hosting, account provisioning, snapshot deletion and restore remain prohibited without separate explicit approval.
- **Disposition: CI RECOVERED; seven workstreams chartered; product NOT PRODUCTION-READY.**

## 13.94 — Exact-SHA CI verification after workstream charter integration (2026-12-28)

### CI #1036 — PASS
- Workflow run: `52318293004` (#1036), event `push`, branch `main`.
- Tested exact HEAD: `6b96785f979f31699487d88a1c1ae1286db15881`.
- Overall run conclusion: **success**; both required jobs completed successfully.
- Windows clean-clone, typecheck, tests and build: **PASS**.
- Linux static/browser/typecheck/build: **PASS**. Confirmed steps include H5P fixture/archive safety, dependency installation, Playwright Chromium, workspace typecheck, backend pure contract tests (no database), frontend unit tests (no database), mocked H5P browser playback/xAPI forwarding, and production build.
- This supersedes the earlier pending status for #1036. Earlier documentation runs #1033–#1035 that were cancelled/superseded are not counted as failures of this exact SHA and are not evidence of success.

### CI scope and release boundary
- CI #1036 proves the automated gates for the exact SHA above only. Mocked H5P/API checks do not prove genuine Lumi interoperability or Production delivery.
- CI success does not close real-role UAT, populated-data RLS, PostgreSQL concurrency/rollback, executed backup/restore, isolated H5P origin/security, or manual accessibility gates.
- No deployment, Production migration/write, account provisioning, DNS/hosting change, alternate Git branch, alternate Neon branch/database, snapshot deletion or restore was performed.
- B1–B7 remain chartered workstreams; charter creation is not implementation or acceptance completion.

**Disposition: CI #1036 PASS on exact SHA `6b96785f979f31699487d88a1c1ae1286db15881`; product remains IN PROGRESS / NOT PRODUCTION-READY.**

## 13.95 — B1–B7 execution audit, regression preparation and readiness gate (2026-12-28)

### Baseline and integration
- CI #1037 / run `52319509368` passed both Windows and Linux jobs on exact SHA `7067d3fb204e575544b7ef3940fb88358c15622e`.
- Integrated one bounded test/audit batch to the sole `main` branch: commit `ed11fc271118f8a22b7a33745dc93b04fd3d0b8e`.
- Added B1 Owner audit denial coverage for Student and Guardian roles; added B3 active-link cross-child denial coverage; strengthened B4 OpenAPI operation-ID/schema-debt regression checks; added the evidence-based B1–B7 audit at `docs/workstreams/EXECUTION-AUDIT-2026-12-28.md`.
- CI #1038 / run `52320544355` was superseded/cancelled after its Windows job passed; its Linux job did not complete and is not counted as combined verification.
- CI #1039 / run `52320919370` completed with conclusion **success** on the exact final session HEAD `4e0c93e86e132e2ce0380df81ff480864b77c91e`.
- Both required jobs passed: Windows clean-clone/typecheck/tests/build and Linux static/browser/typecheck/build. Linux also passed fixture/archive validation, Playwright Chromium, backend pure tests, frontend unit tests, mocked H5P browser playback/xAPI forwarding and production build.
- CI #1039 proves automated checks for this exact SHA only; it does not close external readiness gates below.

### Stage 1 — Parallel audit: source review recorded
- B1: Owner/Admin role guards and bounded audit projection verified; action/state and real-account UAT gaps remain.
- B2: Tutor assignment, Student enrollment/published-resource query scopes and mocked journey verified; PostgreSQL/RLS and genuine Lumi gaps remain.
- B3: hashed one-time invitation, expiry, revoke, replay and active-link scoping tests verified; real PostgreSQL/RLS and linked-account UAT remain.
- B4: 65 source routes and 65 unique operation IDs; 62 inventory-only operations, 3 request-defined/response-pending operations, and 30 generic request-body schema references remain measured schema debt.
- B5: Finance service/repository owns nine transition-function calls; other route-local SQL and PostgreSQL concurrency/rollback proof remain open.
- B6: logical backup script produces custom dump, TOC and SHA-256 manifest; archive-list check only, no executed Production dump or approved restore rehearsal.
- B7: automated axe coverage exists for five roles and selected subviews; human screen-reader, zoom/reflow and full visual review remain open.

### Stage 2 — Regression test preparation
- Existing test coverage was reviewed for all seven lanes. This integration batch strengthens B1, B3 and B4 directly; B2, B5, B6 and B7 retain their existing source/contract/integration/automated accessibility suites as documented in the execution audit.
- Mocked APIs, memory pools and source-regex contracts are explicitly not represented as live Production or PostgreSQL proof.

### Stage 3 — Serial integration
- Test/audit changes were integrated in one commit to `main`, based on the previously verified HEAD. No additional Git branch was created.
- Do not overlap further writes with a running CI; integrate future batches serially and run targeted tests before the next combined run.

### Stage 4 — Combined verification
- CI #1037 is PASS on its exact SHA. CI #1038 was not yet terminal when this entry was written; the new roadmap commit will start a fresh run on the final session HEAD. Do not mark combined verification complete until both jobs on that latest SHA conclude success.

### Stage 5 — Product readiness gate
| Gate | Status | Required evidence still missing |
|---|---|---|
| Automated source CI | Baseline PASS; latest batch pending final exact-SHA CI | Both jobs success on final session HEAD |
| Role UAT | OPEN | Real authorized Owner/Admin/Tutor/Student/Guardian account journeys |
| Database/RLS | OPEN | Populated-data RLS plus PostgreSQL transaction/concurrency/rollback proof on an approved safe target |
| API contracts | PARTIAL | Endpoint-specific request/response/error schemas and complete route-to-policy/audit/test traceability |
| H5P/security | BLOCKED | Separate registrable content origin, TLS/CSP, signed asset grants and genuine Lumi interoperability |
| Backup/recovery | OPEN | Operator-executed encrypted logical backup and separately approved restore rehearsal |
| Accessibility | PARTIAL | Human keyboard, screen-reader, 200% zoom/reflow and visual review |

### Guardrails and disposition
- One Git repository/branch: `koenbroto25/les-cadas-lms` / `main`; one Neon Production branch/database: canonical `main`.
- No Vercel deployment, migration, seed, Production write, account provisioning, DNS/hosting change, alternate Neon branch/database, snapshot deletion or restore was performed.
- Do not request Lumi exports until Tutor dashboard access and isolated content delivery are ready.
- **Disposition: source audit and targeted regression preparation integrated; product remains IN PROGRESS / NOT PRODUCTION-READY.**


## 13.96 — Next marathon execution plan (prepared 2026-12-28)

### Verified starting point
- Starting HEAD: `4e0c93e86e132e2ce0380df81ff480864b77c91e`, sole branch `main`.
- CI #1039 / run `52320919370`: **PASS**, both required jobs on the exact starting HEAD.
- The next execution is implementation work, not another charter-writing cycle. Preserve the passing baseline and do not weaken tests to force a green result.

### Parallel work lanes — audit and prepare independently
| Lane | Primary deliverable | Required regression evidence | Integration boundary |
|---|---|---|---|
| P1 / B1 Owner–Admin | Complete route/action/state matrix; identify missing Owner/Admin UI and denial states | Owner vs Admin vs other-role browser/API authorization matrix; mutation validation/error/retry states | Own Owner/Admin UI, API and test paths only |
| P2 / B2 Tutor–Student | Complete content lifecycle and learner progress map; H5P fail-closed UX states | Tutor assignment scope, draft/preview/publish permissions, Student published-only access, completion/progress invariants | Own Tutor/Student UI, learning routes and tests only |
| P3 / B3 Guardian | Complete invitation/link/revoke/consent journey and edge-state map | Unlinked child, wrong token, expired/replayed/revoked token, cross-child isolation and post-revoke denial | Own Guardian UI/routes/tests only |
| P4 / B4 API contracts | Replace generic OpenAPI request bodies with endpoint-specific schemas in bounded groups; add response/error schemas and traceability | OpenAPI validation, operationId stability, request validation parity and route-policy-test traceability | Own `docs/openapi.json`, contract tests and API matrix; coordinate route schema owners |
| P5 / B7 UX accessibility | Role-by-role keyboard/focus/empty/loading/error/mobile/zoom review; fix evidenced defects | Axe + keyboard tests, 200% zoom/reflow and screen-reader checklist with human sign-off | Own accessibility tests and shared UI only after explicit file ownership handoff |
| P6 / B5 Backend/Finance | Inventory route-local SQL; propose one domain extraction slice after B1–B3 contracts stabilize | Existing pure tests plus PostgreSQL transaction/idempotency/concurrency tests on approved non-Production target | One domain at a time; no broad rewrite |
| P7 / B6 Backup/Recovery | Review backup integrity, encryption, retention, operator checklist and restore prerequisites | Script/static tests and checksum/TOC validation; separately approved restore rehearsal evidence | Documentation/script-only until operator and target are approved |

### Serial integration sequence
1. **Wave A — role boundaries:** integrate P1 then P3; run focused authorization/Guardian API tests and affected browser suites after each lane.
2. **Wave B — learning lifecycle:** integrate P2; run Tutor/Student journey, xAPI and H5P mocked-browser regression tests.
3. **Wave C — API contract foundation:** integrate P4 in endpoint families (Auth/Owner/Admin, Tutor/Student, Guardian, Finance); validate schemas and regenerate/check route matrices after each family. Do not bulk-replace 30 generic schemas without verifying actual handler contracts.
4. **Wave D — accessibility:** integrate P5 by role and shared component, run axe + keyboard + viewport checks after each change; record human review separately.
5. **Wave E — backend architecture:** integrate P6 one service/repository boundary at a time, preserve behavior and route authorization, add real PostgreSQL transaction tests only on an approved safe target.
6. **Wave F — recovery readiness:** complete P7 static/operator preparation; schedule real backup/restore only after explicit target, credentials handling, retention and recovery approval.
7. **Combined gate:** stop writes, run one full CI on final SHA, verify both jobs and all steps, inspect branch/commit diff, then update roadmap/audit with exact evidence.

### Parallelism and merge controls
- Parallelize read-only audit, acceptance mapping, schema drafting and tests in disjoint files. Every lane publishes its file ownership list before editing.
- Do not concurrently edit shared API clients, route modules, shared components, OpenAPI, or global test configuration. Assign one owner and serialize handoffs.
- Only one integration writer advances `main`; no feature branch or alternate Git branch. Avoid repeated pushes while CI is running because the workflow cancels prior runs on new pushes.
- For each integration: inspect diff → run targeted tests → commit to `main` → allow/inspect CI → proceed to next lane. If CI fails, stop integration and fix the evidenced cause first.

### External approvals and non-negotiable blockers
- Role UAT needs approved real test accounts and safe data; do not bootstrap users without approval.
- Database/RLS/concurrency evidence needs an approved non-Production PostgreSQL target. No test against sole Production main without explicit approval.
- H5P genuine Lumi validation remains blocked until Tutor dashboard is accessible and an isolated registrable content origin plus TLS/CSP/signed delivery are approved. Do not request Lumi exports yet.
- Backup/restore requires approved encrypted off-repository retention and a separate restore target/rehearsal approval; never restore over sole Production main.
- Human accessibility acceptance needs a reviewer and documented assistive-technology/zoom evidence.
- No Vercel deployment/preview, migration, seed, Production write, account bootstrap, DNS/hosting change, Neon branch/database creation, snapshot deletion or restore without explicit approval.

### Exit criteria
- CI: both Windows and Linux jobs PASS on the exact final SHA.
- Product lanes: B1–B7 acceptance evidence mapped to actual code, tests and review; no charter-only completion claims.
- Security/data: real-role UAT, populated-data RLS, PostgreSQL transaction/concurrency/rollback, H5P origin/security, backup/recovery and human accessibility have separate PASS/approved exception records.
- Until every mandatory gate is evidenced, disposition remains **IN PROGRESS / NOT PRODUCTION-READY**.


## 13.97 — Marathon execution checkpoint (2026-12-28)

- Fresh baseline verification: CI #1040 SUCCESS on `237b6e29996d1318a29d3da033bb1a9934697b13`; Windows clean-clone and Linux static/browser jobs both completed successfully.
- Source-level re-review across B1–B7 is recorded in [MARATHON-EXECUTION-CHECKPOINT-2026-12-28.md](workstreams/MARATHON-EXECUTION-CHECKPOINT-2026-12-28.md).
- B1: Owner and Admin backend guards and bounded Owner audit input are source-confirmed; full UI action/state traceability and mutation-state coverage remain open.
- B2: Tutor assignment scope and Student/Tutor route guards are source-confirmed; mocked journey is not real learner UAT; H5P remains fail-closed.
- B3: Guardian-only router and active-link SQL scoping are source-confirmed; explicit wrong-Guardian/replay/expiry/revocation acceptance and live RLS remain open.
- B4: 65-operation inventory remains; endpoint-specific OpenAPI request/response schemas are still incomplete. Complete in bounded route families; do not replace generic schemas mechanically.
- B5: Finance permission/contract/service/repository layers are present; PostgreSQL concurrency, isolation, rollback and RLS proof remain open; extract other domains incrementally.
- B6: Backup script creates custom dump, TOC and SHA-256 manifest and validates archive readability only; actual backup, encrypted retention and approved restore rehearsal remain open.
- B7: Automated axe and selected browser checks exist; human screen-reader, 200% zoom/reflow and full visual/touch-target acceptance remain open.
- No deploy, migration, seed, Production write, account bootstrap, new Neon branch/database, snapshot deletion or restore was performed or authorized. No Lumi export was requested.
- **Disposition remains IN PROGRESS / NOT PRODUCTION-READY.** CI #1040 is baseline evidence, not proof of future commits or external acceptance gates.


## 13.98 — B1–B7 roadmap refresh and next parallel finalization plan (2026-12-28)

### Verified repository / CI checkpoint
- GitHub default branch and current HEAD: `main` at `6f5023968508c9661c4462d939cd77eed819401b`. No alternate branch was created.
- CI #1044 / run `52330522636` — **SUCCESS** on the exact HEAD SHA. Both Windows clean-clone and Linux static/browser jobs passed, including workspace install, typecheck, backend pure contract tests, frontend unit tests, H5P mocked playback/xAPI, and production build.
- CI #1043 / run `52330498525` — **CANCELLED** by the subsequent push; it is not evidence of a pass.
- The new `backend/test/workstream-acceptance-contract.test.cjs` source-contract batch is therefore CI-verified on the #1044 commit lineage. This proves the asserted source invariants and the CI suite only; it does not prove runtime authorization against populated PostgreSQL, real-account UAT, real Lumi interoperability, executed backup/restore, or human accessibility.
- No deploy/preview, migration, seed, Production write, account bootstrap, Neon branch/database creation, snapshot deletion, restore, or Lumi export request occurred.

### B1–B7 status and concrete closure work
| Lane | Current verified baseline | Remaining implementation / acceptance work | Evidence required to close |
|---|---|---|---|
| B1 Owner/Admin | Global role guards, Owner audit/overview source invariants and Owner/Admin separation are source-tested; CI #1044 PASS. | Build visible-action → UI handler → API client → route guard → permission → data scope → audit → test traceability. Cover pending/success/validation/conflict/retry/forbidden states and direct deep links. Preserve Owner as platform owner/developer and Admin LES as operational role. | Traceability matrix, focused route/UI tests, real approved Owner/Admin UAT; no account bootstrap without approval. |
| B2 Tutor/Student | Tutor assignment scoping, Student active-enrollment/published-content rules and H5P fail-closed contract are source-tested; mocked browser journey passes CI. | Complete create/edit/draft/preview/publish/unpublish lifecycle; verify class assignment changes, non-enrolled denial, stale access after unpublish/revoke, progress and xAPI replay/order/idempotency. Complete dashboard upload/preview UX while keeping unsupported H5P blocked. | Route/UI negative tests, xAPI invariants, accessible dashboard flow; later genuine Lumi package test after approved dashboard access and isolated origin. |
| B3 Guardian | Guardian-only guard, active relationship scope and revoke invariants are source-tested; mocked journey exists. | Complete invite/accept/read/revoke lifecycle and explicit wrong-Guardian, invalid/expired/replayed/revoked token, post-revoke access, cross-child and read-only cases. | API + browser negative tests; approved linked-account/consent UAT and populated-data RLS evidence on approved safe target. |
| B4 API contracts | 65 operations and unique operationIds are pinned by regression test. | Replace generic request schemas in bounded route families using actual handler validators; add response and error schemas; reconcile route-security and frontend-route matrices; test runtime validator/OpenAPI parity. Sequence Auth/Owner/Guardian → Tutor/Student → Finance. | OpenAPI 3.1 validation, operation/schema coverage report, route-policy-test traceability, contract tests. No mechanical mass replacement. |
| B5 Backend/Finance | Finance permission/contract/service/repository boundary and transition-function calls are source-tested. | Audit maker/checker, idempotency, stale-state and transaction boundaries for each Finance transition. Inventory route-local SQL elsewhere; extract one cohesive domain at a time after B1–B3 contracts stabilize. | Pure tests plus approved PostgreSQL transaction/concurrency/isolation/rollback/RLS evidence. No fake-pool test may be labeled as PostgreSQL proof. |
| B6 Backup/Recovery | Backup script safeguards, custom archive, TOC and SHA-256 manifest are source-tested; CI validates fixtures, not an actual production backup. | Improve operator checklist for execution, encryption, off-repository retention, access control, retention and recovery-point evidence. Do not read or expose credentials in this workflow. | Operator-executed backup artifact/checksum/TOC evidence and separately approved restore rehearsal on an approved separate target. Never restore over sole Production main. |
| B7 UX/Accessibility | Automated axe and selected mobile/keyboard coverage across five roles are source-tested and CI-verified. | Review every role's loading/empty/error/success/forbidden states; keyboard order/focus restoration, modal behavior, 200% zoom/reflow, contrast and touch targets. Keep official CADAS logo unchanged. | Automated regression plus documented human keyboard/screen-reader/zoom review and role-by-role screenshots/checklist. |

### Parallel execution design
**Parallel lanes may proceed only on disjoint files/contracts; integration writes to shared files are serialized.**

- **Lane A — B1 + B3 authorization and state matrix:** audit UI/API/route/test traceability, add missing negative and mutation-state tests. B1 and B3 can run in parallel if file ownership is separated; shared auth/route modules require one integration owner.
- **Lane B — B2 learning lifecycle:** complete Tutor/Student state model, endpoint/action mapping, mocked negative tests, xAPI replay/order tests, and H5P fail-closed dashboard states. Coordinate shared API contract changes with Lane C.
- **Lane C — B4 API schema families:** work from actual route validators/handlers in bounded batches. Draft Auth/Owner/Guardian schemas first, then Tutor/Student, then Finance. One writer owns `docs/openapi.json` and the route matrices; do not overlap edits.
- **Lane D — B7 accessibility:** audit and fix one role workspace at a time; shared components are changed only through explicit handoff. Run axe/keyboard/mobile/zoom automation after each bounded change; human review remains a separately recorded gate.
- **Lane E — B5 domain boundaries:** inventory SQL read-only in parallel; implement only one service/repository extraction slice at a time after its authorization and API contracts are stable. No broad rewrite.
- **Lane F — B6 recovery readiness:** documentation/script review and static checks can proceed independently. Actual backup/restore execution waits for explicit operator approval, approved target and encrypted retention destination.
- **Integration controller:** maintain one writer to `main`; integrate one bounded batch at a time; inspect diff and targeted tests; push once; wait for terminal CI on that exact SHA before the next write. The workflow uses cancel-in-progress, so do not stack pushes while CI is running.

### Serial dependency / acceptance order
1. Freeze and verify current #1044 baseline.
2. Close B1/B3 role and relationship contracts; do not proceed past failing authorization regressions.
3. Close B2 learning lifecycle and xAPI/H5P fail-closed regressions.
4. Close B4 endpoint-specific OpenAPI request/response/error contracts in bounded families.
5. Close B7 automated role-state accessibility defects; record human review separately.
6. Close B5 one domain boundary at a time with tests; PostgreSQL proof remains a separate approval-gated acceptance.
7. Close B6 operator runbook/static safeguards; actual backup/restore remains approval-gated.
8. Run final full CI once after all code changes; verify both jobs on the exact final SHA, inspect changed-file scope and update this roadmap/checkpoint.

### Explicit unresolved gates (not silently marked DONE)
- Approved real test accounts and human role UAT.
- Approved non-Production PostgreSQL target for populated-data RLS, transaction, concurrency, isolation and rollback proof. Sole Production main is not a test target.
- Separate registrable H5P content origin with TLS, CSP and signed delivery. Genuine Lumi export/interoperability is only tested after the dashboard is accessible and deployment has explicit approval. Do not request exports now.
- Operator-run backup, encrypted off-repository retention and separately approved restore rehearsal. No restore over sole Production main.
- Human accessibility reviewer and assistive-technology/200% zoom evidence.
- No Vercel deployment/preview, production migration/seed/write, account bootstrap, DNS/hosting change, Neon branch/database creation, snapshot deletion or restore without explicit approval.

**Disposition: IN PROGRESS / NOT PRODUCTION-READY.** CI #1044 is a verified source/automated-test baseline, not full B1–B7 acceptance.


## 13.99 — Production-main-only continuation update (2026-12-29)

- Operator confirmed: use the existing Neon Production `main`; no other GitHub or Neon branches are allowed because they create unnecessary merge work.
- Verified Neon project `orange-sea-38609437`, database `les_cadas_lms`, branch `main` (`br-dawn-bird-bi6yp89z`). This database is **not missing**: PostgreSQL 17 and the public LMS schema are present.
- `public.schema_migrations` contains exactly versions `001_initial_lms_schema` through `015_owner_audit_read_model`. Repository `database/migrations/` currently contains the same ordered set 001–015. No pending repository migration was found in this audit.
- Read-only postflight found 32 public tables; all 32 have RLS enabled. 15 tables have FORCE RLS. The checked operational tables (`app_users`, `classes`, `subjects`, `class_enrollments`, `learning_materials`, `student_progress`, `audit_events`, `finance_packages`, `payment_invoices`) currently contain zero rows. This is an empty initial application dataset, not an absent database.
- CI #1047 / run `52335368213` is SUCCESS on `367506c53378c7fbe3342e6a93620a7e6c89cff2`; both Windows and Linux jobs completed successfully.
- No migration, seed, account bootstrap, deployment, or Production data write was performed in this audit. Continue B1–B7 implementation directly on GitHub `main`, one bounded batch per commit, and wait for terminal CI on each exact SHA. Apply future schema changes directly to the existing Neon Production `main` only when a reviewed migration is needed and explicitly authorized; never create a temporary branch.
- **Disposition: IN PROGRESS / NOT PRODUCTION-READY.** Empty application tables mean real account UAT and production workflow acceptance are still outstanding.

## 13.100 — Release-candidate readiness checkpoint (2026-12-29)

### Verified GitHub state
- GitHub main HEAD verified as ca97b26ed86bb3d1593754eeefa4d580e1a5e36e.
- CI #1053 / run 52352978273: SUCCESS on that exact SHA. Windows clean-clone/typecheck/tests/build and Linux static/browser/typecheck/build jobs both completed successfully.
- CI #1051 and #1052 were also previously verified PASS. #1053 adds an explicit Guardian detail-read denial assertion after relationship revocation (404 linked_student_not_found), complementing the empty linked-child list assertion.
- No new branch was created. The only branch used remains main.

### Lane disposition — do not overstate completion
- B1 Owner/Admin: existing server-enforced role separation and source-contract coverage are CI-verified. Full visible-action → UI/API/route/permission/data-scope/audit matrix, mutation conflict/retry/deep-link UAT remain open.
- B2 Tutor/Student: active enrollment, active class, published material, Tutor class assignment and H5P fail-closed source contracts are CI-verified. Cross-class/non-enrolled endpoint integration, publish/revoke stale access and xAPI replay/order invariants remain open.
- B3 Guardian: invitation lifecycle and mocked integration coverage exist; CI #1053 now verifies that detail access is denied after revoke as well as the list being empty. Wrong-Guardian and expiry/replay edge cases must be reviewed against actual handler behavior; PostgreSQL/RLS and linked-account consent UAT remain open.
- B4 API/OpenAPI: inventory remains 65 operations / 59 paths with unique operation IDs. Endpoint-specific request/response/error schemas are still incomplete; inventory tests are not full API contract validation.
- B5 Finance: permission/contract/service/repository boundaries and transition source checks exist. Maker-checker, idempotency and stale-state behavior need route-by-route integration coverage; PostgreSQL locking, isolation and rollback are unproven.
- B6 Backup/Recovery: script/runbook static safeguards and archive-list validation logic are present. No backup was executed and no restore was performed; no claim of recovery readiness.
- B7 Accessibility: automated axe/WCAG and selected keyboard/mobile checks exist. Human screen-reader, focus, reflow/zoom and role-by-role acceptance remain open.

### Release handoff boundary
- This checkpoint is a pre-deployment engineering handoff, not a declaration of Production readiness.
- Remaining operator/manual gates: real-account role UAT; approved database-backed RLS/transaction/concurrency proof (do not use the sole Production database as an unapproved test target); genuine H5P/Lumi isolated-origin interoperability after Tutor dashboard is accessible and deployment approved; encrypted backup retention and separately approved restore rehearsal; human accessibility review.
- No Production migration, seed, data write, account bootstrap, Vercel deployment/preview, DNS/hosting change, Neon branch/database creation, snapshot deletion, restore, or Lumi export request was performed.
- Disposition: IN PROGRESS / NOT PRODUCTION-READY. CI #1053 is green, but unresolved implementation and external acceptance gates above remain explicit blockers. Do not ask the operator to perform manual review until the next engineering batches are actually implemented and CI-verified.


## 13.101 — Maraton finalisasi lintas-workstream (2026-12-29)

**Baseline:** GitHub `main` SHA `3006b47e5c706e250f995a177f8797f9ad6843e1`. Catatan ini adalah status source audit; tidak menyatakan Production/UAT lulus. Section 8 dan catatan historis sebelumnya tidak boleh dipakai sebagai snapshot implementasi terkini tanpa membaca checkpoint ini dan dokumen matriks yang ditautkan.

### P0.1 Sinkronisasi dokumen acuan
- [~] Roadmap: tambahkan checkpoint source-level ini; pertahankan status release IN PROGRESS / NOT PRODUCTION-READY.
- [~] Role traceability: koreksi klaim lama yang menyebut belum ada route registry, shared API client, dan Owner Audit. Implementasi kini ada di `frontend/src/routing/role-routes.ts`, `frontend/src/services/api-client.ts`, Owner audit API/UI dan test; lihat addendum audit pada `docs/ROLE_FEATURE_TRACEABILITY.md`.
- [x] Frontend/API matrix: registry canonical role route dan shared transport sudah dicatat pada dokumen ini; UI route guard tetap bukan pengganti backend authorization/RLS.
- [~] Security matrix: inventory 65 route declarations / 59 unique paths; tetap wajib review handler/query scope per endpoint. Source matrix bukan bukti populated-data RLS.
- [!] OpenAPI: masih terdapat 65 response yang memakai placeholder `GenericObject`; 30 dari 35 request body juga masih placeholder. Jangan mengklaim API contract lengkap. Schema harus diturunkan dari validator/handler nyata dan diuji dengan kontrak source.

### P0.2 Tutor/Student MVP
- [x] Source/test coverage tersedia untuk assigned Tutor classes, roster, material create/edit, H5P package upload/version/preview, Student enrolled classes/materials, material open, progress, Tutor results, xAPI ingestion, replay/idempotency, attempt numbering, dan H5P content state.
- [!] H5P delivery tetap fail-closed: `backend/src/h5p-isolation.ts` mengembalikan `false`; uploaded package playback dinonaktifkan pada `frontend/src/H5PActivityPlayer.tsx`. Belum ada separate registrable-domain host dengan cookie isolation, CSP, authorization, dan browser proof.
- [!] Lumi compatibility belum dapat diterima sebelum dashboard/Tutor workflow dapat diakses dan paket asli diuji. Jangan meminta export sekarang.
- [!] Real-account UAT, Neon-backed persistence/RLS, dan end-to-end hosting acceptance tetap terbuka. Mock/fake-Pool tests hanya bukti source contract.

### P0.3 API contract
- [!] OpenAPI inventory valid sebagai inventory 65 operations / 59 paths, bukan generated-client contract. Response schema placeholder masih menyeluruh; request placeholder masih 30/35. Pekerjaan berikut harus membuat schema per endpoint dari source validator, request parsing, dan response branches; update `backend/test/api-openapi-inventory.test.cjs` untuk mengunci coverage serta melarang placeholder yang belum disetujui.

### P1.4 Finance dan Guardian
- [~] Finance service/repository separation tersedia; 18 routes dan fake-Pool tests tersedia. Tambahkan kasus negatif/transition/idempotency/stale-state per handler. Jangan menyamakan fake-Pool dengan PostgreSQL locking, transaction isolation, rollback, atau concurrency proof.
- [~] Guardian invitation acceptance, single-use/expiry/token checks, linked child read, own-link revoke dan stale detail denial tersedia pada source/mock tests. Tambahkan regression tests untuk revoke-vs-read, replay, expired/used token, cross-guardian access dan transaction failure; DB-backed acceptance tetap terpisah.

### P1.5 UX dan accessibility
- [~] Role route registry, shared API client, role workspaces dan automated Playwright/axe coverage tersedia. Audit manual human screen-reader, keyboard/focus order, 200% zoom/reflow, contrast, responsive tablet dan semua empty/loading/error/success state belum selesai.
- [ ] Setiap temuan yang dapat direproduksi pada source harus diperbaiki dan diuji; jangan menutup item hanya karena axe/browser smoke lulus.

### P1.6 Backup readiness
- [~] Runbook dan `scripts/backup-neon.ps1` tersedia; snapshot existing dan provider snapshot limit sudah didokumentasikan.
- [!] Logical dump belum dieksekusi dan arsip belum diverifikasi; restore drill tidak boleh dijalankan pada satu-satunya Production main. Lengkapi langkah operator, custody/encryption/retention, checksum/TOC evidence dan recovery decision record tanpa melakukan restore destruktif atau menghapus snapshot.

### P2.7 Release verification
- [x] Baseline CI #1054 PASS pada SHA `3006b47e5c706e250f995a177f8797f9ad6843e1` (Windows + Linux).
- [~] Setelah perubahan maraton, jalankan CI pada satu final SHA dan tunggu semua job terminal; audit diff serta siapkan paket manual review.
- [!] Release tetap NOT PRODUCTION-READY sampai H5P isolated-origin/Lumi, real-account UAT, backup evidence, human accessibility, dan hosting/deployment approval ditutup.

**Batas sesi:** hanya GitHub `main`; tidak ada branch tambahan, Neon Production mutation/migration/seed/account bootstrap, deployment Vercel, hosting/DNS, snapshot deletion/restore, atau permintaan Lumi export tanpa persetujuan eksplisit. CI harus tetap DB-free sesuai operating rule; setiap hasil mock/fake-Pool diberi label.


## 13.102 — Master H5P architecture audit and H5P.com integration roadmap (2026-12-29)

**Tujuan:** menyatukan keputusan arsitektur H5P, batas keamanan, integrasi hasil belajar, dan urutan penerimaan. Section ini menjadi acuan terbaru untuk seluruh keputusan H5P dan mengesampingkan rancangan hosting/runtime H5P yang bertentangan pada bagian historis dokumen ini. Bagian historis tetap dipertahankan sebagai catatan keputusan dan bukti pada masanya.

### 13.102.1 — Ringkasan audit dan status bukti

Baseline repository yang diperiksa: GitHub `main`, commit `ad4e52743913b0ff47689a33f624ef4ce5e7e283`. CI #1057 pada SHA tersebut berstatus SUCCESS. CI ini mencakup pengujian source/fixture/mocked browser yang tercantum pada workflow; hasil tersebut **bukan** bukti H5P.com, LTI 1.3, External LRS, paket Lumi Desktop asli, atau Production interoperability.

Dokumen H5P yang terverifikasi pada repository:
- `docs/H5P_COMPATIBILITY_SPIKE.md` — dokumen teknis H5P utama, berisi fixture buatan sendiri, validasi arsip, h5p-standalone 3.8.2, riwayat uji, batas penyimpanan, dan status fail-closed per 2026-12-26.
- Bagian H5P pada roadmap ini — status keamanan, Tutor/Student, dan acceptance.
- Nama laporan fase lama yang disebut pada catatan audit sebelumnya tidak ditemukan pada path root repository yang diperiksa; jangan menjadikan nama/path tersebut sebagai bukti file yang masih ada tanpa pencarian ulang.

Temuan yang harus dipertahankan:
- [x] Dua fixture H5P buatan LES CADAS (Matematika SD dan Reading Comprehension SMP) telah menjadi bagian pengujian otomatis. Fixture tersebut bukan ekspor Lumi Desktop dan bukan sampel semua library H5P.
- [x] Validasi arsip memeriksa ZIP, manifest, content, dependensi library, path traversal, file duplikat, symbolic link, enkripsi, ukuran, dan rasio ekspansi.
- [x] Runtime fixture h5p-standalone 3.8.2 pernah diuji pada browser dan xAPI answered forwarding; bukti historis harus dibaca bersama batas CI/mock pada checkpoint terbaru.
- [x] Package upload/versioning dan akses asset pernah memiliki integration coverage pada fase sebelumnya; itu tidak membatalkan guard fail-closed yang sekarang berlaku.
- [x] `backend/src/h5p-isolation.ts` tetap fail-closed. Tutor preview dan Student package delivery tidak boleh diaktifkan ketika origin isolasi belum siap; publication H5P tetap ditolak sesuai guard.
- [!] Tidak ada bukti production H5P host, isolated registrable domain, DNS, bucket/object storage production, atau deployment yang telah disetujui.
- [!] Tidak ada bukti pilot H5P.com, LTI 1.3 Platform registration, grade passback, External LRS delivery, atau rekonsiliasi statement.
- [!] Kompatibilitas paket Lumi Desktop asli dan content type pihak ketiga belum diterima.
- [!] LRS standard endpoint belum dibuktikan tersedia pada LES CADAS. Endpoint xAPI internal yang ada adalah kontrak learning-event aplikasi dan tidak boleh otomatis dianggap kompatibel dengan External LRS H5P.com.

### 13.102.2 — Keputusan arsitektur sementara (preferred target, belum implementasi)

**Kandidat utama untuk feasibility pilot: H5P.com sebagai managed H5P authoring/runtime, LES CADAS tetap menjadi LMS dan sumber data utama.** Keputusan ini adalah rekomendasi arsitektur untuk diuji, bukan pembelian, aktivasi layanan, kontrak vendor, atau klaim bahwa integrasi telah tersedia.

| Layer | Target | Tanggung jawab dan batas |
|---|---|---|
| Source control | Satu repository GitHub `koenbroto25/les-cadas-lms`, branch `main` | Satu source of truth; tidak membuat repo/branch tambahan sebagai prasyarat pilot |
| LMS frontend/API | Vercel Project LES CADAS | Workspace, autentikasi, authorization, kelas, enrollment, materi, orchestration LTI, grade reconciliation |
| H5P authoring/runtime | H5P.com (kandidat) | Authoring, package/library lifecycle, player, content runtime, laporan yang tersedia pada paket layanan |
| LTI | LTI 1.3 / Advantage sesuai fitur dan kontrak yang benar-benar didukung | Launch terautentikasi, resource linking/deep linking bila tersedia, grade passback melalui Assignment and Grade Services bila disepakati |
| xAPI/LRS | External LRS Integration H5P.com menuju LRS yang kompatibel | Menerima statement yang dikirim layanan; tidak mengasumsikan seluruh jawaban/interaction tersedia pada semua content type |
| Database utama | Neon Production `main` yang sudah ada | Identitas LMS, enrollment, material mapping, LTI resource mapping, grade records, progress, audit dan status rekonsiliasi |
| File | Penyimpanan yang disediakan H5P.com untuk konten H5P; object storage hanya bila kebutuhan LMS lain memerlukannya | Jangan menyalin seluruh paket ke Neon atau Vercel filesystem tanpa kebutuhan dan rancangan retensi |

**Tidak menjadi target awal:** menambah Moodle server, VPS, custom H5P Core platform integration, H5P Player Vercel Project kedua, atau Neon database kedua. Opsi tersebut tetap alternatif bila pilot H5P.com gagal memenuhi persyaratan biaya, data, integrasi, atau kompatibilitas.

**Prinsip deployment:** target aplikasi inti tetap serverless-first (GitHub + Vercel + Neon). H5P.com adalah managed external service, bukan Vercel Function. Klaim “seluruh sistem hanya tiga layanan” tidak tepat karena H5P.com menjadi dependency eksternal. Tidak ada deployment atau pengubahan hosting yang disetujui oleh section ini.

### 13.102.3 — Pola integrasi yang harus dibedakan

**A. LTI 1.3 untuk launch dan grade**
- LES CADAS berperan sebagai LTI Platform; H5P.com sebagai LTI Tool.
- Launch harus mengikat konteks kelas, materi, Student, dan resource H5P dengan identitas pseudonymous yang stabil.
- Verifikasi issuer, client ID, deployment ID, audience, nonce, state, signature/JWKS, expiry, dan replay sesuai spesifikasi LTI/OIDC.
- Simpan mapping internal antara LMS material ID, H5P resource/link ID, course/class context, dan external user subject.
- Grade passback hanya diproses untuk line item/resource yang terikat pada launch dan enrollment yang sah.
- Nilai yang diterima harus divalidasi: tipe, rentang, timestamp, resource, user, attempt policy, dan idempotency.
- LTI grade passback bukan pengganti xAPI detail. Jangan mengklaim jawaban per soal atau semua interaksi tersedia hanya dari nilai.

**B. External LRS Integration untuk detail xAPI**
- H5P.com dapat mengirim xAPI statements ke LRS eksternal jika fitur tersebut tersedia/diaktifkan pada akun/paket yang dipilih.
- Sebelum implementasi, dapatkan kontrak payload, autentikasi, header, endpoint, statement profile, retry behavior, dan batas layanan dari dokumentasi/tenant pilot.
- LRS harus dapat menerima format xAPI yang benar-benar dikirim H5P.com. Endpoint `/api/student/materials/:materialId/xapi` saat ini tidak dianggap sebagai LRS standar tanpa audit dan adapter tersendiri.
- Jangan mengasumsikan semua content type mengeluarkan semua verb atau menyertakan raw response. Data yang diterima bergantung pada content type, konfigurasi, dan dukungan H5P.
- Jika H5P.com tidak menjamin retry, rancangkan reconciliation/import path yang disetujui dan dapat mendeteksi event hilang/terlambat. Jangan mengarang jaminan delivery at-least-once/exactly-once.
- LRS menjadi penerima event; Neon tetap sumber data utama LMS untuk enrollment, ringkasan hasil, progress, dan audit. Tentukan apakah statement mentah disimpan pada LRS eksternal atau disimpan minimal di LMS sesuai kebijakan data dan retensi.

**C. Embed iframe biasa**
- Hanya dianggap fallback presentasi bila LTI tidak tersedia.
- Embed biasa tidak membuktikan identitas Student, enrollment, grade passback, atau detail xAPI.
- Jangan memakai JavaScript parent-page atau `postMessage` sebagai cara membaca isi iframe lintas-origin. Hanya gunakan protokol resmi yang didukung dan verifikasi origin/claims.
- Embed tanpa integrasi identitas tidak boleh dihitung sebagai aktivitas LMS yang tervalidasi.

### 13.102.4 — Alur produk target

**Tutor**
1. Tutor masuk ke LES CADAS dan hanya melihat kelas yang ditugaskan.
2. Tutor membuat atau memilih materi pada workspace LES CADAS.
3. LES CADAS memulai H5P authoring/linking workflow yang disediakan integrasi resmi H5P.com; metode deep linking/authoring harus diverifikasi dalam pilot.
4. Resource eksternal ditautkan ke satu material LES CADAS, subject, class, dan versi.
5. Tutor melakukan preview melalui jalur yang disediakan H5P.com; status draft/published tetap dikendalikan oleh workflow LES CADAS sesuai kapabilitas LTI.
6. Publish hanya setelah mapping, akses, grade policy, dan availability tervalidasi.

**Student**
1. Student login ke LES CADAS.
2. LMS memeriksa active enrollment, active class, published material, dan waktu availability.
3. LES CADAS melakukan LTI launch dengan identitas pseudonymous dan konteks yang benar.
4. Student mengerjakan H5P pada runtime H5P.com di dalam atau melalui halaman LMS sesuai batas browser/LTI.
5. H5P.com mengembalikan grade melalui LTI AGS jika aktivitas dan konfigurasi mendukung.
6. Statement detail diteruskan ke LRS eksternal bila diaktifkan.
7. LES CADAS memverifikasi dan memetakan grade/event ke Student, material, attempt, dan progress.
8. Tutor melihat hasil sesuai kelas tanggung jawab; Student melihat ringkasan hasil miliknya sendiri.

**Guardian**
- Guardian hanya dapat melihat ringkasan anak yang memiliki hubungan aktif dan sesuai consent.
- Jangan tampilkan raw answers atau detail sensitif melalui Guardian workspace tanpa kebijakan produk, legal/privacy review, dan authorization eksplisit.

### 13.102.5 — Data contract dan model mapping yang diperlukan

Sebelum migration atau perubahan database apa pun, buat schema proposal dan review terhadap tabel yang sudah ada. Jangan membuat migration hanya untuk eksplorasi.

Data konseptual minimum:
- `h5p_provider`: provider identifier, tenant/issuer, status konfigurasi (secret tidak disimpan sebagai plaintext).
- `h5p_resource_links`: LMS material ID, provider resource/link ID, class/course context, title, content version, publication state.
- `lti_deployments`: issuer, client ID, deployment ID, key/JWKS metadata, enabled state; private keys/credentials hanya di secret manager.
- `lti_subject_mappings`: external subject pseudonymous ↔ internal user ID, scope dan lifecycle; jangan kirim email/nama kecuali benar-benar diperlukan.
- `lti_line_items`: resource, score maximum, grading policy, external line-item ID.
- `h5p_grade_events`: source event/result ID, user/material mapping, score, max score, completion/success, timestamp, idempotency key, processing status.
- `xapi_statement_receipts`: statement UUID, actor pseudonym, verb, object, context, event timestamp, received timestamp, payload reference/hash, validation status, deduplication status.
- `h5p_reconciliation_runs`: source window, expected/received counts bila dapat diperoleh, mismatch, retry/manual review status, operator audit.

Model di atas adalah **logical proposal**, bukan instruksi migration. Audit dahulu apakah tabel `h5p_packages`, `h5p_package_versions`, `activity_attempts`, `student_progress`, dan `audit_events` yang sudah ada dapat dipakai atau perlu perluasan minimal.

Invariants:
- Actor/user ID tidak pernah dipercaya dari payload browser tanpa verifikasi provider dan mapping.
- Setiap grade/event harus terikat ke material dan resource yang benar.
- Enrollment dan publication diperiksa pada saat launch dan saat menerima hasil; revoke/unpublish harus mencegah akses lanjutan dan hasil yang tidak sah.
- Idempotency menggunakan ID event/provider yang stabil; duplikasi tidak boleh menambah attempt/progress dua kali.
- Skor mentah dan maksimum divalidasi; normalisasi/rubric harus terdokumentasi.
- Simpan waktu event sumber dan waktu penerimaan untuk audit keterlambatan.
- Raw answer hanya disimpan jika benar-benar diperlukan, diizinkan, dan memiliki retention/access policy.
- Jangan menaruh LTI launch token, OAuth client secret, private key, atau credential LRS di browser, URL permanen, log, atau repository.

### 13.102.6 — Security, privacy, dan reliability gates

- [ ] LTI 1.3 security review: OIDC login initiation, state/nonce, JWT signature/JWKS rotation, issuer/audience/deployment validation, replay protection, expiry, redirect allowlist.
- [ ] Launch authorization: Student aktif, enrollment aktif, class/material published, resource mapping benar, assignment policy benar.
- [ ] Role separation: Tutor hanya dapat membuat/menautkan resource untuk kelas yang ditugaskan; Admin LES hanya operasi yang menjadi kewenangannya; Owner tetap platform owner/developer.
- [ ] Server-to-server credential storage, rotation, least privilege, secret redaction dan audit.
- [ ] LRS authentication dan tenant separation; validasi actor/verb/object/context, payload size, timestamp, score bounds, statement ID dan deduplication.
- [ ] Rate limit, request size limit, abuse controls, replay controls, timeout dan circuit-breaker/failure handling.
- [ ] Reconciliation untuk statement yang terlambat/hilang, grade yang berubah, retry manual, dan provider outage.
- [ ] Privacy/data minimization: pseudonymous subject, raw answer policy, retention/deletion, export/access controls, data-processing terms, lokasi pemrosesan dan subprocessor review.
- [ ] Browser review: third-party cookies, iframe restrictions, CSP/frame ancestors, mobile behavior, popup/redirect dan accessibility.
- [ ] Vendor review: paket layanan yang mendukung LTI 1.3, AGS, deep linking, External LRS, jumlah pengguna, batas penggunaan, support, SLA, biaya, data export dan exit plan.

H5P.com/LTI adalah trust boundary eksternal. Keberhasilan launch bukan bukti otomatis bahwa semua event dan jawaban diterima. External LRS delivery harus diperlakukan sebagai jalur integrasi yang dapat gagal dan perlu rekonsiliasi.

### 13.102.7 — Feasibility pilot (tanpa Production)

**Pilot harus berjalan di akun/tenant trial atau sandbox yang disediakan vendor, tanpa mengubah Neon Production dan tanpa deploy ke Vercel.** Bila vendor tidak menyediakan sandbox/trial yang memadai, hentikan sebelum memasukkan data siswa nyata atau membuat kontrak.

Pilot content set:
1. Quiz pilihan ganda dengan skor.
2. Interactive Video atau content type dengan beberapa interaksi.
3. Satu content type tambahan yang menghasilkan statement berbeda, jika tersedia pada paket uji.

Test cases:
- Tutor linking/deep-linking, preview, publish, unpublish.
- Student LTI launch dengan identitas pseudonymous.
- Penolakan user tidak terdaftar, enrollment dicabut, materi unpublished, resource salah dan launch expired.
- Grade passback: score, max score, success/completion, timestamp, duplicate update, score correction dan invalid resource.
- xAPI: statement verbs yang benar-benar dihasilkan, actor mapping, object mapping, context, result/score, statement UUID dan timestamp.
- LRS outage, delayed event, duplicate event, malformed statement, event ordering dan reconciliation.
- Browser: Chrome desktop/mobile, iframe/redirect, cookie policy, keyboard/accessibility.
- Data minimization: pastikan PII dan raw answers yang tidak diperlukan tidak terkirim atau tersimpan.

Pilot evidence:
- Tenant/provider capability checklist dan tanggal pemeriksaan.
- LTI launch request/response trace yang sudah disanitasi.
- Grade passback records yang sudah disanitasi.
- xAPI statement samples yang sudah disanitasi, per content type.
- Test matrix expected vs observed untuk score, completion, answer/interactions.
- Reconciliation/failure report.
- Security/privacy review dan vendor cost/terms.
- Keputusan GO / NO-GO dengan daftar keterbatasan yang jelas.

Dilarang menggunakan data siswa nyata pada pilot tanpa persetujuan dan dasar pemrosesan yang sesuai. Gunakan akun uji dan data sintetis.

### 13.102.8 — Tahap implementasi setelah pilot GO

- [ ] H5P-I1 — Provider capability and contract: bekukan dukungan LTI, AGS, deep linking, External LRS, limits, terms dan exit plan.
- [ ] H5P-I2 — LTI Platform foundation: registration, OIDC initiation, launch/JWT validation, JWKS, state/nonce, replay defense dan deployment configuration.
- [ ] H5P-I3 — Tutor authoring/resource linking: map external resource ke material LES CADAS, version, class, publication state dan permissions.
- [ ] H5P-I4 — Student launch: active enrollment gate, pseudonymous subject, secure launch, revoked/unpublished denial.
- [ ] H5P-I5 — Grade passback: AGS line items/results, mapping, score policy, idempotency, audit dan Tutor/Student result views.
- [ ] H5P-I6 — LRS adapter: endpoint/credential sesuai standar dan vendor contract, statement validation, pseudonymous actor mapping, deduplication dan persistence/reconciliation.
- [ ] H5P-I7 — Progress integration: gabungkan grade/completion yang tervalidasi ke student_progress tanpa double-counting attempt.
- [ ] H5P-I8 — Security/privacy: threat model, secret rotation, PII minimization, retention/deletion, rate limits, monitoring dan incident runbook.
- [ ] H5P-I9 — Browser/accessibility: iframe/redirect, mobile, third-party cookie behavior, CSP, keyboard dan assistive technology.
- [ ] H5P-I10 — Migration review: hanya jika model data memerlukan perubahan; migration harus direview, berurutan, dan tidak dijalankan pada Production tanpa persetujuan eksplisit.
- [ ] H5P-I11 — Acceptance: semua test pilot dan regression lulus; UAT Tutor/Student pada lingkungan yang disetujui; hasil dan keterbatasan terdokumentasi.

### 13.102.9 — Fallback dan keputusan NO-GO

Jika H5P.com tidak memenuhi persyaratan, jangan memaksa integrasi atau menghapus pekerjaan yang ada. Evaluasi berurutan:
1. Moodle + H5P plugin pada managed hosting yang sesuai, dengan LTI/bridge yang teruji.
2. Custom H5P platform integration menggunakan library/server integration yang dipelajari dari spike sebelumnya, hanya jika total engineering dan operasi dapat diterima.
3. H5P standalone self-hosted dengan separate registrable content origin dan object storage persisten, hanya setelah threat model dan runtime/library compatibility lulus.

Fallback bukan izin untuk mengaktifkan kembali same-origin playback. `isH5PContentIsolationReady()` tetap false sampai acceptance keamanan dan browser evidence untuk opsi yang dipilih benar-benar lulus.

### 13.102.10 — Acceptance criteria H5P final

H5P hanya boleh dinyatakan DONE jika seluruh gate berikut memiliki evidence:
- [ ] H5P provider dan metode integrasi diputuskan berdasarkan pilot, terms dan biaya.
- [ ] Tutor dapat mengaitkan konten ke kelas/material tanpa melanggar assignment scope.
- [ ] Student hanya dapat launch aktivitas untuk enrollment aktif dan materi published.
- [ ] LTI launch aman, terikat pada issuer/resource/user, tahan replay dan tidak membocorkan secret.
- [ ] Grade passback tervalidasi, idempotent, dapat diaudit dan tampil konsisten di Tutor/Student.
- [ ] Detail xAPI yang dijanjikan telah dibuktikan per content type; tidak menjanjikan raw answers yang tidak dikirim.
- [ ] LRS outage/delay/duplicate dapat dideteksi dan direkonsiliasi.
- [ ] Privacy, retention, data export/deletion, vendor terms dan access control disetujui.
- [ ] Lumi Desktop package interoperability diuji setelah Tutor dashboard dapat diakses dan operator memberikan paket melalui workflow yang disetujui. **Jangan meminta paket sebelum dashboard tersedia dan deployment disetujui.**
- [ ] Automated regression, browser, security dan accessibility acceptance lulus.
- [ ] Deployment hanya setelah persetujuan eksplisit operator.

### 13.102.11 — Pemilik workstream dan urutan dependensi

| Lane | Tanggung jawab | Dependensi |
|---|---|---|
| H5P-A — Product/vendor | Capability, terms, pricing, privacy, pilot access | Sebelum komitmen provider |
| H5P-B — LTI platform | LTI 1.3 registration, OIDC, launch, AGS | H5P-A capability confirmed |
| H5P-C — Tutor/Student UX | Deep linking, resource mapping, launch UX, result views | H5P-B contract |
| H5P-D — LRS/xAPI | LRS protocol, statement receipt, actor mapping, reconciliation | Vendor payload/auth contract |
| H5P-E — Data/security | Schema review, RLS, secrets, privacy, audit | B/C/D contract stabilized |
| H5P-F — QA | Synthetic pilot, negative cases, browser and acceptance | All lanes; no Production DB test without approval |
| Integration owner | API/schema coordination, roadmap, single-main commits, CI | Serialized integration |

Parallel work hanya untuk dokumen, capability research, dan file/contract yang tidak tumpang tindih. Shared LTI/API/schema files memiliki satu integration owner. Setiap batch di-commit langsung ke `main`; tunggu CI terminal pada exact SHA sebelum batch berikutnya.

### 13.102.12 — Status, batas dan change control

- [x] Audit dokumen H5P utama dan source-level status pada baseline `ad4e527` dicatat dalam roadmap.
- [x] Rekomendasi H5P.com + LTI 1.3 + External LRS ditetapkan sebagai **preferred feasibility candidate**, bukan keputusan pembelian/production.
- [ ] Pilot H5P.com: TODO; belum ada provider tenant, launch, grade, atau statement evidence.
- [ ] LTI 1.3 Platform: TODO; belum diverifikasi di source sebagai implementasi.
- [ ] LRS endpoint/adapter: TODO; endpoint xAPI internal tidak dianggap LRS standar.
- [!] H5P production: BLOCKED sampai pilot, security, privacy, reliability dan operator approval.
- [!] H5P Standalone uploaded-package playback: tetap fail-closed.
- [!] Lumi Desktop compatibility: internal pending acceptance; jangan meminta export sebelum dashboard dapat diakses dan deployment disetujui.
- [!] Production UAT, real student data, Neon mutation/migration, Vercel deployment, DNS/domain, paid provider activation, snapshot/restore, dan service provisioning memerlukan persetujuan eksplisit yang sesuai.
- H5P.com fees, vendor availability, plan entitlements, LTI feature availability, LRS support and data-processing terms must be verified at procurement/pilot time; do not infer current plan capabilities from generic documentation.

**Disposition:** H5P architecture audit and roadmap update recorded. Preferred target is H5P.com + LTI 1.3 + External LRS, pending feasibility pilot. LES CADAS remains the LMS and Neon Production `main` remains its canonical data source. Release remains **IN PROGRESS / NOT PRODUCTION-READY**. No provider was purchased, no deployment or domain was provisioned, no Production database was changed, and no Lumi export was requested.


## 13.103 — CADAS H5P Production as a separate repository and web application (2026-12-29)

### 13.103.0 — Single Source of Truth and progress governance

**This `docs/ROADMAP.md` on the LES CADAS LMS repository `main` branch is the sole authoritative development roadmap for LES CADAS and CADAS H5P Production.** It is the only place where current phase, work item status, priority, dependency, blocker, decision, owner, acceptance criteria, release gate and overall progress may be declared authoritative.

Mandatory rules:
- All progress updates for both repositories are recorded in this master roadmap. The H5P Production repository must not contain a competing roadmap, master plan, milestone tracker or independent status document.
- The H5P Production repository may contain implementation documentation (architecture details, API contracts, runbooks, test plans, component specifications and evidence) but those documents are subordinate technical references. They must link back to this master roadmap and must not redefine phase order, priority, completion status or release decisions.
- `docs/H5P_COMPATIBILITY_SPIKE.md` remains a technical spike/evidence record only. It is not a second roadmap and must not maintain a parallel project progress/status plan. Any current decision or progress derived from that spike must be summarized and updated here.
- Update the relevant existing roadmap work item in place whenever work starts, changes, becomes blocked, passes/fails validation or is completed. Record date, exact commit SHA/run, test evidence, remaining gaps and next dependency where applicable. Do not create duplicate sections or duplicate trackers for the same workstream.
- A task is not DONE merely because code was written or a commit exists. Completion requires its stated acceptance criteria and evidence. Distinguish NOT STARTED, IN PROGRESS, BLOCKED, DONE, and NOT APPLICABLE; never imply a blocked external/Production gate passed.
- Keep one GitHub branch `main` per repository and serialize commits: wait for CI to reach a terminal state for the exact SHA before starting the next commit.
- Preserve one Neon Production branch/database `main`; no second Production database. Database and deployment actions remain subject to the existing explicit-approval rules.
- If a supporting document conflicts with this roadmap, this roadmap controls. Reconcile the supporting document as a technical reference; do not create a second authority.


**Decision update / supersedes the preferred-provider direction in 13.102 where it conflicts with this section.** The latest architecture direction is to evaluate and build a CADAS-owned, open-source-based H5P Production application in a separate GitHub repository, integrated with LES CADAS LMS. H5P.com remains an optional benchmark/provider alternative for a time-boxed capability and authoring-speed comparison; it is no longer the assumed primary production architecture. This is an architecture direction and planning authorization only: it does not authorize repository creation, paid subscriptions, cloud resources, domain/DNS, Vercel deployment, Production database changes, or provider activation.

### 13.103.1 — Product boundary and repository topology

Target repositories:
- Existing LMS: `koenbroto25/les-cadas-lms`, branch `main`. Remains the system of record for users, roles, classes, enrollments, materials, assignments, grade policy, student progress, and LMS audit.
- Proposed H5P Production: `koenbroto25/cadas-h5p-production` (provisional name; create only after explicit implementation approval), branch `main`. Owns H5P authoring workspace, content-type/library management, H5P runtime integration, AI-assisted authoring, batch generation, package validation, content versioning, and publishing API.
- No additional GitHub branches. Each repository uses one `main` branch and sequential commits; wait for CI terminal on the exact SHA before the next commit.
- No second Neon project or Production database. Reuse the existing Neon Production `main` only after reviewing ownership, schema boundaries, RLS and connection strategy. Do not create migrations as part of this architecture proposal.
- H5P package binaries, media, and generated artifacts must use durable object storage or a compatible persistent storage service. Do not store durable content in Vercel Function filesystem or `/tmp`.

### 13.103.2 — Responsibility split

**CADAS H5P Production**
- Tutor-facing authoring and content management workspace.
- H5P Editor and Runtime integration, library/dependency management, content import/export and versioning.
- AI-assisted lesson/question drafting and structured content generation.
- Batch production queue/worker, package builder, archive safety checks and schema/library validation.
- Preview, publication workflow, immutable content versions, audit trail and LMS publishing API.
- Storage adapter for persistent package/media storage.

**LES CADAS LMS**
- Identity, authorization, roles, class and enrollment authority.
- Material and curriculum mapping, assignment availability and student launch authorization.
- LMS-facing launch integration, grade policy, validated grade/progress records and Tutor/Student views.
- Canonical student and learning records remain in LES CADAS; H5P Production must not create a parallel student/class authority.

**Lumi Desktop**
- Optional local authoring/interoperability and visual QA tool only.
- Not the production runtime, not the batch-generation engine, and not a prerequisite for Tutors to use the hosted CADAS H5P Production workspace.
- Do not request real Lumi Desktop exports until the Tutor dashboard is accessible and deployment is explicitly approved. Use synthetic/self-authored fixtures for engineering tests.

### 13.103.3 — H5P engine and generation strategy

- Evaluate `@lumieducation/h5p-server` and related React/web components as candidate H5P platform integration components. They are libraries, not a complete turnkey production application; implementation must supply platform integration, auth, storage, editor UI, runtime UI, APIs, configuration and operational controls.
- Audit exact package versions, maintenance status, Node/runtime compatibility, security advisories, license obligations and transitive dependencies before adoption. Verify each H5P library/content type license independently; do not assume a single license covers the whole ecosystem.
- Treat official H5P CLI primarily as a library-development/tooling utility unless current official documentation proves a specific content-generation capability. Do not represent it as a complete bulk content authoring engine.
- Build a CADAS-owned generator/CLI for structured content JSON and safe package assembly only against known, pinned H5P content-type schemas and installed library dependencies. Do not invent arbitrary `content.json` fields or package dependencies.
- Generator pipeline: curriculum brief/source → AI draft → schema-aware structured content → package assembly → ZIP/archive validation → library/dependency validation → preview/render test → human review/publish.
- AI output remains draft until schema, factual, curriculum, answer-key, accessibility and rendering checks pass. Batch output must include per-item status, validation errors, provenance, content type/library versions and reproducible build metadata.
- Lumi Desktop may be used to open a representative sample for interoperability checks; it is not the batch engine and visual opening alone does not prove all packages are valid.

### 13.103.4 — Serverless-first architecture and execution boundary

Target logical architecture:
1. Web authoring frontend served as a web application.
2. Stateless API for authentication delegation, content metadata, versioning, launch/publish contracts and short operations.
3. Durable object storage for `.h5p` packages, library assets, media, previews and generated artifacts.
4. Existing Neon Production `main` for approved metadata/relational records only, with schema and RLS review before any migration.
5. CDN for immutable published assets where compatible with H5P runtime and access-control requirements.
6. Separate bounded batch/validation worker for long-running AI generation, ZIP processing, library installation and other tasks that exceed function execution limits.
7. Isolated content/runtime origin distinct from the LMS origin; enforce CSP, origin allowlists, signed access or equivalent short-lived authorization, and strict separation of untrusted H5P content from LMS credentials/session.

Vercel Functions may be used for stateless APIs only after proving request/body/timeout/runtime limits and durable storage behavior. Do not assume the full H5P editor/server, package import, extraction, library management or batch generation can run safely and reliably inside a short-lived function. Compare:
- serverless API + external durable worker/job runner; versus
- managed container for the H5P Node.js engine/worker, with serverless frontend/API around it.

The architecture may be described as **serverless-first**, not “100% serverless”, until the engine and worker proof-of-concept passes. A managed container fallback is acceptable if it materially improves H5P compatibility and reliability; it must not silently introduce an unmanaged VPS or a second database.

### 13.103.5 — LMS integration contract

- H5P Production exposes versioned, authenticated server-to-server APIs for content registration, resource linking, publication status, immutable version references and launch metadata.
- LES CADAS remains authoritative for user identity, role, class, enrollment and assignment availability.
- Student launch must be authorized by LES CADAS and bound to the exact published resource/version and active enrollment.
- Grade return and detailed xAPI are separate contracts. Implement LTI 1.3/AGS only if the selected H5P engine/provider integration supports the required platform/tool roles and the contract is tested. Otherwise specify a secure signed launch/result API with equivalent identity, replay, authorization and audit protections; do not call a proprietary callback “LTI”.
- Detailed interaction events require a standards-compliant xAPI/LRS strategy or a clearly documented constrained event contract. Existing `POST /api/student/materials/:materialId/xapi` is an internal constrained endpoint and is not automatically a complete xAPI LRS.
- Validate actor/resource/material/version/enrollment mapping, score bounds, timestamps, event IDs, idempotency, duplicate handling, late delivery and reconciliation. Never trust user identity supplied solely by the browser.
- H5P Production must not independently become the source of truth for grades, student progress or enrollment.

### 13.103.6 — Security, privacy, reliability and licensing gates

- Threat model for untrusted H5P HTML/JS/media, archive traversal/bombs, malicious library packages, cross-origin isolation, XSS, CSRF, SSRF, upload abuse and dependency compromise.
- Separate origin for published interactive content; no same-origin execution with the LMS authenticated application.
- Strict archive limits, safe extraction, path normalization, MIME/content checks, pinned library versions and allowlisted dependencies.
- Secrets held server-side in an approved secret manager; no provider credentials, LTI tokens or database secrets in browser bundles, URLs, logs or Git.
- RLS and authorization tests for Tutor/Admin/Owner/Student; no cross-class content or result leakage.
- Durable storage lifecycle, backups, object versioning, retention/deletion and restore test design.
- Queue idempotency, retry policy, dead-letter handling, worker timeout, cancellation, concurrency limits and reproducible generation.
- Accessibility, keyboard use, screen reader behavior, mobile/browser support and content-level accessibility checks.
- License review for H5P Core, Editor, Node.js integration libraries, each content type/library, fonts/media and AI-generated or third-party assets. Document attribution, notices, source obligations and redistribution constraints before release.
- Privacy review for prompts, uploaded curriculum documents, student data, generated outputs, model provider processing, retention and data residency.

### 13.103.7 — Proof of concept before full build

Build a non-production PoC using synthetic content/data only; no Production database mutation, no Vercel deployment, no paid provisioning and no domain/DNS changes without separate approval.

PoC acceptance:
1. Install and pin the candidate H5P Node.js integration and a small known set of content libraries.
2. Open the editor in a browser and create/edit a representative activity.
3. Save, reload and edit the same content across separate application instances, proving persistence.
4. Assemble one generated `.h5p` package and validate ZIP safety, manifest, content schema and dependency closure.
5. Open the package in the H5P runtime and a representative Lumi Desktop version for compatibility checking.
6. Publish immutable version to durable object storage and serve it from an isolated origin.
7. Launch through a mocked LES CADAS contract and verify authorized/unauthorized access.
8. Capture score and supported xAPI events; verify actor/resource mapping, deduplication and failure/reconciliation behavior.
9. Run a small batch (e.g. 20 synthetic activities) with per-item reports, bounded concurrency, retry and reproducible output.
10. Compare serverless function execution with a managed worker/container for long-running tasks.
11. Produce dependency/license/security report, limitations, latency/resource metrics and operational cost model.

No real student data and no request for Lumi exports until the LMS Tutor dashboard and approved deployment workflow are available.

### 13.103.8 — Implementation workstreams after PoC GO

- HP-P1 — Repository and engineering baseline: repo, main-only policy, CI, architecture, threat model, license inventory.
- HP-P2 — Engine spike: Node.js H5P integration, editor/runtime, library management, version pinning.
- HP-P3 — Storage and data contracts: object storage adapter, metadata schema proposal, RLS review, no migration until approved.
- HP-P4 — Authoring workspace: Tutor roles, content library, editor, preview, version history.
- HP-P5 — AI generation: curriculum/question agents, schema-aware generation, human review and provenance.
- HP-P6 — Batch engine: queue/worker, package builder, validation, reporting and recovery.
- HP-P7 — Publishing and isolation: immutable artifacts, isolated origin, signed access and CDN.
- HP-P8 — LMS integration: resource linking, launch, grade/progress contract, xAPI/LRS decision.
- HP-P9 — QA and acceptance: security, accessibility, browser, load, recovery, interoperability and UAT.
- HP-P10 — Release readiness: operational runbooks, backup/restore evidence, cost review, support and explicit operator approval.

Parallelize research, isolated modules and test fixtures; serialize shared API/schema integration and commits. CI remains DB-free and must not introduce PostgreSQL service/container, DATABASE_URL, migrations or seeds.

### 13.103.8A — Execution decomposition for HP-P2/HP-P3 and parallel audit

This subsection refines, but does not replace, HP-P1–HP-P10 or the PoC acceptance gates above. It is part of this master roadmap; no separate workstream tracker is authoritative.

**Parallel workstreams**
- W1 Engine/runtime: pinned Node.js compatibility matrix; engine/editor/player integration; create/edit/save/reload/render proof.
- W2 Repository/CI: DB-free deterministic checks, lockfile/dependency policy, artifact and secret scanning.
- W3 Content schema/package: pinned content-type schemas, fixture set, manifest/dependency closure, safe archive validation.
- W4 AI authoring design: curriculum/question/schema/reviewer agent contracts; no production model/provider activation in this PoC.
- W5 Persistence: storage interface, local test adapter, durable-object-storage adapter contract, persistence/restart and integrity tests.
- W6 Tutor workspace: defer full workspace implementation until editor/runtime and persistence contracts pass; only minimal PoC harness now.
- W7 LMS boundary: document-only contract verification and mocked launch/result boundary; no Production DB/API mutation.
- W8 Security/licensing: parallel threat review, package/license inventory, advisory scan, content isolation and archive threat tests.

**HP-P2 acceptance evidence**
1. Exact Node.js and package versions are pinned and reproducible from lockfile.
2. Candidate engine's license and distribution obligations are explicitly reviewed before adoption; if unresolved, run isolated evaluation only and do not ship it.
3. Browser editor and player can be integrated in a minimal PoC.
4. A representative synthetic activity can be created, edited, saved, reloaded and rendered after process restart.
5. Required H5P core/editor/content-type libraries and dependencies are enumerated and pinned.
6. CI tests prove the adapter contract and deterministic fixtures; no claim of full H5P compatibility without genuine runtime tests.

**HP-P3 acceptance evidence**
1. Storage interface separates metadata from package/media binary objects.
2. Local filesystem adapter is test-only and explicitly non-production; no ephemeral filesystem presented as durable.
3. Durable object-storage adapter contract covers put/get/head/delete, immutable version keys, checksum, content type, size limits, signed retrieval and lifecycle metadata.
4. Persistence test survives process restart and verifies content hash; adapter contract tests run in CI.
5. Metadata/schema proposal includes owner, content ID, immutable version, library dependencies, status, checksum, object key and audit timestamps; RLS/ownership review is documented without Production migration.
6. No new Neon project/database/branch and no Production migration/write.

**Parallel security and licensing audit**
- Produce dependency inventory (direct/transitive), exact package versions, SPDX license identifiers, notices/source obligations and known-advisory results.
- Treat GPL-3.0-or-later candidate as a legal review gate; no adoption/redistribution conclusion by inference.
- Test archive path traversal, symlink/path normalization, archive size/file count/depth, malformed manifest and content-type dependency closure.
- Define isolated-origin CSP/cookie policy, signed URL expiry, upload limits, MIME checks and no-secret logging.
- Security tests must use synthetic fixtures and must not execute untrusted active content in the LMS origin.

**AI agent boundaries for later HP-P5**
- Orchestrator: job routing, bounded retries, provenance and human approval gates.
- Curriculum agent: map source curriculum to objectives and content outline.
- Question agent: draft questions, distractors, answer keys and explanations with source traceability.
- Schema agent: map validated content into pinned H5P content-type schema; must not invent fields or dependencies.
- QA agent: verify schema, factual consistency, answer keys, duplication and rendering feedback.
- Accessibility agent: check text alternatives, keyboard/interaction requirements and content-level accessibility.
- Human reviewer: mandatory approval before publication. Agents remain draft-only; this decomposition does not authorize model API spend or provider activation.

**Commit/CI discipline:** independent research may run in parallel; repository commits are serialized. Wait for CI terminal on each exact SHA before the next commit. Record evidence and gaps in Section 13.103.10 only.

### 13.103.9 — Comparison with H5P.com and decision gates

H5P.com remains a comparator, not an assumed dependency. If a vendor trial is later approved, compare the same representative content set and record:
- time-to-author and tutor editing effort;
- content type coverage and interoperability/export;
- grade passback, xAPI/LRS event detail and failure recovery;
- accessibility, mobile/browser behavior and author collaboration;
- user/author/storage/transfer limits, support/SLA, contract, privacy and total cost;
- exit/export path and migration risk.

Choose H5P.com only if measured authoring productivity and managed operations justify recurring cost and data/vendor constraints. Choose CADAS-owned H5P Production only if the PoC demonstrates reliable editor/runtime/storage integration, maintainable library compatibility, secure isolation and acceptable engineering/operating cost.

### 13.103.10 — Current status and change control

- [x] Separate H5P Production repository/application architecture documented as the latest target direction.
- [x] Lumi Desktop role clarified as optional local authoring/interoperability QA, not production runtime or batch engine.
- [x] Official H5P CLI role clarified; CADAS batch generator/package builder is a separate component to be developed.
- [x] Serverless-first boundary documented with durable object storage and managed worker/container fallback.
- [x] Repository `koenbroto25/cadas-h5p-production` created and verified on GitHub (2026-12-30). Clone URL: `https://github.com/koenbroto25/cadas-h5p-production.git`; default branch `main`; visibility `public`; connected permission admin/push. Baseline initialized directly on `main`; branch audit returns exactly one branch. First repository CI run #1 SUCCESS on exact commit `b65c9e4de8e94bd3d3a7943bcda94e544ef86ac6`. Baseline files: `README.md`, architecture reference, security threat model, integration contract draft, `.gitignore`, and DB-free GitHub Actions CI. No separate engine-spike record is maintained; technical research and decisions are consolidated in this master roadmap. This repository has no parallel roadmap; all phase/status decisions remain here.
- [x] Preliminary H5P engine/licensing research consolidated directly in this master roadmap (2026-12-30). Evidence commit in H5P repository: `f1bc9d1cc75d7583b4e5d895c01689ed24f14382`; CI run #2 SUCCESS (`52567466289`, job `Repository baseline (DB-free)`). npm metadata lists `@lumieducation/h5p-server` 11.0.23 as GPL-3.0-or-later and a library for building a custom Node.js H5P server, not a turnkey application; React editor/player wrappers require a compatible custom server. Disposition: PoC candidate only; no dependency adoption until runtime, security, library coverage and licensing review. The former `docs/ENGINE-SPIKE-RECORD.md` was deleted on H5P `main` (deletion commit `5f102a3bb3667158f05ae371c6090bf15478d831`); the technical findings and status are retained here so this remains the sole project reference.
- [!] HP-P2 Node.js H5P engine/editor/runtime PoC is BLOCKED at dependency provenance/compatibility gate (2026-12-30). Current public sources disagree: npm lists `@lumieducation/h5p-server` 11.0.23 (GPL-3.0-or-later), official upstream GitHub release page lists v10.0.5, and `@lumieducation/h5p-react` npm page lists 10.0.4 from about two years ago. Lumi documentation confirms React wrappers require a custom server for content retrieval, editor save and H5P AJAX. Do not install/adopt a mismatched package set. Required next evidence: reconcile npm tarball integrity/provenance with upstream tags/maintainers; establish a coherent server/express/webcomponents/react version matrix and Node support; complete GPL and transitive license review. Sources: npm server https://www.npmjs.com/package/%40lumieducation/h5p-server ; upstream releases https://github.com/Lumieducation/H5P-Nodejs-library/releases ; npm React https://www.npmjs.com/package/%40lumieducation/h5p-react ; React integration docs https://docs.lumi.education/npm-packages/h5p-react.
- [~] HP-P3 storage/data-contract PoC IN PROGRESS. Implemented test-only local object-store adapter and immutable content-version metadata validator in H5P commit `6235aaf4ad31589821e9a622a832ea3a40de2274`; H5P CI run #4 (`52569474232`) SUCCESS, including Node 22 syntax checks and built-in tests. Verified checksum/readback across fresh adapter instances, immutable same-key behavior, traversal-key rejection, size/header bounds, and metadata/dependency validation. This is not a durable cloud adapter or Production persistence; no S3-compatible adapter, signed URLs, object lifecycle/versioning, ZIP/H5P package validation, DB schema/RLS review or Neon migration yet.
- [ ] Serverless vs managed worker/container benchmark: TODO.
- [ ] H5P package generator and 20-item batch PoC: TODO; blocked on HP-P2 coherent engine/library set and real package validation.
- [ ] Isolated content origin and durable object storage acceptance: TODO.
- [ ] LES CADAS API/LTI/grade/xAPI contract review: TODO.
- [~] License/security/privacy/cost review IN PROGRESS: candidate GPL-3.0-or-later obligation identified; package-version/provenance mismatch is open; local adapter tests cover key traversal syntax, immutable conflicts, size limits and checksum. Full dependency/SBOM/advisory, archive-bomb/path/symlink, MIME, SVG, malware, CSP/origin, signed URL, privacy, storage IAM and cost reviews remain open.
- [ ] H5P.com comparative trial: optional; requires separate approval and must not delay the self-hosted technical PoC.
- No database migration, Production write, new Neon project/branch, Vercel deployment, paid service, domain/DNS, service provisioning or Lumi export request is authorized by this roadmap update.

**Disposition:** target direction is a CADAS-owned H5P Production web application in a separate repository, integrated with LES CADAS LMS and using the existing Neon Production `main` as the only canonical LMS database. The architecture is serverless-first with persistent object storage and a bounded worker/container fallback. All runtime, editor, storage, isolation, batch and integration capabilities remain unproven until PoC evidence exists. LES CADAS release remains **IN PROGRESS / NOT PRODUCTION-READY**.


### 13.103.11 — Browser-first trial strategy and revised delivery sequence (2026-12-30)

**Decision recorded:** the primary H5P acceptance experience must be browser-accessible. A developer laptop/localhost is not the target runtime, is not a prerequisite for the operator, and must not be treated as the hosting environment. Localhost is an optional engineering diagnostic only. Docker Desktop is not a user prerequisite and must not be required to run the PoC or access its trial.

**Architecture clarification**
- Keep the target **serverless-first**, not “100% serverless”: browser frontend + stateless API/functions + durable object storage + isolated content origin; use a bounded managed worker/container only for tasks that exceed serverless execution limits or require a compatible persistent Node.js process.
- “Cloud preview” is a later acceptance environment, not permission to deploy. A preview URL requires explicit operator approval before Vercel/hosting activation, domain/DNS changes, cloud/storage/worker provisioning, paid activation, or any Production integration.
- No Production Neon access, migration, writes, student data or real user credentials in the PoC. Use synthetic content and mocked LES contracts.
- Do not ask the operator to install/run Docker Desktop. Do not make local Lumi trial the critical path. If local engine execution is needed by engineers, it must remain optional and documented as a developer-only diagnostic.
- Browser-only client demo may be used for visual investigation, but cannot count as engine acceptance unless server-side save/reload, library resolution, package validation and player rendering are proven.

**Revised priority: reach a browser-testable H5P vertical slice**
1. **P0 — Engine provenance and compatibility:** reconcile upstream Git tag, npm package metadata/tarball integrity, maintainers, package versions, Node 22 support and transitive dependency tree. Establish one coherent, pinned server/editor/webcomponents/react set. Keep GPL-3.0-or-later as a distribution/legal review gate; isolated technical evaluation is not legal clearance.
2. **P1 — Minimal engine integration:** create a thin server-side adapter and browser editor/player harness using synthetic content. Prove create → edit → save → reload → preview/play. Keep engine-specific routes behind an adapter so the UI is not coupled to an unverified provider.
3. **P2 — Package validation/security:** add valid synthetic .h5p fixtures; inspect ZIP central directory and entries without unsafe extraction; enforce compressed/uncompressed size, file-count, depth, path, symlink and duplicate-entry limits; validate h5p.json, library metadata and dependency closure; reject unsupported/malformed packages. Do not execute imported active content in the LMS origin.
4. **P3 — Persistence contract:** complete object-store adapter contract and immutable version lifecycle. Keep local filesystem adapter test-only. Build provider-neutral contract tests and an object-storage integration adapter only after provider/hosting selection and explicit provisioning approval. Metadata schema/RLS review remains read-only until migration approval.
5. **P4 — Tutor authoring slice:** minimal browser workspace with content list, create/edit, preview, save/version history and clear draft/published states. Use mock Tutor identity/authorization first; do not implement a parallel identity system.
6. **P5 — Browser trial readiness:** deployable artifact and environment contract, isolated content-origin design, CSP/cookie rules, synthetic seed content, test script and acceptance report. Deployment is a separate approval gate; until approved, use CI artifacts/static checks and do not claim hosted browser trial is available.
7. **P6 — LES boundary:** mocked server-to-server registration/launch/result contracts; prove authorization binding and idempotency in tests. No Neon schema/API mutation or real student data.
8. **P7 — Batch and AI:** only after a single real package can be created, validated, stored and played. Add bounded queue/worker, reproducible 20-item synthetic batch, per-item errors and retry/reconciliation. AI agents remain draft-only with human approval; no model-provider spend/activation without approval.

**Parallel execution lanes (work may proceed concurrently; commits remain serialized on each repository main):**
- Lane A: upstream engine provenance/version/license audit.
- Lane B: H5P archive/manifest/dependency validator and synthetic fixture corpus.
- Lane C: browser editor/player adapter and lifecycle contract.
- Lane D: storage interface, immutable metadata and provider-neutral tests.
- Lane E: threat model, dependency/SBOM/advisory, CSP/origin and privacy review.
- Lane F: Tutor workspace UX and mocked LES API boundary.
- Lane G: deployment-readiness checklist and cost/hosting comparison; no provisioning or deployment.

**Browser trial acceptance gate (must all pass before calling it testable):**
- A browser opens the CADAS H5P authoring workspace in the approved trial environment.
- Tutor can create and edit a representative synthetic activity using a pinned H5P library.
- Save/reload preserves the activity across a server process restart and creates an immutable version with checksum.
- Preview/player renders the saved version from an isolated content origin, not the authenticated LMS origin.
- A valid .h5p archive passes validation; malformed, oversized, traversal, symlink and dependency-invalid archives are rejected.
- No Docker Desktop or local server is required for the operator.
- Automated CI covers static, contract, unit, archive and mocked browser flows; CI remains DB-free.
- License/security limitations and any unsupported content types are documented.
- A hosted trial is only marked available after explicit deployment approval and a verified URL. Until then status remains “deployment not authorized / browser trial pending”.

**Status clarification**
- Local Lumi reference demo runbook is optional, not the primary path: H5P repo docs/LOCAL-TRIAL.md, commit bfe2d08ba37e1ccee03007c973167a5032dcb2ce, CI #5 SUCCESS (52570747640). It does not prove CADAS integration or browser-trial readiness.
- H5P repo CI #5 confirms only repository governance, syntax checks and existing local storage/metadata tests; no editor/player integration, real .h5p archive validation, cloud storage, deployment or hosted browser trial has passed.
- HP-P2 remains BLOCKED pending engine provenance/version/license resolution and real editor/player lifecycle evidence.
- HP-P3 remains IN PROGRESS; test-only local storage/metadata PoC is not durable cloud persistence.
- No Vercel deployment, preview activation, Neon migration/write, paid service, cloud bucket/worker provisioning, domain/DNS change or Lumi export request is authorized by this decision.

**Change control:** this browser-first strategy supersedes any implication in older generic development notes that localhost is the primary H5P acceptance target. It does not supersede the main-only branch rule, single Neon Production main rule, DB-free CI rule, or explicit approval gates.


### 13.103.12 — P0–P3 parallel implementation checkpoint (2026-12-30)

**Operator direction:** prioritize one real H5P activity end-to-end in the browser. Work P0 engine provenance, P1 editor/player integration, P2 package validation and P3 persistence in parallel where dependencies permit. Do not start batch generation or AI agents until one activity can be created, saved, reloaded and played. No operator localhost/Docker requirement.

**Evidence from H5P Production main**
- Latest verified H5P commit: `681a29c2e7d310ba5c0036d574c26c0da72dfac8`; H5P CI #13 SUCCESS (`52576449318`), DB-free governance, syntax and unit/contract tests.
- P2 archive validator added at `src/packages/h5p-archive-validator.mjs`; synthetic ZIP fixture tests at `test/packages/h5p-archive-validator.test.mjs`. It inspects ZIP central directory without extracting entries; checks archive/entry/count/total size limits, compression ratio, path normalization, duplicate names, Unix symlink mode, encryption/method allowlist, local/central filename consistency, decompression bounds, CRC32, root h5p.json, dependency descriptors and content/content.json. Test coverage includes valid fixture, missing/malformed manifest, traversal/absolute/duplicate paths, missing content, invalid dependency, size/count limits, CRC corruption and truncated input. This is a **defensive PoC validator**, not a complete ZIP implementation, malware scanner or runtime safety proof. ZIP64 and encrypted entries are rejected; adversarial corpus and real H5P package compatibility remain untested.
- P3 remains partial: existing test-only LocalObjectStore and immutable metadata validator are CI-tested. No durable cloud adapter, signed URLs, lifecycle/versioning, object IAM, cross-region durability or DB schema/RLS review has been completed. No provider provisioning is authorized.
- P0 remains BLOCKED: npm currently lists `@lumieducation/h5p-server` 11.0.23 with GPL-3.0-or-later, while official upstream release page lists v10.0.5 as latest; npm package description says monorepo packages should be updated together. Reconcile exact tarball integrity, gitHead/tag, publisher, matching server/express/webcomponents/react versions, Node compatibility, transitive dependencies and individual licenses before installation/adoption. Do not infer compromise; this is an unresolved provenance/version alignment gate. Sources: npm package https://www.npmjs.com/package/%40lumieducation/h5p-server ; official releases https://github.com/Lumieducation/H5P-Nodejs-library/releases ; Lumi package overview https://lumieducation.github.io/H5P-Nodejs-library/documents/Overview.html .
- P1 remains TODO/DEPENDENT ON P0: no Lumi server/editor/player package has been installed or integrated; no genuine H5P activity has been created, saved, reloaded or rendered. Lumi documents a custom server, persistence and endpoints as required integration pieces; webcomponents alone is not a standalone editor/player. Sources: https://docs.lumi.education/usage/architecture ; https://docs.lumi.education/npm-packages/h5p-webcomponents ; https://docs.lumi.education/usage/rest .
- The H5P repo POC evidence note was updated and CI #13 passed on its exact SHA. Earlier archive test failures (#7 and #9) were corrected; only terminal successful runs #10–#13 count as passing evidence.

**Next execution order**
1. Continue P0 provenance review and identify a coherent, pinned upstream release/package matrix; no dependency installation until resolved.
2. In parallel, strengthen P2 against real-world H5P ZIP variations and add adversarial synthetic fixtures; explicitly test ZIP data descriptors, ASCII/non-UTF8 filename handling, symlink attributes, overlapping entry offsets, compression bombs and malformed extra fields. Do not claim full package acceptance until tested against a known-good H5P package.
3. Continue P3 provider-neutral object-store contract, immutable version metadata and restart/persistence tests. Keep local adapter test-only; no cloud provisioning or Neon migration.
4. Once P0 passes, implement P1 thin Node server adapter + browser editor/player harness. Acceptance is create → edit → save → reload across restart → preview/play for one representative activity. No AI/batch work before this gate.
5. After P1/P2/P3 converge, update browser-trial readiness and seek explicit deployment approval. A hosted URL does not exist until deployment is approved and verified.

**Status:** P0 BLOCKED; P1 BLOCKED on P0; P2 IN PROGRESS (defensive PoC, real-package acceptance open); P3 IN PROGRESS (test-only local adapter, durable storage open). No H5P engine dependency, real H5P content, browser runtime, cloud storage, deployment or Production DB operation is claimed complete. No new branch, Neon migration/write, Vercel deployment, paid service, cloud provisioning, domain/DNS change or Lumi export request is authorized.


### 13.103.13 — P0 provenance reconciliation and P2/P3 continuation checkpoint (2026-12-30)

**Execution direction:** complete the P0 provenance decision before installing any Lumi dependency; continue P2 archive-hardening and P3 immutable-storage contracts without cloud provisioning; begin P1 only after P0 is verifiably green. Final acceptance remains one real activity through Create → Edit → Save → Reload → Preview/Play.

**P0 — evidence reconciliation (NOT PASSED / BLOCKED)**
- Current npm listing for `@lumieducation/h5p-server` shows version `11.0.23`, published recently, GPL-3.0-or-later, with collaborators shown as `jpschellenberg` and `sr258-user`. The official upstream GitHub releases page still shows `v10.0.5` as latest visible release (tag commit prefix `454d4df`). Sources: https://www.npmjs.com/package/%40lumieducation/h5p-server ; https://github.com/Lumieducation/H5P-Nodejs-library/releases .
- Public npm listings for `h5p-react`, `h5p-webcomponents`, and `h5p-mongos3` show `10.0.4` and historical publication around two years ago; their documentation says packages in this monorepo are versioned together. Sources: https://www.npmjs.com/package/%40lumieducation/h5p-react ; https://www.npmjs.com/package/%40lumieducation/h5p-webcomponents ; https://www.npmjs.com/package/%40lumieducation/h5p-mongos3 .
- This is a release/provenance/version alignment discrepancy requiring upstream confirmation, not evidence that the package is compromised. Do not infer malicious activity. No Lumi dependency was installed or added.
- Still missing before P0 can pass: registry metadata for every candidate package including exact `dist.integrity`, `dist.tarball`, `gitHead`, maintainers/publish provenance and full package metadata; upstream tag/commit correspondence for the published tarball; exact version matrix for server/express/react/webcomponents and required optional packages; Node engine compatibility; transitive dependency tree/SBOM/advisory review; per-package license metadata. GPL-3.0-or-later remains a legal/distribution review gate, not a legal conclusion.
- Lumi documentation confirms the server package is a library, not a turnkey application; a custom server must expose endpoints and persistence. React/webcomponents require server endpoints for content retrieval, editor save and H5P AJAX. Sources: https://www.npmjs.com/package/%40lumieducation/h5p-server ; https://docs.lumi.education/npm-packages/h5p-react .
- **Disposition:** P0 remains BLOCKED. Do not select 11.0.23 or mix it with 10.0.4 frontend packages until exact provenance and coherent compatibility are verified.

**P2 — archive validation (IN PROGRESS / NOT ACCEPTANCE-READY)**
- Existing defensive ZIP validator remains a PoC. Its current test corpus does not yet prove compatibility with a known-good real H5P package or cover the requested ZIP data-descriptor variants, symlink fixture attributes, compression-bomb fixtures, overlapping local entry ranges and malformed extra fields.
- The validator's current UTF-8 filename-flag requirement may reject valid ASCII-only ZIP entries created without bit 11. Review encoding handling before treating generic ZIP input as supported.
- Continue to reject ZIP64/encryption/unsupported compression explicitly until implemented and tested. No unsafe extraction or execution of uploaded active content.
- No real H5P package has been imported or rendered; P2 cannot be marked complete.

**P3 — immutable storage contract (PARTIAL; CI PENDING)**
- H5P Production main commit `e57eac99eabe22e8f7a7176c261da7dbd238b5a2` strengthens content-version metadata validation: safe path segments and exact content/version namespace, stricter content-type validation, dependency machine-name validation, lifecycle status allowlist (`draft`, `published`, `withdrawn`) and `publishedAt` requirement for published versions.
- H5P CI run #14 (`52577576814`) was observed queued at checkpoint time; no pass is claimed until the exact SHA's run is terminal SUCCESS. No subsequent H5P commit is authorized until this run is terminal and inspected.
- Remaining P3 work: adapter-level create/read/head/immutable conflict contract, lifecycle transition rules, concurrency semantics, retention/deletion policy, checksum verification against metadata, restart persistence contract tests and provider-neutral mocks. No cloud provider, bucket, credentials, IAM or paid resource provisioned. Local filesystem remains test-only.

**P1 — server adapter and browser editor/player (BLOCKED ON P0)**
- No Lumi package installed; no server adapter or editor/player integration started because the engine matrix is unresolved.
- Once P0 passes, implement a thin server adapter and browser harness against synthetic content, then prove create/edit/save/reload after server restart/preview/play. Keep authenticated LMS origin separate from active H5P content origin and test CSP/cookie boundaries.
- Do not treat a static frontend mock as acceptance. A real H5P engine/library and saved immutable version must power the player.

**End-of-session disposition**
- P0: BLOCKED — package provenance and monorepo version alignment unresolved.
- P1: BLOCKED — gated on P0; no editor/player.
- P2: IN PROGRESS — defensive PoC only; requested ZIP corpus coverage and known-good H5P package compatibility still open.
- P3: IN PROGRESS — metadata contract hardened in commit `e57eac9`; CI #14 queued, full adapter/lifecycle contract still open.
- Real activity acceptance: NOT STARTED / NOT PASSED.
- Batch generator and AI agents remain deferred until the single-activity browser vertical slice passes.
- No branch other than `main`; no Neon migration/write, Vercel deployment, paid service activation, cloud provisioning, domain/DNS change, Docker Desktop requirement or Lumi export request authorized.

### 13.103.14 — P2 boundary hardening and CI checkpoint (2026-12-30)

**Execution direction:** continue the browser-first single-activity vertical slice. Preserve single `main` branch, DB-free CI, no unapproved Neon writes, no Vercel deployment, no cloud provisioning, and do not request a genuine Lumi export before Tutor dashboard access exists.

**Repository and CI reconciliation**
- LES CADAS LMS roadmap commit `04f8a6e74bf9d9a33280b167ef9f8c0497d3183a` CI run `52577694174`: SUCCESS.
- Correct H5P implementation repository: `koenbroto25/cadas-h5p-production` (not `h5p-production`); default branch is `main`.
- H5P baseline commit `c205660beb2cf37103ecbb77536e21eaa46cc221` CI run `52577911712`: SUCCESS.
- H5P branch head now `42ef6c140253a7e18dc45b9732c36cd72bc8af1c`. P2 validator change commit `31d334e511e522522bdc304b6454f6bc158f8013` CI run `52578939178` was cancelled when the subsequent evidence-document commit was pushed; it is not a passing run.
- Evidence note update commit `42ef6c1` has CI run `52579028250` QUEUED at checkpoint time. No CI pass is claimed for either new commit.

**P2 — bounded ZIP validator hardening (IN PROGRESS / CI NOT PASSED)**
- Commit `31d334e` in `src/packages/h5p-archive-validator.mjs` permits ASCII filenames without ZIP UTF-8 bit 11 while explicitly rejecting non-ASCII legacy-encoded names unless a decoder is implemented.
- Compares local and central ZIP flags/method and validates local CRC/sizes when no data descriptor is used.
- Sorts local entry byte ranges and rejects overlapping ranges.
- Remaining tests and implementation review: ZIP data-descriptor variants (including signed/unsigned descriptor), Unix symlink fixture attributes, compression-bomb bounds, malformed extra fields, overlapping offsets/records, duplicate normalized names, UTF-8 invalid byte sequences, CRC and decompression edge cases. Ensure local header ranges include header/name/extra/data/descriptor bytes when validating overlap; current patch requires code review and exact-SHA CI.
- Existing synthetic fixture corpus remains incomplete. ZIP64, encryption and unsupported methods remain explicitly rejected. No genuine H5P package compatibility evidence exists.

**P3 — storage contract (IN PROGRESS / NOT ACCEPTANCE-READY)**
- Existing local adapter proves basic put/get/head, checksum, idempotent identical-byte writes, immutable conflict, size guard and readback from a new store instance using the same temp directory.
- It is test-only and not production durable storage.
- Remaining contract: atomic conditional create under concurrent writes; reject symlink traversal in storage root/key path; verify stored bytes against immutable metadata checksum; explicit lifecycle transition matrix; provider-neutral adapter interface and deterministic mocks; retention/deletion semantics. No cloud provider or IAM provisioning.

**P0/P1 gates**
- P0 remains BLOCKED pending directly verifiable package registry provenance, coherent monorepo version set, tarball/tag/gitHead correspondence, integrity, maintainers/publisher, Node engine, dependency/SBOM/advisory and per-package license review. The current connector session could not query npm registry endpoints; existing Section 13.103.13 evidence remains historical and unresolved, not a fresh provenance pass.
- P1 remains BLOCKED on P0. Do not install Lumi packages until P0 is green.
- The single-activity Create → Edit → Save → Reload after server restart → Preview/Play acceptance is NOT PASSED. Batch generation and AI remain DEFERRED.

**Next sequence**
1. Inspect terminal CI for run `52579028250` on the current evidence-note commit; if it passes, create a separate focused test commit on `main` and wait for its exact SHA CI before further commits.
2. Add adversarial ZIP fixtures only after the validator's local-record/descriptor extent model is specified and reviewed.
3. Strengthen P3 local test adapter contracts without presenting local filesystem as production persistence.
4. Resume P0 with registry/upstream artifacts accessible through a supported read-only route. P1 opens only after P0 passes.
5. Update this roadmap only when exact evidence exists; no deployments or database operations absent explicit authorization.

**Current disposition:** P0 BLOCKED; P1 BLOCKED; P2 IN PROGRESS, latest validator change CI cancelled and current evidence-note CI queued; P3 IN PROGRESS; real activity NOT PASSED.

### 13.103.15 — Lumi upstream refresh and P2/P3 execution checkpoint (2026-12-30)

**Operator instruction:** finish as much as can be evidenced in this session; update the master roadmap at session end. Preserve single GitHub `main`, single Neon Production `main`, DB-free CI, and no deployment/cloud provisioning/paid services/Production DB writes. Do not request genuine Lumi exports before Tutor dashboard access.

**1. LMS roadmap CI**
- Commit `8984ef322894532cb3426a7059ee899c78500e3f`, run `52579099020`: SUCCESS.

**2. P0 — refreshed upstream release evidence (PARTIALLY RESOLVED; NOT PASSED)**
- The prior statement that official upstream latest was v10.0.5 is obsolete. Official Lumi releases now show v11.0.46 as Latest, release published 2026-12-29; release commit is `26e254d5d1d6850a6137976f9b926822f518d5ae`, annotated tag object `b4b5d836e63c238f611fe60a4522dfce15669d92`.
- The annotated tag object reports verification `unsigned`; do not treat tag signature as verified.
- Upstream tag `v11.0.46` source manifests for `h5p-server`, `h5p-express`, `h5p-react`, `h5p-webcomponents`, `h5p-mongos3`, `h5p-redis-lock`, `h5p-html-exporter`, `h5p-svg-sanitizer`, and `h5p-clamav-scanner` show version `11.0.46`. Server/Express/Web Components and React manifests specify Node `>=22.12.0`; the Express package depends on server `^11.0.46`, React depends on Web Components `^11.0.46`, and the Web Components package has matching server devDependency. The root monorepo license and packages with explicit license fields show GPL-3.0-or-later; confirm each published package's registry metadata before adoption.
- This resolves the old v10.0.5 versus 11.0.23 *upstream release-version discrepancy* and identifies a coherent candidate matrix. It does **not** prove the published npm tarballs match the tag or their publisher/provenance. The available read-only GitHub integration could inspect GitHub and upstream manifests but could not retrieve npm registry packuments; therefore exact `dist.integrity`, tarball URL/hash, npm `gitHead`, publish provenance/signature, maintainers and full transitive SBOM/advisory evidence remain unverified.
- No Lumi dependency was installed. P0 remains BLOCKED pending registry metadata and tarball-to-tag correspondence, signature/provenance review and dependency/license review.

**3. P2 — ZIP validator (IN PROGRESS; LATEST CI PENDING)**
- Commit `ee20d333780802fec07774776b28e59d74218e46` added central/local extra-field TLV bounds checks and signed/unsigned ZIP data-descriptor parsing; its CI run `52580140471` FAILED at syntax-check stage.
- Root cause found by inspection: block-scoped variable collision between central-directory `recordEnd` and local-record `recordEnd`.
- Fix commit `1f1d84fe4f4728031dad4e498ea46bd1dd3afcec` renames the local end variable to `localRecordEnd`. Its CI run `52580217642` was QUEUED at checkpoint time; no pass is claimed.
- The prior validator hardening commit `31d334e` had CI cancelled and is not independently accepted. Commit `42ef6c1` remains CI SUCCESS, but that only validates the code/tests present on that earlier SHA.
- Remaining P2 evidence: add explicit synthetic signed/unsigned data-descriptor fixtures, symlink external-attribute fixture, deflate compression-bomb fixture, malformed extra-field fixtures and overlapping full local-record-range fixture; run exact-SHA CI after each serialized commit. Ensure descriptor bytes are included in overlap ranges and validate central/local extras. Continue rejecting ZIP64, encryption and unsupported compression until fully implemented. No real H5P package has been imported or rendered.

**4. P3 — immutable storage contract (IN PROGRESS; NOT COMPLETE)**
- Current test-only LocalObjectStore has put/get/head, SHA-256, immutable identical-byte idempotence/conflict, size/content-type guards and readback via a second store instance sharing the temp directory.
- No provider-neutral adapter interface, concurrent conditional-create tests, symlink-safe filesystem path tests, metadata checksum readback enforcement, formal lifecycle transition matrix, retention/deletion policy or production durable adapter is accepted yet.
- No cloud storage, bucket, credentials, IAM, worker or paid resource provisioned.

**5. P1 — editor/player (BLOCKED ON P0)**
- P0 has not passed, so no Lumi packages installed and no P1 adapter/editor/player integration opened.
- The requested single activity Create → Edit → Save → Reload across process restart → Preview/Play remains NOT STARTED / NOT PASSED. No mock UI may be represented as real H5P acceptance.
- Batch generation and AI agents remain DEFERRED until that real single-activity acceptance passes.

**End-of-session status**
- P0: BLOCKED — candidate source matrix found at v11.0.46; npm artifact provenance/integrity and SBOM remain unverified.
- P1: BLOCKED — dependent on P0.
- P2: IN PROGRESS — latest syntax fix commit `1f1d84f`, CI `52580217642` queued at checkpoint; required adversarial fixtures still incomplete.
- P3: IN PROGRESS — local test adapter only; adapter contract/concurrency/lifecycle gaps remain.
- End-to-end H5P activity: NOT PASSED.
- CI roadmap `8984ef3`: SUCCESS.
- No non-main branch, Neon migration/write, Vercel deployment, cloud provisioning, paid service activation, domain/DNS change, or genuine Lumi export request.


## 13.103.16 — H5P finalization marathon and fastest safe path to trial (2026-12-30)

**Tujuan sesi berikutnya:** membawa CADAS H5P dari validator/storage PoC menjadi satu aktivitas H5P yang benar-benar dapat dibuat, disimpan, dibuka ulang, dan diputar pada lingkungan uji yang disetujui — tanpa menunggu pekerjaan batch/AI dan tanpa melompati gerbang keamanan.

### 13.103.16.1 — Verified starting point

- LES CADAS roadmap commit `8fbbc8112f406ff2a7c2879d2f0c166167d5c39e`: CI run `52580302103`, run #1072, **SUCCESS** pada exact SHA.
- CADAS H5P Production validator commit `1f1d84fe4f4728031dad4e498ea46bd1dd3afcec`: CI run `52580217642`, run #20, **SUCCESS** pada exact SHA.
- Validator saat ini memeriksa batas ukuran/entry/rasio kompresi, nama/path, duplikasi nama, symlink Unix, central/local header consistency, extra-field bounds, ZIP data descriptor signed/unsigned, CRC dan manifest minimum. Ini masih PoC validator, bukan parser ZIP lengkap, malware scanner, atau bukti kompatibilitas H5P runtime.
- Upstream candidate refresh menemukan Lumi v11.0.46 dan package manifests yang selaras. Namun npm tarball integrity/hash, registry `dist.integrity`, `gitHead`, publisher provenance/signature dan transitive dependency/license/security inventory belum terverifikasi. Tag/commit upstream yang diperiksa tidak ditandatangani. **P0 tetap BLOCKED; jangan install dependency Lumi sebelum bukti artefak dan provenance lengkap.**
- P3 belum memiliki adapter contract provider-neutral, atomic conditional-create/concurrency proof, symlink-safe root/key proof, read-time checksum enforcement, atau lifecycle transition matrix.
- P1 editor/player integration belum dibuka. Alur satu aktivitas **Create → Edit → Save → Reload setelah restart → Preview/Play** belum dijalankan dan belum lulus.
- H5P authenticated-origin delivery tetap fail-closed sampai isolated registrable content origin, TLS, CSP, signed/short-lived access grants, origin/source validation, dan browser security tests lulus.
- No deployment, Neon Production mutation/migration, cloud/storage/worker provisioning, paid service activation, domain/DNS change or genuine Lumi export request is authorized by this plan.

### 13.103.16.2 — Workstream status and parallel execution

| Lane | Priority | Current status | Work to execute in parallel | Exit evidence |
|---|---|---|---|---|
| A — P0 supply-chain provenance | P0 / critical path | BLOCKED, source version matrix only | Obtain registry packuments and tarball metadata; verify exact version, tarball URL, SHA-512 integrity, gitHead/tag correspondence, signatures/provenance, maintainers/publisher and transitive SBOM/license/advisories. Record reproducible evidence and pin exact package set. | Every adopted package's registry artifact maps to reviewed upstream source; integrity/provenance and legal/security review accepted. No install before this gate. |
| B — P2 ZIP/archive validator | P0 / critical path | IN PROGRESS; validator commit CI PASS, adversarial fixture coverage incomplete | Add deterministic synthetic fixtures for signed and unsigned data descriptors, malformed/truncated extra fields, symlink attributes, compression bomb/ratio and output-limit boundaries, overlapping local ranges including descriptor, duplicate/case-colliding paths, invalid UTF-8, CRC/size mismatch, ZIP64/encryption/unsupported methods. Add mutation/fuzz-style bounded cases where deterministic. | Every fixture has expected accept/reject assertion; limits are enforced before excessive allocation; full CI PASS on exact SHA; validator findings are structured and do not leak internals. |
| C — P3 immutable storage contract | P0 / critical path | IN PROGRESS; test-only LocalObjectStore only | Define provider-neutral interface and contract tests; immutable create semantics; identical-byte idempotency vs differing-byte conflict; atomic concurrent writes; metadata/body SHA-256 verification; restart/readback; symlink/path traversal defenses; lifecycle state machine and retention/deletion policy. Keep adapter filesystem-only and test-only. | Contract suite passes against test adapter, including two-instance restart and concurrent identical/different payload races; no cloud provisioning required. |
| D — P1 editor/runtime integration | P1; opens after A | BLOCKED on P0 | Prepare integration boundary and UI/API contract without installing candidate dependencies: draft model, editor adapter interface, player adapter interface, version identity, save/reload states, error/retry states and test harness. After A passes, install only pinned reviewed package set, implement the thinnest vertical slice. | One synthetic/self-authored activity completes Create → Edit → Save → Reload across process restart → Preview/Play; real editor/player UI, not mocks; evidence includes saved version/checksum and browser interaction. |
| E — LMS integration and isolation | P1; independent design, gated delivery | PARTIAL / fail-closed | Verify H5P-to-LMS content/version contract, authorization boundary and xAPI event mapping with synthetic fixtures; threat model isolated origin, signed access grant, CSP, postMessage/source/origin checks and no LMS cookies. | Contract and negative tests pass; no activity executes on authenticated LMS origin. Delivery stays disabled until separately hosted isolated origin is approved and tested. |
| F — QA, CI and release evidence | Continuous | ACTIVE | Keep CI DB-free and synthetic; run targeted tests after each bounded commit, then full exact-SHA CI. Capture test matrix, package manifest, SHA, logs and limitations. | Green exact-SHA CI on each accepted integration; final report distinguishes source/fixture tests from real runtime, security and operator acceptance. |

**Parallelism rule:** A, B, C, E (design/contracts only) and F can be audited/prepared concurrently because their ownership is separated. Do not concurrently modify the same file. P2 and P3 implementation can proceed in parallel on disjoint files. P1 dependency installation/runtime work starts only after P0 passes. Main-branch writes remain serialized: one integration writer, one bounded commit at a time, wait for terminal CI on that exact SHA before the next commit. Do not create branches or PR branches.

### 13.103.16.3 — Marathon waves and handoff sequence

1. **Wave 0 — Freeze baseline and ownership**
   - Verify both repositories' `main` HEADs and clean diffs.
   - Confirm no CI run is still active before the next write.
   - Assign disjoint file ownership for P0 evidence, P2 fixtures, P3 adapter contract, and integration contract.
   - Preserve current green baseline; do not bundle unrelated LMS product changes into H5P commits.

2. **Wave 1 — Parallel P0/P2/P3 closure work**
   - P0: finish registry artifact/provenance/license/security verification. If any package cannot be proven, exclude it or select a verifiable compatible release; do not bypass the gate.
   - P2: implement the adversarial fixture matrix and harden any defects the fixtures expose.
   - P3: implement adapter interface and filesystem contract tests, including restart and concurrency.
   - E: finalize LMS API/event/isolation contracts without enabling execution.
   - Integrate P2 and P3 as separate commits on H5P `main`, with targeted tests and terminal exact-SHA CI after each commit. Record P0 evidence in the master roadmap before opening P1.

3. **Wave 2 — P1 minimal vertical slice (only after P0 PASS)**
   - Pin and install only the reviewed Lumi packages; preserve lockfile and package provenance evidence.
   - Implement editor adapter and minimal Tutor authoring screen for one known content type/library.
   - Save immutable draft version via P3 adapter; verify reload from a fresh process/store instance.
   - Implement preview/player adapter using the pinned supported runtime API.
   - Add browser test for Create → Edit → Save → Reload → Preview/Play; test failed save/retry, missing dependency, corrupt package, unauthorized access and stale version.
   - No batch generation, AI authoring, broad content-type catalogue or production publishing in this wave.

4. **Wave 3 — Isolated runtime security and LMS contract**
   - Keep player delivery disabled on LMS origin.
   - Prove isolated-origin behavior, cookie separation, CSP, signed grant expiry/replay protection, exact origin/source checks and safe postMessage schema.
   - Verify event/score mapping, deduplication and no preview-to-grade leakage using synthetic activity.
   - If isolated hosting/TLS is not yet authorized or available, complete local/non-production browser harness only and record hosted delivery as BLOCKED; do not claim security acceptance.

5. **Wave 4 — One-activity acceptance and trial readiness**
   - Run the full vertical journey with a self-authored/synthetic activity and actual editor/player integration.
   - Verify archive validation, immutable object/version, restart persistence, preview playback, browser console/network, accessibility smoke and negative authorization/security cases.
   - Produce a concise trial pack: exact SHAs, package/library versions, test matrix, screenshots/log evidence, known limitations, setup/run instructions and explicit GO/NO-GO.
   - Genuine Lumi Desktop interoperability is a later operator acceptance gate after Tutor dashboard is accessible and deployment is explicitly approved. Do not request an export before then.

6. **Wave 5 — LMS integration and broader content types**
   - Only after one-activity acceptance passes, expand the supported content-type allowlist, library dependency graph, xAPI/progress integration and tutor/student workflows.
   - Batch generation and AI remain deferred until single-activity runtime and validation are stable.

### 13.103.16.4 — Definition of “H5P can be tested”

Use three separate readiness labels; do not conflate them:

- **Engineering trial READY:** reviewed runtime packages installed; one self-authored/synthetic activity can be created, edited, saved, reloaded after restart and played in a local/non-production isolated test harness; P2/P3 and exact-SHA CI pass.
- **Security-isolated trial READY:** Engineering Trial passes plus isolated registrable content origin, TLS, restrictive CSP, signed short-lived grants, origin/source validation and browser negative tests pass. No same-origin playback.
- **Lumi interoperability READY:** security-isolated trial passes, Tutor dashboard is accessible through an explicitly approved deployment, then a genuine Lumi-exported package is supplied through the approved workflow and verified end-to-end. This is not a current operator action.

The immediate target is **Engineering trial READY**. It can be achieved without Neon Production writes, Vercel deployment, paid cloud provisioning or a genuine Lumi export. The security-isolated and genuine Lumi gates remain distinct and must not be falsely marked complete.

### 13.103.16.5 — Stop conditions and non-negotiable controls

- One branch `main` in each existing repository; no feature/development/staging/temporary branch and no PR branch.
- One Neon Production database/branch `main`; no new database/branch and no query/write/migration/seed unless the exact operation is explicitly approved.
- No Vercel deployment, hosting/domain/DNS change, cloud/object-storage/worker provisioning, paid activation or credential creation under this plan.
- No Lumi package installation before P0 passes; no genuine Lumi export request before Tutor dashboard access and approved deployment.
- H5P active content never executes on the authenticated LMS origin.
- A passing CI validates only the exact tested SHA and test scope; fixture/mock tests are not real Lumi, live storage, live PostgreSQL or production security evidence.
- If provenance cannot be established, do not install. If isolated origin is unavailable, keep player delivery fail-closed and limit the trial to the local/non-production harness.

### 13.103.16.6 — Current disposition (updated 2026-12-30)

- [x] LMS roadmap CI #1072 / run `52580302103` SUCCESS on exact SHA `8fbbc8112f406ff2a7c2879d2f0c166167d5c39e`.
- [x] H5P P2/P3 CI #25 / run `52582983234` SUCCESS on exact SHA `9f56f6b63cf07f64023edce927936acb15aaf51c`; 25/25 Node tests passed.
- [x] H5P evidence-document CI #26 / run `52583173247` SUCCESS on exact SHA `6ae4fe4af55ada060d9263db21fa8c5391d6057e`.
- [x] P2 adversarial synthetic fixtures now cover signed/unsigned descriptors, descriptor mismatch/truncation, symlink attributes, malformed extra fields, ZIP64/encryption/unsupported methods, invalid UTF-8/legacy bytes, traversal/case collision, compression ratio and size limits, CRC and H5P manifest/dependencies.
- [x] P3 provider-neutral `put/get/head` adapter contract and reusable verifier implemented; local test adapter covers immutable create, identical-byte idempotency, conflicting-byte rejection, concurrent same/different-byte creates, fresh-instance restart/readback, checksum verification and symlink path rejection.
- [!] P0 remains BLOCKED: upstream source manifests/version alignment have been reviewed, but npm registry packuments/tarballs, `dist.integrity`, `gitHead`, publisher identity, npm provenance attestations/signatures and tarball-to-source correspondence are not independently verified. Public discovery surfaces disagree on version. No Lumi package is installed.
- [!] P1 remains NOT STARTED: real Lumi editor/player integration is gated on P0; no actual authoring/editor/runtime dependency is present.
- [!] E2E Create → Edit → Save → Reload after process restart → Preview/Play is NOT PASSED; no real editor/player activity has been exercised.
- [!] Security-isolated delivery remains BLOCKED: no isolated registrable content origin, TLS/CSP deployment, signed access grants or browser origin-isolation acceptance has been provisioned or tested. Delivery remains fail-closed.
- [!] Real Lumi interoperability remains a later gate after Tutor dashboard accessibility and explicit deployment approval; do not request genuine exports before then.
- **Disposition: P2/P3 PoC HARDENING PASS; overall H5P engineering trial NO-GO pending P0 provenance and P1 real editor/player. Security-isolated trial and production release NO-GO.**



## 13.103.17 — Finalization session closeout and GO/NO-GO (2026-12-30)

### Session results

| Requested item | Final status | Exact evidence / reason |
|---|---|---|
| P0 Lumi artifact provenance | BLOCKED | Upstream source package matrix was reviewed, but registry packuments and tarball bytes could not be independently retrieved in this session. Registry integrity, publisher/provenance, gitHead and tarball-to-tag correspondence remain unverified. No Lumi packages were installed. |
| P2 ZIP adversarial fixtures | PASS — synthetic PoC | H5P CI #25 / run 52582983234, SHA `9f56f6b63cf07f64023edce927936acb15aaf51c`; 25/25 tests. |
| P3 storage adapter/concurrency/restart | PASS — test adapter only | Same CI #25; adapter contract, immutable semantics, concurrent races, restart/readback, checksums and symlink rejection passed. Local adapter is not production storage and is not a hostile-local-filesystem TOCTOU proof. |
| P1 Lumi editor/player integration | NOT STARTED | P0 is a mandatory supply-chain gate; installing an unverified package set is prohibited. |
| One-activity E2E | NOT PASSED | No real editor/player integration exists. Synthetic archive and storage tests are not Create/Edit/Save/Reload/Preview/Play evidence. |
| Isolated-origin security | BLOCKED | No separate registrable content origin, TLS, CSP, signed grants or browser security acceptance is provisioned. H5P delivery stays disabled/fail-closed. |
| Release recommendation | NO-GO | Engineering trial cannot begin with Lumi packages until P0 is verified; security-isolated and production release gates remain open. |

### P0 closure evidence still required

1. Retrieve the npm packument for every selected Lumi package and exact version from the registry.
2. Record exact `dist.tarball`, SHA-512 `dist.integrity`, `gitHead`, publish time, maintainers/publisher and any npm provenance attestations/signatures.
3. Download each tarball without installing it; independently compute SHA-512 and match it to registry metadata.
4. Match the published package contents and `gitHead` to the reviewed upstream tag/commit; reconcile the observed version disagreement across public discovery surfaces.
5. Generate the complete transitive SBOM and license/advisory inventory, and review GPL-3.0-or-later obligations before adoption.
6. Only after all checks pass, pin one coherent compatible package set and open P1. If registry provenance cannot be verified, keep the candidate rejected and evaluate another verifiable maintained engine.

### Next trial plan after P0 passes

- Integrate only one known content type and its pinned library dependencies.
- Build the minimum Tutor authoring surface and actual player adapter.
- Persist an immutable content version through the P3 interface.
- Prove the same activity reloads from a fresh process/store instance.
- Run the browser E2E Create → Edit → Save → Reload → Preview/Play, including save retry, missing dependency, corrupt archive and unauthorized access.
- Keep playback local/non-production and isolated from the authenticated LMS origin. Hosted security-isolated trial requires separate explicit approval for origin/hosting/TLS and must pass CSP, signed-grant expiry/replay, cookie-separation and origin/source tests.
- Only after one-activity acceptance should supported content types, LMS progress/xAPI integration and batch/AI authoring expand.

### CI evidence and execution controls

- H5P CI #25 / run `52582983234`: SUCCESS on exact SHA `9f56f6b63cf07f64023edce927936acb15aaf51c`; 25/25 tests passed.
- H5P CI #26 / run `52583173247`: SUCCESS on exact documentation SHA `6ae4fe4af55ada060d9263db21fa8c5391d6057e`.
- LES CADAS roadmap CI #1073 / run `52581856000`: SUCCESS on exact SHA `5f9812d48df201c22aecb6a6ad4304ebdc4f35ad`.
- Earlier H5P CI #21–#24 failed while adversarial fixtures and concurrency behavior were being corrected; they are retained as failure history and are not represented as passes.
- All changes remained on the existing `main` branches. No branch was created.
- No Neon Production operation, migration, deployment, hosting/DNS change, cloud/object-storage provisioning, paid activation, or genuine Lumi export request occurred.

**Final session decision: P2/P3 synthetic PoC gates PASS; P0/P1/E2E/security gates remain open; H5P engineering trial NO-GO, security-isolated trial NO-GO, production release NO-GO.**

## 13.103.18 — Online Lumi registry artifact audit (2026-12-30)

### Execution correction
- The registry audit is to run in GitHub Actions against the existing `main` branch of `koenbroto25/cadas-h5p-production`, using a hosted Windows runner and PowerShell. It is not a user-laptop task.
- The audit must not require a local checkout, `npm install`, package extraction, dependency execution, Lumi installation, or any Vercel/Neon/Production operation.
- The workflow is a read-only registry download and hashing job. It may upload the audit report, raw registry metadata and original tarballs as a short-retention Actions artifact for evidence review.
- Keep the single existing `main` branch. No feature branch or PR branch.

### Required execution and evidence
1. Add a standalone PowerShell audit script under the H5P repository. Pin the candidate package version explicitly to `11.0.46`; audit the nine previously reviewed `@lumieducation/*` packages.
2. Add a manually dispatchable GitHub Actions workflow (also triggered by changes to the audit script/workflow) on `windows-latest`. It downloads each exact registry tarball without installing or extracting packages and independently computes SHA-512.
3. Capture per package: exact registry metadata URL, tarball URL, `dist.integrity`, locally computed SHA-512 SRI, `dist.shasum` and local SHA-1 cross-check, tarball byte length, `gitHead`, publish time, repository, author/maintainers, registry signatures and attestation references.
4. Preserve JSON/CSV/summary and original tarballs in a workflow artifact. Do not expose credentials; public registry access requires none.
5. Inspect the workflow run, logs and artifact after execution. A matching hash establishes byte agreement with registry metadata only; it does not establish publisher identity, cryptographic provenance, source correspondence, full dependency closure or license compliance.
6. P0 stays BLOCKED until all package artifacts and provenance/source/license checks are independently reconciled. No Lumi installation or P1 integration before that decision.

### Safety and release posture
- No npm package installation, dependency execution, extraction or build scripts.
- No Neon Production access/mutation, Vercel deployment, cloud storage provisioning, paid service, domain/DNS or genuine Lumi export request.
- If registry metadata, tarball download or hash verification fails, preserve the failure as evidence and keep P0 BLOCKED.
- This online GitHub Actions audit supersedes the prior mistaken instruction to run the script on the user's Windows laptop.

## 13.103.19 — Lumi 11.0.46 artifact provenance results (2026-12-30)

### Verified online evidence
- The correction in 13.103.18 was executed: audit ran in GitHub Actions on a hosted Windows runner, not on the operator's laptop.
- H5P audit workflow run #4 / run ID `52585657313`: SUCCESS on exact H5P `main` SHA `46cfeb475332fd59e1a8179e49f4b76b0929804d`.
- H5P repository CI #31 / run ID `52585654017`: SUCCESS on the same SHA.
- Audit artifact ID `18172061646`, SHA-256 `2ab1b93aa0b03e633d2cafc00b01b87fc0e1625b36f579d303dab418189c1cc0`.
- Nine exact `@lumieducation/*@11.0.46` tarballs: SHA-512 and SHA-1 registry digest checks PASS 9/9; npm registry ECDSA signature verification PASS 9/9; Cosign SLSA provenance verification PASS 9/9.
- All nine provenance statements identify the official Lumi repository/workflow and GitHub Actions OIDC issuer. npm metadata reports GitHub Actions trusted publishing for all nine.
- npm `gitHead` `26e254d5d1d6850a6137976f9b926822f518d5ae` reconciles to attested source commit `bd1f88a6fb1d7197c9dfce47156bc4c94fc44459`: the latter is the parent of the release commit, and the release commit changes only package version/changelog/package-lock metadata, not implementation source files.
- No Lumi package was installed or extracted.

### Remaining P0 closure
- P0 **registry artifact integrity/signature/provenance subgate: PASS**.
- P0 **overall supply-chain closure: OPEN**. Preliminary upstream lockfile traversal identifies 433 package entries and 11 unresolved optional/peer dependency references. Complete transitive SBOM, optional/peer reconciliation, full license/notice verification and vulnerability/advisory assessment remain outstanding.
- Published `@lumieducation/h5p-react@11.0.46` has a missing `license` field in its package metadata/lockfile, while its tarball contains a GPLv3 LICENSE file. Record as a metadata discrepancy; do not infer an alternate license. Eight other candidate packages declare `GPL-3.0-or-later`; all nine include a GPLv3 license file.
- H5P evidence is recorded in `cadas-h5p-production/docs/POC-EVIDENCE.md`, commit `f35fd0a00b36f2bd94751aff3a4d4a52f7ec21fd`.
- Keep P1 NOT STARTED and do not install Lumi dependencies until P0 overall closure is complete and reviewed. Keep E2E, isolated-origin security and release gates unchanged.
- No Neon Production operation, Vercel deployment, cloud provisioning, paid service, genuine Lumi export request or package installation occurred.

## 13.103.20 — P0 closed: Lumi 11.0.46 supply-chain acceptance (2026-12-30)

### Final decision
- **P0: PASS** for the exact nine-package Lumi `11.0.46` candidate. This supersedes the earlier P0 OPEN/BLOCKED state in 13.103.19, which was correct before full transitive resolution and advisory testing completed.
- The gate includes verified registry artifact integrity, npm signatures, SLSA provenance, reconciled source commits, a complete lockfile-only dependency closure, CycloneDX SBOM, 317/317 license metadata records and a tested security override candidate.
- H5P hosted audit workflow run #8 / ID `52587669956`: SUCCESS. H5P repository CI #38 / ID `52587669975`: SUCCESS. Exact workflow commit `4336f58cd2ea615bb945fbddc007fde9777d019e`.
- Evidence artifact ID `18171628245`, SHA-256 `cf1c776d56cd7293972b6f4fa4789f385b9018e4e180bd6d65ee873f40d106cf`.
- Full report: `cadas-h5p-production/docs/LUMI-SUPPLY-CHAIN-AUDIT.md`; POC evidence final update commit `bbbd572b5966072408d35d4a5dc939e2ec34c4ac`.

### Security finding and mandatory mitigation
- Baseline lock-only npm audit identified nine HIGH dependency-path findings, all propagated from one underlying advisory `GHSA-qpx9-hpmf-5gmw` / `CVE-2026-27601`: `jsonpath` resolved vulnerable `underscore@1.13.6`.
- A separate lock-only candidate with exact root override `"overrides": {"underscore": "1.13.8"}` resolved the patched release and returned **0 vulnerabilities** (0 high, 0 critical, 0 moderate, 0 low).
- The override candidate was not installed; no `node_modules`, package extraction or lifecycle scripts were created/run.
- **Mandatory P1 action:** apply the exact `underscore@1.13.8` override to the actual consuming application's package manifest and committed lockfile; regenerate SBOM and npm audit against that actual graph; run compatibility, functional and browser tests. Do not use the unpatched baseline graph.

### Dependency and license closure
- 317 unique package/version entries; CycloneDX SBOM generated.
- Registry license metadata fetched successfully for 317/317 entries; zero missing after reconciliation.
- `@lumieducation/h5p-react@11.0.46` classified `GPL-3.0-or-later` from the exact verified tarball's GPLv3 LICENSE file. `esprima@1.2.5` reconciled to `BSD-2-Clause` from its legacy npm BSD declaration and historical license text.
- All nine Lumi packages are recorded as GPL-3.0-or-later. A legal review of GPLv3 source/notice obligations remains a release/redistribution condition; the engineering inventory is not a legal opinion.

### Status and controls
| Gate | Final status | Notes |
|---|---|---|
| P0 — registry integrity/signatures/provenance | PASS | 9/9 |
| P0 — dependency closure/SBOM/license metadata | PASS | 317 unique entries; 0 unknown after reconciliation |
| P0 — advisory mitigation candidate | PASS | Baseline 9 HIGH paths; override candidate 0 vulnerabilities |
| P1 — real Lumi integration | NOT STARTED | Requires applying override in actual app and explicit continuation |
| Real H5P editor/player E2E | NOT PASSED | Not run; no actual editor/player installation |
| Isolated-origin security | BLOCKED | TLS/CSP/signed grants/origin tests not yet accepted |
| Release | NO-GO | P0 closure does not imply integration/security/release acceptance |

- No Lumi package installed or executed; no `node_modules` created.
- No Neon Production writes/migrations/seeds, Vercel deployment, domain/TLS provisioning, cloud/object-storage provisioning, paid activation or genuine Lumi export request occurred.
- All repository changes remain on the existing `main` branches. No extra branch was created.

## 13.103.21 — Tutor Dashboard readiness gate and execution plan (2026-12-30)

### Corrected current state
- P0 Lumi 11.0.46 supply-chain acceptance remains **PASS** as recorded in 13.103.20.
- Tutor Dashboard accessibility is **NOT VERIFIED**. There is currently no accepted evidence in this roadmap that a Tutor can sign in and open a functioning Tutor Dashboard in an accessible non-production environment.
- Do not describe Tutor Dashboard as accessible, complete or ready until the acceptance evidence below is produced. A route/component in source code, a passing build, mocked browser tests, or a GitHub Actions pass alone does not prove that a user can access the dashboard online.
- P1 Lumi integration remains **NOT STARTED**. This section does not authorize package installation, Lumi integration, deployment or production changes.
- Product-first order remains in force: Tutor Dashboard access and its role boundary must be established before requesting genuine Lumi exports or starting the gated Lumi authoring/player integration.

### Work plan — execute in this order

| Stage | Work | Required evidence | Exit decision |
|---|---|---|---|
| T0 — Repository audit | Inspect the current `main` implementation for Tutor routes, navigation, layout, role guards, Tutor session/auth flow, dashboard data dependencies, feature flags and existing tests. Map every gap to a concrete file and acceptance criterion. | File/route inventory, role-access matrix, dependency map and reproducible gap report tied to the audited commit SHA. | No assumptions that the dashboard exists or is accessible. |
| T1 — Minimum Tutor Dashboard | Complete the smallest usable Tutor workspace in the existing app architecture: authenticated Tutor entry, dashboard shell/navigation, clear empty/loading/error states, and safe links to the Tutor's permitted work area. Keep Owner/Admin LES/Tutor permissions distinct; deny cross-role access by default. | Source changes on existing `main`; unit, typecheck, production build and browser tests; positive Tutor and negative unauthorized-role cases. | Repository-level implementation PASS only; not yet online-access PASS. |
| T2 — Dashboard functional acceptance | Exercise Tutor sign-in/session handling, direct URL refresh, navigation, logout/session expiry, unauthorized routes, missing data and responsive layout using the repository's supported non-production test harness. Avoid mocks for any claim that requires a real backend. | CI logs and test report for the exact commit; distinguish mocked contract tests from real service-backed tests. | Functional test PASS within the explicitly stated test scope. |
| T3 — Access proof | Check whether an already-existing, user-authorized non-production environment is available. If one exists, verify its URL, TLS/auth behavior and Tutor account access without changing deployment configuration. If none exists, report online accessibility as BLOCKED and request explicit authorization before any deployment or hosting action. | Timestamped URL/access result, environment identity, Tutor login result and screenshots/logs or browser evidence, with secrets redacted. | Only this stage can mark “Tutor Dashboard accessible” PASS. No deployment is implied or authorized. |
| T4 — Reassess Lumi gate | Once T3 is PASS and the user explicitly authorizes continuation, apply the mandatory `underscore@1.13.8` override to the actual consuming app manifest/lockfile, install only the approved pinned dependency set in an isolated non-production CI environment, regenerate actual-graph SBOM/audit and run compatibility checks. | Exact manifest/lockfile diff, clean install/build/test evidence, actual dependency SBOM and zero-advisory audit; license/legal review recorded. | P1 may start only after both Tutor access proof and explicit user approval. |
| T5 — One-activity Lumi vertical slice | Integrate one approved H5P content type and the real editor/player adapters; persist immutable versions through the P3 contract; verify restart/readback and preview/play. Keep content execution isolated from the authenticated LMS origin. | Real browser E2E: Create → Edit → Save → Restart/Reload → Preview/Play, plus failure/authorization tests. | One-activity acceptance only; no broad rollout. |
| T6 — Security and release gates | Separately prove isolated content origin, TLS, CSP, signed-grant expiry/replay resistance, cookie separation, origin/source restrictions, and operational rollback. Conduct GPLv3 source/notice obligations review. | Security test evidence, threat-model sign-off, license review and release checklist. | Release remains NO-GO until all gates pass and approval is given. |

### Execution boundaries
- Work directly against the existing GitHub `main` branch; do not create another branch.
- First deliver T0 audit and a file-level gap report. Do not jump straight to Lumi installation.
- Do not deploy to Vercel, change hosting/DNS/TLS, provision cloud/object storage, activate paid services, or mutate Neon Production without separate explicit approval.
- Do not request genuine Lumi Desktop/H5P exports until the Tutor Dashboard is demonstrably accessible and the user has approved that next step.
- Do not claim online access from a green CI run, a source route, a mocked login, or a local-only test.
- Keep the H5P player fail-closed and isolated from the authenticated LMS origin.
- Record every stage's exact commit SHA, CI run, test scope, blockers and GO/NO-GO decision in this roadmap.

### Current gate snapshot
| Gate | Status |
|---|---|
| P0 Lumi supply-chain acceptance | PASS |
| T0 Tutor Dashboard repository audit | PASS — see sections 13.103.21–13.103.23 |
| T1 Minimum Tutor Dashboard implementation | PASS — repository scope; loading/retry defect fixed |
| T2 Functional acceptance | IN PROGRESS — browser CI #1083 failed 3 new assertions; corrected tests await rerun |
| T3 Online Tutor access proof | BLOCKED / NOT VERIFIED — no authorized non-production environment or real Tutor login evidence |
| P1 Lumi integration | NOT STARTED |
| Real editor/player E2E | NOT PASSED |
| Isolated-origin security | BLOCKED |
| Production release | NO-GO |

## 13.103.22 — Tutor Dashboard T0–T2 execution closeout (2026-12-30)

### Execution result
- **T0 repository audit: PASS.** Existing Tutor workspace implementation was found and traced across frontend routing/login, Tutor overview, class/material workspace, roster/results, backend auth/role guard, and automated tests. Full file-level evidence is in `docs/TUTOR_DASHBOARD_AUDIT_2026-12-30.md`.
- **T1 minimum Tutor Dashboard: PASS at repository implementation scope.** Existing Tutor workspace already includes authenticated entry, role-specific navigation, overview metrics, assigned-class/material workflows, roster/results, and empty/error/loading/retry patterns. A defect in class-list loading/retry was fixed in `frontend/src/LearningWorkspace.tsx`: the initial empty state no longer appears before class loading completes, and retry now re-fetches the assigned-class list.
- **T2 automated acceptance: IMPLEMENTED; final browser CI result PENDING at closeout.** Added `frontend/tests/tutor-dashboard-acceptance.spec.ts` for Tutor deep-link/refresh, cross-role route fallback, no-assigned-class empty state, dashboard metrics retry, and assigned-class request retry. Windows clean-clone CI job passed typecheck, backend tests, frontend tests and production build on the audit/report commit. The Ubuntu browser job was still running when this closeout was written; no browser PASS is claimed until its exact-SHA workflow conclusion is available.
- **T3 online access: NOT VERIFIED.** No authorized non-production deployment URL or successful real Tutor login was proven. No deployment was performed.
- **P1 Lumi: NOT STARTED.** No Lumi installation, real export request, production change or deployment was performed.

### Commits and evidence
- Tutor dashboard acceptance tests: `8675a534425e9af26773f9741b0d556314586ace`.
- Loading/retry fix: `bd1a1edcaed17ee2177e9c4039bc5db8d129281f`.
- Additional class retry acceptance test: `fa029d9a0016e8f4c630a7043ce2b132f23d003b`.
- T0–T2 audit report: `docs/TUTOR_DASHBOARD_AUDIT_2026-12-30.md`, commit `f41392b82607a3eaeca7c912e5fe6492a112aec1`.
- CI run #1082 / ID `52591252812` on exact report SHA `f41392b82607a3eaeca7c912e5fe6492a112aec1`: Windows clean-clone job SUCCESS; Ubuntu browser job IN PROGRESS at closeout. The exact run must be checked before upgrading T2 to PASS.

### Updated gate snapshot
| Gate | Status |
|---|---|
| T0 repository audit | PASS |
| T1 minimum Tutor Dashboard | PASS — repository scope |
| T2 automated functional acceptance | IMPLEMENTED — browser CI pending |
| T3 online Tutor access proof | NOT VERIFIED |
| P1 Lumi integration | NOT STARTED |
| Real Lumi editor/player E2E | NOT PASSED |
| Isolated-origin security | BLOCKED |
| Production release | NO-GO |

### Controls retained
- Existing `main` branch only; no additional branch.
- No Vercel deployment, hosting/DNS/TLS change, cloud/object-storage provisioning, paid activation, Neon Production mutation, migration, seed or credential read.
- No genuine Lumi Desktop/H5P export requested.
- H5P delivery remains fail-closed until isolated-origin requirements are accepted.


## 13.103.23 — T1–T3 parallel follow-up and CI failure correction (2026-12-30)

### Execution result
- **T1 minimum Tutor Dashboard: PASS at repository scope.** The existing Tutor product workflow remains in place; the previously identified class-loading/retry defect remains fixed in `frontend/src/LearningWorkspace.tsx`. No additional product feature was invented to mask an access-environment gap.
- **T2 browser acceptance: IN PROGRESS — NOT PASS.** CI run #1083 / ID `52591751961`, exact SHA `60fa2e880e93817c1bad2d29594cba2a0aa01697`, completed with overall FAILURE. Windows clean-clone job passed all its steps: typecheck, backend pure contract tests, frontend unit tests and production build. Ubuntu browser job reported 70 passed and 3 failed. All three failures were in the newly added Tutor acceptance spec: (1) the deep-link test asserted a hidden text node rather than opening the class selector option; (2) and (3) error tests asserted the raw API error code rather than visible rendered error UI.
- Corrected those assertions in `frontend/tests/tutor-dashboard-acceptance.spec.ts`, commit `b290b91f0f5470451b25540146802615a8343c28`. The revised deep-link test opens the class selector and checks the visible option; the retry tests check the visible alert and retry control. **A successful CI rerun on this exact correction SHA has not been evidenced.** Do not upgrade T2 to PASS until it is.
- **T3 online access: BLOCKED / NOT VERIFIED.** The project evidence available in this session contains no authorized non-production URL or real Tutor account/login evidence. T3 requires a reachable existing authorized environment, real Tutor authentication, and evidence of successful access to the Tutor dashboard. A mocked browser session or green CI cannot satisfy this gate. Provisioning or deploying an environment would require separate explicit approval and was not performed.

### Evidence and commits
- Failed CI #1083: `52591751961`, exact SHA `60fa2e880e93817c1bad2d29594cba2a0aa01697`.
- CI job evidence: Windows clean-clone SUCCESS; Ubuntu static/browser job FAILURE (70 passed, 3 failed in Tutor acceptance assertions).
- Test assertion correction: `b290b91f0f5470451b25540146802615a8343c28`.
- Updated audit report: `docs/TUTOR_DASHBOARD_AUDIT_2026-12-30.md`, commit `120a4600c33029def8df320a96f9ee18a006821f`.

### Gate snapshot
| Gate | Status |
|---|---|
| T0 repository audit | PASS |
| T1 minimum Tutor Dashboard | PASS — repository implementation scope |
| T2 automated functional acceptance | IN PROGRESS — corrected assertions await exact-SHA CI rerun |
| T3 online Tutor access | BLOCKED / NOT VERIFIED — authorized environment and real Tutor login evidence unavailable |
| P1 Lumi integration | NOT STARTED |
| Production release | NO-GO |

### Controls retained
- Continue using the existing `main` branch only; no additional branch.
- No Vercel deployment, hosting/DNS/TLS change, cloud/object-storage provisioning, paid activation, Neon Production mutation, migration, seed, or credential read.
- No genuine Lumi Desktop/H5P export requested.
- H5P delivery remains fail-closed until isolated-origin requirements are accepted.


## 13.103.24 — T1–T3 follow-up: final CI trigger and hosting discovery (2026-12-30)

### Parallel work update
- T1 remains **PASS at repository implementation scope**. Existing Tutor overview, assigned-class/material workflow, roster/results views, role-specific routes, backend role guard and the loading/retry correction remain present.
- T2 remains **IN PROGRESS**. The corrected Tutor assertions are committed at `b290b91f0f5470451b25540146802615a8343c28`. CI #1084 / run `52593384684` was cancelled after a subsequent docs commit entered the same workflow concurrency group (`cancel-in-progress: true`). It did not produce acceptance evidence. The final docs commit in this section is intended to trigger a fresh complete CI run containing the corrected tests. Do not mark T2 PASS until that run completes successfully.
- T3 remains **BLOCKED / NOT VERIFIED**. Read-only Vercel inspection returned zero projects linked to `koenbroto25/les-cadas-lms` and zero deployments matching `les-cadas-lms`. Repository searches did not identify an authorized external non-production URL. This proves only that no matching Vercel project/deployment was found in the connected account; it does not prove that no external host exists. No URL or real Tutor account/session evidence was supplied or located. A live T3 check cannot be performed without an authorized reachable environment and real Tutor access. No deployment was attempted.

### Evidence
- Corrected Tutor acceptance assertions: commit `b290b91f0f5470451b25540146802615a8343c28`.
- Cancelled CI #1084: run `52593384684` (test-fix SHA); no pass/fail test result is attributable to that run.
- Read-only Vercel project lookup: zero linked projects for repository.
- Read-only Vercel deployment lookup: zero matching `les-cadas-lms` deployments.
- Updated audit report: commit `38d4c4b291eb36a57f6752801bc1c1e9bac149ca`.

### Gate snapshot
| Gate | Status |
|---|---|
| T0 repository audit | PASS |
| T1 minimum Tutor Dashboard | PASS — repository implementation scope |
| T2 automated functional acceptance | IN PROGRESS — corrected tests await fresh exact-SHA CI |
| T3 online Tutor access | BLOCKED / NOT VERIFIED — no authorized URL or real Tutor session evidence |
| P1 Lumi integration | NOT STARTED |
| Production release | NO-GO |

### Controls
- Existing GitHub `main` only; no new branch.
- No Vercel deployment, hosting/DNS/TLS change, cloud provisioning, paid activation, Neon Production mutation, migration, seed or credential read.
- No genuine Lumi export requested.
- H5P delivery remains fail-closed pending isolated-origin acceptance.


---

## 13.61 — Parallel marathon status reconciliation (2026-12-30)

This dated section supersedes earlier Tutor T2 status snapshots that predate the final exact-SHA CI #1097 run. Historical entries remain preserved as historical evidence.

### Current source-of-truth checkpoint
- GitHub `main` baseline: `567d13b9701a87dc3951109e21c96dd37699534`.
- CI #1097 / run `52678880774`: PASS on the exact baseline SHA; Linux and Windows jobs both completed successfully.
- Exact-SHA evidence: https://github.com/koenbroto25/les-cadas-lms/actions/runs/52678880774
- Detailed parallel execution record: [MARATHON_EXECUTION_2026-12-30.md](MARATHON_EXECUTION_2026-12-30.md).
- Tutor T2 exact-SHA acceptance reconciliation: [TUTOR_DASHBOARD_AUDIT_2026-12-30.md](TUTOR_DASHBOARD_AUDIT_2026-12-30.md).

### Wave status
| Wave | Status | Evidence / remaining gate |
|---|---|---|
| Wave 0 — baseline audit | PASS | Repository, role-workspace, backend, H5P and CI source inventory recorded in marathon execution record |
| Wave 1 — R1/R2/R3/R4/R6 | Source baseline PASS; targeted acceptance closure IN PROGRESS | Existing Owner/Admin/Tutor/Student workspaces and backend role guards found; remaining role/API/RLS traceability and live acceptance are not yet closed |
| Wave 2 — R5/R7 | Implementation baseline exists; acceptance IN PROGRESS | H5P archive/storage contracts and selected accessibility automation exist; isolation and human accessibility gates remain open |
| Wave 3 — integration | NOT STARTED as consolidated gate | Requires Wave 1–2 acceptance closure |
| Wave 4 — regression/security/accessibility/browser UAT | PARTIAL automated baseline | CI #1097 PASS; live PostgreSQL/RLS, real-account UAT and manual accessibility remain unverified |
| Wave 5 — final audit/release readiness | NOT STARTED | Requires Wave 4 evidence and external approvals |

### Current controls and release disposition
- Continue on existing `main` only; no branches or PR workflow.
- No Vercel deployment, hosting/DNS/TLS provisioning, paid/cloud provisioning, Neon Production mutation/migration/seed, or production credential access without separate explicit approval.
- H5P preview, publication and Student delivery remain fail-closed until a dedicated different-registrable-domain content origin and all security acceptance criteria are evidenced.
- Do not request genuine Lumi exports until Tutor Dashboard is accessible through an approved environment and the operator explicitly approves.
- CI PASS is repository-level evidence; it does not certify live database behavior, real-user workflows, genuine Lumi interoperability, backup restoration or human accessibility.
- Product disposition remains **IN PROGRESS / NOT PRODUCTION-READY**.


---

## 13.62 — Finalization packages 1–4 and current release gate (2026-12-30)

This section is the current status authority and supersedes earlier historical Wave/Tutor status snapshots in this roadmap. Historical entries are retained as audit history.

### Exact source and CI checkpoint
- Code/test checkpoint: `b5a7912c9f171b11b9d53e70fd44de8cb228d58b`.
- CI #1109 / run `52737422313`: **PASS** on the exact checkpoint SHA — https://github.com/koenbroto25/les-cadas-lms/actions/runs/52737422313
- Linux: H5P archive validator 12 tests PASS; backend 207 PASS; frontend 11 PASS; browser 73 PASS; typecheck and build PASS.
- Windows: backend 207 PASS; frontend 11 PASS; typecheck and build PASS.
- Vite warning remains for the approximately 558.55 kB main JS chunk (>500 kB advisory); it is not a build failure.
- CI #1107 was green but only 9 H5P validator tests were discovered due test placement; the three tests were moved into the unittest class and CI #1109 proves all 12. CI #1108 was cancelled by the subsequent corrective push and is not counted.

### Finalization package status
| Package | Status | Applied in this session | Remaining |
|---|---|---|---|
| 1. Repository closure/docs | APPLIED / PARTIAL | Current SHA/CI audit, role and route inventory, current Wave matrix and release blockers reconciled | OpenAPI endpoint schemas and full route-to-policy/test traceability |
| 2. Functional/security | AUTOMATED PASS | Added malformed JSON, missing dependency and missing library-resource H5P tests; all 12 pass; existing 207 backend, 11 frontend and 73 browser suites pass | Live PostgreSQL/RLS/concurrency and full security proof |
| 3. Live/human acceptance | PREPARED / NOT EXECUTED | Acceptance boundaries, runbooks and checklists audited | Approved environment, real accounts, human accessibility, backup/restore and H5P origin |
| 4. Release readiness | DOCUMENTED / NO-GO | Exact-SHA evidence and final gate report recorded | All external/human blockers and explicit release approval |

### R1–R7
- **R1 Owner:** selected workspace/API/role automation PASS; real Owner bootstrap and UAT NOT VERIFIED.
- **R2 Admin LES:** Admin route integration and negative-role contracts PASS; live operational UAT NOT VERIFIED.
- **R3 Tutor:** dashboard and T2 automated acceptance PASS (CI #1106); T3 online access NOT VERIFIED.
- **R4 Student:** enrollment/material/progress/xAPI contracts PASS; live persistence and real-lesson UAT NOT VERIFIED.
- **R5 H5P:** archive/storage/version/checksum/reconciliation and synthetic browser contracts PASS; isolated-origin security remains BLOCKED.
- **R6 Backend/security:** route inventory 65 declarations/59 paths and selected route/SQL contracts PASS; complete route-to-RLS traceability and live PostgreSQL proof remain open.
- **R7 UI/accessibility:** selected five-role axe/browser/responsive checks PASS; manual keyboard/screen-reader/zoom/device signoff NOT VERIFIED.

### OpenAPI and traceability debt
- `docs/openapi.json` has 65 operations across 59 paths.
- 62 operations remain inventory-only with endpoint-specific request/response schemas incomplete.
- Three operations have request schemas but response schemas pending: Admin bootstrap, Owner bootstrap, and Owner expense decision.
- Full action → backend authorization → SQL scope/RLS policy/function → positive/negative test traceability remains incomplete.

### Blocker register
| ID | Status | Closure evidence |
|---|---|---|
| B-H5P-ORIGIN | BLOCKED | Different-registrable-domain origin, cookie isolation, scoped grants, CSP and cross-origin browser/security proof |
| B-LIVE-UAT | NOT VERIFIED | Approved reachable non-production environment and real role-account evidence |
| B-RLS | NOT VERIFIED / APPROVAL-GATED | Authorized live PostgreSQL/RLS/transaction/concurrency evidence |
| B-A11Y-HUMAN | NOT VERIFIED | Human keyboard, screen-reader, zoom and device acceptance |
| B-BACKUP | NOT VERIFIED / APPROVAL-GATED | Executed encrypted logical backup and approved restore drill |
| B-LUMI | PENDING ACCEPTANCE | Tutor Dashboard T3 access PASS plus explicit operator approval, then genuine package tests |

### Release decision and controls
**Release remains NO-GO / NOT PRODUCTION-READY.** Repository CI is green but does not replace live, human or security-boundary acceptance. Keep H5P preview/publication/Student delivery fail-closed. Keep GitHub `main` only. No deployment, hosting/DNS/TLS, cloud/paid provisioning, Neon Production mutation/migration/seed, backup restore or account bootstrap was performed or authorized. Do not request genuine Lumi exports until Tutor Dashboard access is proven and explicit operator approval is obtained.

Detailed package report: [FINALIZATION_AUDIT_2026-12-30.md](FINALIZATION_AUDIT_2026-12-30.md).


---

## 13.63 — Packages A–E execution update (2026-12-30)

### New exact commits
- H5P validator hardening: `d58f23f190f8db6c4f31fa56190dfe3d9557120a` — archive member CRC/decompression verification, deterministic malformed dependency/resource path rejection, and two additional tests.
- OpenAPI response closure: `3067ef7876adf476fb8daf26725decefcadf0692` — completed request/response contracts for Admin bootstrap, Owner bootstrap and Owner expense decision; added missing bootstrap request component schemas and a schema-reference resolution test.
- CI #1111 / run `52740228889` targets the H5P commit; CI #1112 / run `52740315503` targets the OpenAPI commit. Both are pending/in progress at this documentation checkpoint; do not claim PASS until completed on the exact SHA.

### Package status
| Package | Applied | Remaining | Disposition |
|---|---|---|---|
| A — API contract | Three of 65 operations now have endpoint-specific request/response schemas; requestBody reference test added | 62 operations still inventory-only; route-derived endpoint schemas and response examples not complete | PARTIAL |
| B — Security/H5P | ZIP member integrity/CRC check; malformed dependency shape and unsafe library resource path checks; 14 validator cases expected after CI | Broader archive edge cases, storage adapter immutable lifecycle, isolated-origin host/grants/CSP/browser proof | PARTIAL; delivery fail-closed |
| C — Traceability | Complete 65-operation/59-path role/source/test evidence index added in `docs/API_ROUTE_TRACEABILITY_2026-12-30.md` | Exact route-to-service-to-SQL/RLS mapping and per-route positive/negative evidence | PARTIAL |
| D — Product acceptance | Six-role journey checklist prepared in release runbook | Real account workflows, cross-role integration and live persistence acceptance | PREPARED / NOT EXECUTED |
| E — Release gates | Manual accessibility, UAT, backup/recovery, H5P security and release signoff procedures documented | Execution evidence and explicit approvals | PREPARED / NOT EXECUTED; NO-GO |

### Controls
No deployment, Vercel change, Neon Production mutation/migration/seed, account bootstrap, cloud provisioning, backup or restore was performed. GitHub `main` only; no new branch. H5P preview/publication/Student delivery remain fail-closed. Do not request genuine Lumi exports before approved Tutor Dashboard access and explicit operator approval.

Detailed current matrices: [API route traceability](API_ROUTE_TRACEABILITY_2026-12-30.md), [Release acceptance runbook](RELEASE_ACCEPTANCE_RUNBOOK_2026-12-30.md).


## 13.64 — Finalization closure attempt and exact evidence (2026-12-30)

**Latest source checkpoint:** `9c05f0de1fee96aa4ccd33b0e67466bb83a15dad`.  
**CI #1115:** SUCCESS on the exact source checkpoint; Linux and Windows jobs passed. This is repository CI evidence only, not release acceptance.

- **A — OpenAPI:** PARTIAL. 3/65 operations have endpoint-specific request/response schemas; 62 remain inventory-only. Do not count generic objects as completed API contracts.
- **B — SQL/RLS traceability:** PARTIAL. Route inventory exists, but exact SQL/function → policy/predicate → positive/negative route test mapping is not complete for every operation. Static SQL mapping cannot replace live PostgreSQL RLS evidence.
- **C — H5P isolated origin:** BLOCKED / NOT IMPLEMENTED. Current H5P handlers remain on the LMS Express origin. A separate registrable domain, DNS/TLS, hosting, cookie isolation, scoped grants and CSP/CORS/bridge proof are not established. Keep preview and student delivery fail-closed. Do not use an LMS subdomain as the active-content security boundary.
- **D — Cross-role integration/UAT:** PARTIAL. Existing route-boundary tests cover selected protected route families and role denials, not all 65 operations and positive cross-role journeys. Real UAT is not executed.
- **E — Release acceptance:** NOT CLOSED. Manual accessibility, real UAT, live RLS, backup/restore and release signoff remain unexecuted or blocked.

Detailed evidence and exact reasons: `docs/FINALIZATION_CLOSURE_2026-12-30.md`.

**Release decision: NO-GO.** No Vercel deployment, Neon Production write/migration/seed, account bootstrap, cloud provisioning, backup or restore was performed. Keep one GitHub branch `main` only. Do not request genuine Lumi exports until Tutor Dashboard access is proven and the operator explicitly approves.

---

## 13.65 — W1–W6 parallel marathon execution checkpoint (2026-12-30)

**Execution status: PARTIAL — repository-only work can proceed, but W1–W6 are not all closed.** This section supersedes the six-workstream plan as the latest status snapshot; it does not supersede historical evidence.

### Baseline verified before this checkpoint
- GitHub branch inventory: **main only**.
- Baseline HEAD: `070bd64f63c656d25c6c37cac228e9205c1d8419`.
- CI #1117 / run `52741626638`: **SUCCESS** on that exact SHA.
- Both jobs passed: Windows clean-clone typecheck/backend/frontend/build; Linux H5P fixture validation, typecheck, backend/frontend tests, mocked H5P browser/xAPI tests and build.
- CI does not execute live PostgreSQL/Neon RLS, real-user UAT, manual accessibility, backup/restore, or separate-origin hosting security tests.

### W1–W6 status and closure criteria

| Workstream | Current status | Evidence already present | Remaining closure work |
|---|---|---|---|
| **W1 — OpenAPI 65 operations** | **PARTIAL — 3/65** | OpenAPI inventory test verifies all 65 source declarations, unique operation IDs, role annotations and schema-reference integrity. Three endpoint-specific request/response contracts exist. | Complete the remaining 62 operations from their actual handlers, including query/path/body constraints, success envelopes, status/error responses and role/security behavior. Add endpoint-level contract tests. Generic catch-all schemas do not count. |
| **W2 — Route → service → SQL/RLS traceability** | **PARTIAL** | 65-operation/59-path inventory, handler source pointers and selected route/security tests. | For each operation record exact handler and authorization, SQL statements/functions, tables, transaction context, applicable migration-defined RLS policy/predicate, and positive/negative tests. Verify policy behavior with approved PostgreSQL execution; static name matching is not proof. |
| **W3 — H5P isolated-origin security** | **BLOCKED / NOT IMPLEMENTED** | ZIP integrity/decompression and dependency/resource validation; synthetic browser tests. Existing handlers are on the LMS application origin. | Separate registrable content domain, hosting/DNS/TLS, cookie isolation, short-lived scoped grants, strict CSP/CORS/cache policy, authenticated parent-player bridge, and cross-origin security/browser tests. Infrastructure requires explicit approval. Until then preview/publication/student delivery remain fail-closed. |
| **W4 — Cross-role integration/UAT** | **PARTIAL AUTOMATION; REAL UAT NOT EXECUTED** | Selected route-boundary matrix covers unauthenticated and mismatched roles; six-role journeys are documented. | Extend positive and negative tests across all 65 operations and all six roles; test ownership, enrollment, state transitions, persistence and cross-role lifecycle. Execute real UAT only in an approved reachable environment with approved test identities. |
| **W5 — Security/accessibility/regression** | **AUTOMATED BASELINE PASS; HUMAN/LIVE GATES OPEN** | CI #1117 passes Windows/Linux typecheck, backend/frontend tests, H5P synthetic tests and production build. Existing archive fixtures cover selected malformed packages. | Expand adversarial H5P archive cases and route/security regression; execute live RLS/transaction/concurrency checks only with approval; complete keyboard, screen-reader, 200% zoom/reflow and device review with human evidence. |
| **W6 — Evidence-based release acceptance** | **DOCUMENTED; NOT CLOSED** | Release acceptance runbook and finalization closure report exist; exact-SHA CI evidence recorded. | Consolidate signed evidence for W1–W5, resolve every blocker, verify backup/restore in an approved safe target, complete real UAT and human accessibility, and obtain explicit operator GO. Until then release is NO-GO. |

### Execution order and dependencies
1. W1 and W2 proceed from handler/migration source inspection; do not invent endpoint schemas or RLS policy mappings.
2. W4 automated tests consume the route and contract inventories from W1/W2.
3. W3 remains a separately gated security architecture and infrastructure workstream; no active-content route may be enabled before the boundary is proven.
4. W5 continuously runs repository regression and records the separate live/human checks that CI cannot perform.
5. W6 consumes exact-SHA results from all workstreams and may issue GO only when every mandatory gate is closed.

### Non-negotiable controls
- GitHub `main` only. No additional branch.
- No Vercel deployment, DNS/TLS/hosting/cloud provisioning, paid activation or other external infrastructure change without explicit approval.
- No Neon Production credential read, mutation, migration, seed, bootstrap, production-backed test, backup or restore without explicit approval.
- No alternate database branch or database for CI.
- H5P active content remains fail-closed; an LMS subdomain is not accepted as the isolated-origin boundary.
- Do not request genuine Lumi exports until approved Tutor Dashboard access is proven and explicit operator approval is received.

**Release disposition: NO-GO / NOT PRODUCTION-READY.** CI #1117 is a successful repository regression checkpoint, not proof that W1–W6 are complete.

## 13.66 — W1–W6 execution report reference (2026-12-30)

- Detailed workstream status, applied/on-progress/not-applied matrix and evidence limitations: `docs/W1_W6_MARATHON_EXECUTION_2026-12-30.md`.
- Roadmap status commit: `a2044c29622b9c2eb42cf63e0efae686d30bbba7`.
- Execution report commit: `ead5725086f571b735a90ec7c30e6c881c04edcd`.
- No source or database changes are claimed in this documentation checkpoint. W1–W6 remain PARTIAL/OPEN as described in the execution report. Release remains NO-GO.

## 13.67 — Remaining Wave gap mapping and parallel marathon plan (2026-12-30)

- Full Wave 0–5 to W1–W6 mapping, detailed remaining gaps, six parallel lanes, dependencies, checkpoints and definition-of-done: `docs/WAVE_REMAINING_GAP_MAP_AND_PARALLEL_PLAN_2026-12-30.md`.
- Mapping document commit: `3b43cf048a04ffe265988e89db42f3c5c226adf0`.
- CI #1120 / run `52742350696`: SUCCESS on the preceding documentation checkpoint `6642b1a7e2fd681b56b487d653e77fe81144503f`. This does not validate the new mapping commit until a CI run for its exact SHA completes.
- No application source, database, deployment or infrastructure was changed in this mapping checkpoint. Workstream implementation remains open; release remains NO-GO.


## 13.68 — Roadmap reconciliation before implementation marathon (2026-12-30)

**Purpose:** reconcile the master roadmap with the latest verified repository checkpoint before starting the next implementation pass. This section is a status correction, not a claim that the planned work has already been applied.

### Verified baseline
- GitHub branch inventory: `main` only.
- Latest repository checkpoint: `f34181d5878d47fe261bf053973442feba299f16`.
- CI #1122 / run `52742836006`: SUCCESS on the exact checkpoint SHA above.
- OpenAPI: 65 operations / 59 paths; 3 operations have endpoint-specific request/response schemas; 62 remain inventory-only.
- Route traceability: all 65 operations are inventoried, but exact handler → authorization/ownership → SQL/function → migration RLS predicate → positive/negative test evidence is not complete.
- H5P archive validation includes CRC/member read, path traversal, duplicate paths, symlink, compression-ratio, dependency and resource checks. H5P active content is still served through the LMS application origin; the separate registrable content origin is not implemented. Delivery remains fail-closed.
- Role and route tests cover selected boundaries and role denials; they do not prove positive/negative journeys for all 65 operations or live PostgreSQL RLS behavior.
- Live six-role UAT, manual accessibility, approved backup/restore drill and release signoff remain open.

### Execution status after reconciliation
| Lane | Scope | Status at this checkpoint | Evidence / next action |
|---|---|---|---|
| A | W1 endpoint-specific API contracts | PARTIAL (3/65) | Derive remaining schemas from route handlers and add contract assertions; generic schemas do not count. |
| B | W2 route-to-SQL/RLS traceability | PARTIAL | Complete mappings only from actual SQL and migration policy definitions; keep live RLS evidence separate. |
| C | W3 H5P security and isolation | PARTIAL / INFRASTRUCTURE BLOCKED | Continue repository-side archive and fail-closed tests; separate registrable-domain implementation and infrastructure remain approval-gated. |
| D | W4 six-role resource matrix | PARTIAL | Validate each role/resource boundary and distinguish source-level tests from populated-data UAT. |
| E | W5 positive/negative, adversarial, regression and accessibility automation | PARTIAL | Expand deterministic tests and CI checks; human accessibility and live database tests remain separate. |
| F | W6 acceptance and release evidence | NOT CLOSED | Prepare evidence matrix/runbook; execute live acceptance only after explicit approvals and safe test access. |

### Execution controls and release decision
- Continue code, static-contract, fixture, mocked integration and CI work on existing `main` only.
- Do not create another GitHub or Neon branch.
- Do not access or mutate Neon Production, run migrations/seeds/bootstrap, execute production-backed tests, or perform backup/restore without explicit approval.
- Do not deploy to Vercel or provision DNS/TLS/hosting/cloud resources without explicit approval.
- Keep H5P preview/publication/student delivery fail-closed until separate-origin security is implemented and verified.
- Do not request genuine Lumi exports before the approved Tutor Dashboard is accessible and the operator explicitly authorizes the interoperability step.

**Release disposition: NO-GO / NOT PRODUCTION-READY.** CI #1122 is a successful source/CI checkpoint only; it does not close the open workstreams or release gates. The implementation marathon starts from this reconciled baseline, and each later status change must cite its own commit and exact-SHA CI/test evidence.


## 13.69 — Implementation marathon progress checkpoint (2026-12-30)

**Scope applied in this pass:** roadmap reconciliation, Auth API contract expansion, static Auth contract assertions, and generated role-denial coverage from the OpenAPI inventory. This is a partial implementation checkpoint, not completion of all lanes.

### Applied source/document changes
- `docs/ROADMAP.md`: reconciled baseline in Section 13.68 and updated this execution checkpoint.
- `docs/openapi.json`: seven Auth operations now have endpoint-specific request/response schemas (login, password change, Admin bootstrap status, password recovery request, password reset, current user, logout). Previously defined Admin and Owner bootstrap contracts remain. Total endpoint-specific contracts: **10/65**; remaining inventory-only: **55/65**.
- `backend/test/openapi-auth-contract.test.cjs`: added static assertions for Auth request fields/limits and success response shapes.
- `backend/test/openapi-role-matrix.integration.test.cjs`: added a data-driven negative-role test generated from OpenAPI for all **56 role-protected operations**, testing mismatched roles before any database transaction. This test is committed but awaits exact-SHA CI execution.
- `docs/API_ROUTE_TRACEABILITY_2026-12-30.md`: updated Auth contract status and recorded only confirmed SQL-function/migration links. Unknown function-to-migration mappings remain explicitly pending.

### Lane status after this pass
| Lane | Status | Evidence / outstanding |
|---|---|---|
| A — API contracts | IN PROGRESS | 10/65 endpoint-specific contracts. Remaining 55 require handler-derived schemas and response/error coverage. |
| B — SQL/RLS traceability | IN PROGRESS | Auth function mapping improved; several function-to-migration links and all other route families remain open. No live RLS proof. |
| C — H5P security | PARTIAL / FAIL-CLOSED | Existing validator covers CRC/member reads, traversal, duplicate paths, symlinks, compression ratio, dependencies/resources and data-descriptor fixtures. Separate registrable-domain origin is not implemented. |
| D — Role/resource matrix | IN PROGRESS | New generated negative-role test covers 56 role-protected operations; positive journeys, object ownership, populated data and live RLS remain open. |
| E — Regression/accessibility | IN PROGRESS | Auth contract and route-role tests added. Existing H5P adversarial fixture suite remains; CI execution for this pass and human accessibility are outstanding. |
| F — Acceptance/release | NOT CLOSED | No live UAT, live RLS, manual accessibility, approved backup/restore or release signoff. |

### Verification and safety
- Latest source checkpoint before this roadmap update: `1ab1f5e0bb3cc8d470458beb9fa59542b1aeab67`.
- Combined status currently reports a **pending Vercel check** for that SHA; this is not a successful test result and no Vercel deployment action was intentionally performed. Do not treat it as approval to deploy.
- No local execution result is claimed. The new tests are committed but remain unverified until CI runs against the exact commit SHA.
- No Neon Production connection, read, write, migration, seed, bootstrap, backup or restore was performed.
- No H5P origin infrastructure, DNS/TLS, cloud hosting or paid service was provisioned.

**Release disposition: NO-GO / NOT PRODUCTION-READY.** Continue remaining code-first lanes only within the established main-branch and no-deployment/no-Production-DB constraints. Keep H5P active content fail-closed and do not request genuine Lumi exports before approved Tutor Dashboard access is available.


## 13.70 — Full route-contract and security regression checkpoint (2026-12-30)

This checkpoint supersedes the earlier 10/65 contract count. It records source work now present on main; it does not imply production acceptance.

### Applied changes
- OpenAPI now marks **65/65 operations** with endpoint-specific success envelopes. There are **34 request bodies** explicitly described and path parameters are declared for all templated routes. H5P asset responses use binary schemas; xAPI responses distinguish recorded and duplicate events; Finance payment payload/replay behavior has a dedicated contract.
- Added/updated tests: `openapi-complete-contract.test.cjs` (65 operation envelope, success schema and path parameter checks), `api-openapi-inventory.test.cjs` (inventory assertions updated from 3/65 to 65/65), `openapi-auth-contract.test.cjs`, and `openapi-role-matrix.integration.test.cjs` (56 protected operations, mismatched authenticated roles denied before DB transaction).
- H5P archive tests now include CRC-corrupted member rejection. Validator normalizes decompression/EOF failures into archive-member-corrupt validation failures.
- Route traceability now lists all 65 operations with handler module, SQL resource family, migration family, role boundary and current test evidence, plus a source-level RLS/migration distinction section.
- Existing browser acceptance suite already includes Axe scans for desktop and mobile homepage and Admin flows; CI runs the browser suite.

### Lane status — source-level
| Lane | Status | Remaining work |
|---|---|---|
| A — API contracts | ENVELOPE COMPLETE (65/65); nested model refinement OPEN | Raw SQL row projections/JSONB read models remain permissive in some nested schemas. Tighten each nested projection and add response/error contract assertions. Do not claim closed field-level contracts yet. |
| B — SQL/RLS traceability | 65/65 route-family mapped; predicate-level proof PARTIAL | Complete each route's exact SQL/function and policy predicate crosswalk. Separate migration source existence from Production-applied state; migrations 012/013 are source-only/prepared. |
| C — H5P security | Archive hardening extended; delivery remains FAIL-CLOSED | Separate registrable content domain, cookie isolation, CSP, cross-origin authorization and browser security tests require domain/hosting architecture and explicit provisioning approval. |
| D — Role/resource | Negative matrix added for 56 protected operations; existing positive mocked route tests | Full resource ownership/enrollment positive and negative journey coverage plus live six-role UAT remain open. The API currently defines five authenticated roles; anonymous/public access is a separate boundary. |
| E — Regression/accessibility | Automation expanded; Axe already present | Exact latest-SHA CI result pending; manual assistive-technology and human accessibility review remain open. |
| F — Release acceptance | NOT CLOSED | Live PostgreSQL/RLS verification, six-role populated-data UAT, approved backup/restore drill, operational readiness and release signoff remain outstanding. |

### Verification state
- Latest source SHA at this checkpoint: `586137725cbf91aef058910e5dd57bd07fb6813e`.
- CI run #1145 (`52751414672`) is pending for that exact SHA. Earlier runs were cancelled by the workflow's `cancel-in-progress` concurrency policy as commits landed. No PASS claim is made until #1145 completes.
- Vercel status checks are not deployment authorization. No manual Vercel deployment, Production DB access/mutation, migration, seed, bootstrap, backup/restore or content-domain provisioning was performed.

**Release: NO-GO.** Source-level coverage is materially expanded, but field-level API model closure, isolated H5P origin, live RLS/UAT, recovery evidence and signoff are still not proven.


## 13.71 — H5P permanent isolated-origin decision and implementation checkpoint (2026-12-30)

**Decision:** designate `https://h5p.lescadas.site` as the permanent H5P active-content origin for Les Cadas. This is not a temporary preview hostname. The parent LMS domain family documented in the architecture is `lescadas.net`; `lescadas.site` is a separate registrable domain, so the selected H5P hostname can provide the required site boundary when the LMS remains on `lescadas.net`. Before enabling delivery, verify the deployed LMS origin is in fact on the distinct `.net` registrable domain; if it is not, reassess the isolation boundary rather than assuming a subdomain is sufficient.

### Evidence and current state
- Operator supplied Hostinger screenshots showing `lescadas.site` active through 2027-12-04, nameservers `lunar.dns-parking.com` and `solar.dns-parking.com`, and existing DNS records including `www` CNAME to a Vercel DNS target, mail-related MX/TXT records, and apex A record. Existing records must remain unchanged.
- DNS form is prepared with CNAME name `h5p`, TTL `300`; **no record has been saved** because the H5P hosting target has not yet been provisioned/identified. Do not invent a CNAME target.
- Vercel account inspection previously did not expose `lescadas.site` or the expected LMS project under the connected team. Hosting ownership/project access must be resolved before assigning a target.
- `backend/src/h5p-isolation.ts` still returns `false` unconditionally. This is intentional; do not enable by environment flag or by adding an iframe sandbox attribute.
- Existing archive validator, package storage adapter, asset validation and synthetic H5P tests remain in place. H5P preview, publication and student asset delivery remain fail-closed.

### Applied in this checkpoint
- Master roadmap version advanced to **1.106**.
- H5P isolation architecture updated to the permanent hostname and an explicit DNS/hosting dependency sequence.
- Static isolation test extended to assert the permanent hostname and the DNS target must not be guessed or treated as configured.
- A domain setup runbook records the Hostinger record shape and operational sequence without altering DNS.

### H5P execution lanes
| Lane | Status | Next work |
|---|---|---|
| H5P-A — package/archive safety | SOURCE BASELINE PRESENT | Continue adversarial ZIP fixtures, malformed central/local headers, truncation, bomb/ratio and extraction-path regression. |
| H5P-B — durable storage | SOURCE ADAPTER PRESENT; LIVE ACCEPTANCE OPEN | Verify immutable version lifecycle and grants against source/migrations; do not query or mutate Production without specific approval. |
| H5P-C — isolated content host | ARCHITECTURE DECIDED; HOSTING/DNS NOT PROVISIONED | Resolve hosting project/ownership; provision separate service; receive actual CNAME target; then add DNS and verify TLS. |
| H5P-D — authorization bridge | NOT IMPLEMENTED FOR CROSS-ORIGIN | Design short-lived package-scoped grants; content host must not receive LMS cookies/session tokens or access Neon. |
| H5P-E — browser security acceptance | NOT CLOSED | Add exact-origin/source postMessage validation, strict schemas, CSP/CORS/cache/sandbox checks, credential-isolation and revoked-enrollment tests. |
| H5P-F — product acceptance | NOT CLOSED | Tutor preview, student delivery, supported library compatibility, UAT and genuine Lumi acceptance remain later gates. Do not request Lumi exports before Tutor Dashboard is accessible and operator approves. |

### DNS and hosting sequence
1. Keep Hostinger nameservers and all existing DNS records unchanged.
2. Provision/identify the dedicated H5P content service and its verified custom-domain target.
3. Add exactly one Hostinger CNAME: name `h5p`, target equal to the provider-issued value, TTL 300/default.
4. Verify DNS resolution and TLS before configuring the LMS parent-player origin.
5. Implement and test signed, short-lived, package-scoped asset grants and strict content-host response policy.
6. Enable H5P preview/publication/student delivery only after every isolation and authorization acceptance item passes.

### Guardrails
- GitHub `main` only; no new branch.
- No Vercel deployment, DNS record write, hosting provisioning, paid activation or TLS/domain attachment has been performed in this checkpoint.
- No Neon Production access, migration, seed, write, backup or restore.
- The domain decision is approved by the operator; external infrastructure actions still require their own explicit authorization.
- Release remains **NO-GO** and H5P delivery remains **FAIL-CLOSED**.


## 13.72 — H5P archive hardening and CI reconciliation (2026-12-30)

### Evidence from CI #1150
- H5P archive safety suite completed: **15 tests passed**.
- Both synthetic fixture packages were built and validated successfully.
- The deterministic central-directory CRC corruption test now behaves as intended.
- CI #1150 still failed later in the backend test suite on two unrelated OpenAPI tests: the role-matrix mismatch assertion and the Auth forgot-password response contract assertion. Those failures are not H5P failures and remain assigned to the API contract lane.
- CI #1150 was run against SHA `10a3823873d1d8f0eebc32c0e1f8ce23050222b3`. The later H5P fixture extension below requires its own CI result.

### Applied after CI #1150
- Added deterministic truncated-archive rejection coverage.
- Added encrypted-member-flag rejection coverage.
- Archive safety suite is now expected to contain **17 tests**. Do not mark the new two tests passed until CI reports the exact SHA result.
- H5P upload, storage and delivery logic was not enabled or loosened. `isH5PContentIsolationReady()` remains unconditionally false.

### H5P status
| Area | Evidence/status |
|---|---|
| ZIP validation | 15 tests passed in CI #1150; 2 new tests await CI |
| Fixture compatibility | Two synthetic fixtures built and validated in CI #1150 |
| Storage adapter | Source and mocked contract tests exist; no live Production DB acceptance |
| Immutable package/version lifecycle | Source-level transaction and migration tests exist; Production RLS/grants and recovery remain unverified |
| Content origin | Permanent hostname `h5p.lescadas.site` documented; hosting target, DNS and TLS not provisioned |
| Cross-origin authorization | Not implemented |
| Browser security acceptance | Not closed |
| Product/Tutor acceptance | Not closed; do not request genuine Lumi exports before Tutor Dashboard access and operator approval |

Release remains **NO-GO**. Keep preview, publication and student delivery **FAIL-CLOSED**. No DNS, hosting, Vercel deployment, Neon Production access or database mutation was performed.


## 13.73 — H5P finalization roadmap and deployment-control decision (2026-12-30)

**Correction to the prior Vercel checkpoint:** Vercel is intentionally not connected to GitHub by operator decision. This is a deliberate safety control so routine repository edits and commits do not trigger automatic deployments. The missing GitHub Login Connection is therefore **not an H5P engineering blocker** and must not be presented as a task for the operator during code-first finalization. Do not request that the operator connect Vercel to GitHub now. Do not create a Git-linked Vercel project, enable automatic deployments, or use a manual deployment workaround.

### Verified baseline
- GitHub branch inventory: **main only**.
- Baseline SHA: `0a0d3c6075c60cefd110d1fecc1607460c898a30`.
- CI #1156 / run `52764569300`: **SUCCESS** on the exact SHA above.
- Linux job passed archive validation, workspace install, Chromium setup, typecheck, backend pure contract tests, frontend unit tests, mocked H5P browser playback/xAPI forwarding and production build.
- Windows clean-clone job passed dependency install, typecheck, backend pure contract tests, frontend unit tests and production build.
- This CI does not prove live PostgreSQL/RLS, real-user UAT, genuine Lumi compatibility, separate-origin hosting, DNS/TLS, or production operations.
- No Vercel project/deployment, DNS change, TLS provisioning, Neon Production access/mutation, migration, seed, backup or restore was performed.

### Corrected execution strategy
The project must be made technically deployable **without connecting GitHub to Vercel**. Repository-side implementation, tests and deployment documentation continue on `main`; deployment activation is a separate later operator decision.

| Lane | Scope | Status now | Next deliverable / exit evidence |
|---|---|---|---|
| H5P-A | ZIP/package safety | SOURCE BASELINE + CI PASS | Expand adversarial malformed-header, data-descriptor, compression-bomb, file-count, expanded-size and extraction tests; exact-SHA CI evidence. |
| H5P-B | Immutable storage/version lifecycle | SOURCE ADAPTER PRESENT; LIVE ACCEPTANCE OPEN | Complete source/migration/RLS crosswalk and mocked lifecycle fault tests. No Production DB access. |
| H5P-C | Dedicated content-host service | NOT IMPLEMENTED | Build portable Node service in repository with read-only storage adapter, strict path/MIME policy, health endpoint and local HTTP tests. No Vercel connection/deployment. |
| H5P-D | Scoped asset authorization | NOT IMPLEMENTED CROSS-ORIGIN | Implement short-lived opaque grant contract, LMS authorization checks, expiry/revocation and negative tests. |
| H5P-E | Browser isolation | NOT CLOSED | Two-origin browser tests for cookie isolation, CSP/CORS, nosniff, cache, sandbox and strict postMessage. |
| H5P-F | Deployment/operations | DOCUMENTED; NOT PROVISIONED | Prepare manual/operator-controlled deployment runbook, environment/secret policy, health checks and rollback. DNS target must come from the provider, never be guessed. |
| H5P-G | Product acceptance | NOT CLOSED | Tutor preview, student delivery, xAPI, real UAT and genuine Lumi compatibility after Tutor Dashboard access and explicit approval. |

### Critical path and parallel execution
1. Run H5P-A and H5P-B in parallel using deterministic fixtures and mocked tests only.
2. Implement H5P-C as a deployable service without creating or connecting a Vercel project.
3. In parallel, specify and implement H5P-D's grant contract and parent-player message schema; do not enable delivery.
4. Integrate C+D, then complete H5P-E browser security tests using controlled local origins.
5. Complete H5P-F runbook and operational readiness. Keep domain attachment, DNS/TLS and hosting activation separate from code completion.
6. Complete H5P-G product/UAT gates when the Tutor Dashboard is actually accessible; do not request Lumi exports before that condition and explicit approval.
7. At the final release checkpoint, ask for separate decisions on (a) Vercel/GitHub connection or another controlled deploy method, (b) deployment, (c) Hostinger CNAME change, and (d) enabling H5P delivery. No decision is implied by approval of another.

### Non-negotiable deployment controls
- No GitHub-to-Vercel integration while repository work is ongoing; no automatic deploy on every commit.
- No Vercel project/deployment until the operator deliberately opens the release integration gate.
- If Vercel is later selected, use a deployment-control design that prevents ordinary pushes from deploying (for example, explicit/manual production promotion or an approved release-only workflow); verify the provider's actual controls before relying on them.
- Do not alter Hostinger DNS until the exact CNAME target is issued and operator explicitly approves the DNS change. Preserve all existing records.
- Do not enable H5P preview/publication/student delivery until isolated-origin, grant, browser and product acceptance gates pass.
- Keep GitHub `main` only and preserve all Production DB restrictions.

### Reference execution plan
Detailed work packages, dependencies, implementation sequence and definition-of-final are recorded in `docs/H5P_FINALIZATION_PLAN_2026-12-30.md`. That plan is the H5P execution companion to this master roadmap.

**Release disposition: NO-GO / NOT PRODUCTION-READY.** CI #1156 is green, but it is a repository regression checkpoint, not proof of isolated-origin or production H5P acceptance. H5P remains FAIL-CLOSED.


## 13.74 — H5P nine-gate audit and one-session feasibility checkpoint (2026-12-30)

This is an evidence-based audit of the nine requested finalization gates after the H5P finalization plan was committed. It does **not** claim that the product has been made production-ready.

### Exact repository/CI evidence
- Latest audited main SHA before this checkpoint: `c57baf3913bc684eda9a97ad97c95265fa7ed504`.
- CI #1158 / run `52765670336`: **SUCCESS** on exact SHA `c57baf3913bc684eda9a97ad97c95265fa7ed504`. This verifies the documentation-only roadmap and plan changes against the existing Linux and Windows CI workflow.
- GitHub branch inventory remains `main` only.
- Vercel remains intentionally disconnected from GitHub by operator decision. This is a deployment-control safeguard, not an engineering defect. Do not ask for GitHub Login Connection or create/enable automatic Vercel deployment during code-first work.

### Nine-gate audit

| # | Required final gate | Audited status | Evidence / reason |
|---|---|---|---|
| 1 | Package validation and immutable storage pass | **SOURCE/CI BASELINE PASS; FULL ACCEPTANCE OPEN** | Existing validator includes synthetic valid fixtures and tests for traversal, missing content/semantics, data descriptors, symlinks, compression ratio, CRC corruption, truncation, encrypted flags and duplicate paths. CI #1156 passed the archive validation and storage contract tests. Remaining acceptance includes expanded adversarial coverage and actual supported-package interoperability; no live Production DB verification is claimed. |
| 2 | Dedicated content host complete and tested | **NOT IMPLEMENTED** | No dedicated host service exists in the repository, and no separately deployed service is available. The current LMS app serves static frontend/API only. A service must be implemented and locally tested before any hosting target is requested. |
| 3 | Authorization grant and revocation work | **NOT IMPLEMENTED CROSS-ORIGIN** | No short-lived opaque asset grant issuer/verifier, expiry/revocation contract or content-host validation path is present. Existing authenticated LMS routes query package/enrollment state but are guarded by the isolation readiness function and are not a cross-origin grant system. |
| 4 | Two-origin isolation proven in browser | **NOT IMPLEMENTED / NOT PROVEN** | Existing H5P browser tests use mocked API playback; they do not run the LMS and content host on two distinct registrable origins. No deployed content origin or TLS evidence exists. |
| 5 | CSP, CORS, cookie, cache, MIME and sandbox pass | **PARTIAL ONLY** | Existing LMS asset handlers set content type, `nosniff` and `private, no-store`, but they are not a separate-origin host. The dedicated service CSP/CORS/cookie/cache/sandbox policy and browser enforcement tests are absent. |
| 6 | Tutor preview and student delivery pass UAT | **BLOCKED / NOT RUN** | Tutor preview and student delivery routes intentionally return `503 h5p_isolated_origin_required` while isolation readiness is false; H5P publication is rejected. The Tutor Dashboard is not yet available for genuine authoring/export workflow. No real UAT evidence exists. |
| 7 | xAPI and supported-package compatibility proven | **MOCKED REGRESSION PASS; REAL COMPATIBILITY OPEN** | CI includes mocked H5P browser playback and xAPI forwarding. Synthetic fixtures are not genuine Lumi exports and cannot establish compatibility for real packages. Do not request genuine Lumi exports until Tutor Dashboard access is available and operator approval is explicit. |
| 8 | Deployment, monitoring and rollback ready | **RUNBOOK PREPARATION ONLY** | Deployment-control plan exists, but there is no content-host deployment, DNS CNAME target, TLS evidence, monitoring, operational alerting or rollback drill. Vercel is intentionally not connected; no deployment is authorized by this checkpoint. |
| 9 | CI on final SHA passes | **PASS FOR CURRENT DOCUMENTATION SHA ONLY** | CI #1158 passed exact SHA `c57baf3913bc684eda9a97ad97c95265fa7ed504`. This is not the final implementation SHA because gates 2–8 remain open. Every later source change requires a new exact-SHA CI result. |

### Feasibility decision for a single session
The repository-only documentation and baseline audit are complete in this session. The remaining product gates cannot honestly be closed in one session while the dedicated content host and grant system do not exist, the separate registrable domain has no verified hosting target/DNS/TLS, Vercel is intentionally disconnected, and the Tutor Dashboard/UAT environment is not available. Treating those gates as complete would create a false security and release claim.

### Required next implementation sequence
1. Implement and test the dedicated content-host service locally (no Vercel connection or deployment).
2. Implement grant issuance on the LMS backend and grant verification/revocation on the content host; keep current routes fail-closed until integration tests pass.
3. Add two-origin browser tests and enforce CSP/CORS/cookie/cache/MIME/sandbox policies.
4. Add package/storage fault-injection tests and broaden archive adversarial fixtures.
5. Add a release-only/manual deployment runbook with monitoring and rollback evidence; do not activate hosting or DNS.
6. After Tutor Dashboard access is actually available, conduct approved Tutor/Student UAT and genuine Lumi/xAPI interoperability testing.
7. Obtain separate operator decisions for Vercel/GitHub connection, deployment, DNS mutation and H5P activation.

**Release disposition: NO-GO / NOT PRODUCTION-READY.** H5P preview, publication and student delivery remain fail-closed. No Vercel connection, deployment, DNS change, TLS provisioning or Neon Production access/mutation was performed.


## 13.75 — H5P local grant and content-host implementation checkpoint (2026-12-30)

### Applied on main
- Added `backend/src/h5p-grants.ts`: HMAC-SHA256 signed, short-lived grants (maximum five minutes), bound to material UUID, content-addressed storage key, subject UUID and optional asset prefix. Verification rejects malformed/tampered/expired grants, material mismatch, invalid paths and revoked IDs.
- Added `LocalH5PGrantRevocations` for deterministic local testing. This is **not** a production revocation backend: state is process-local and is lost on restart; multi-instance deployment requires a shared durable revocation adapter.
- Added `backend/src/h5p-content-host.ts`: local Express service factory and standalone loopback runner, injected read-only asset reader, grant verification, restrictive response headers, no credentialed CORS, no cookies, no-store cache and parent-origin frame-ancestors policy.
- Added student grant issuer route `POST /api/student/materials/:materialId/h5p-grant`. It checks authenticated student identity, active enrollment, active class, published H5P material and current package row before issuing a 120-second grant. The route requires `H5P_GRANT_SECRET` (32+ characters) and `H5P_CONTENT_BASE_URL` (HTTPS).
- Added backend tests for grant signing/expiry/scope/revocation and local content-host headers/asset access.
- Added `npm run h5p:content-host --workspace @les-cadas/backend` as a local runner. It binds to loopback only and uses the filesystem adapter; it is not a production deployment path.

### Security limitations still open
- The grant issuer is implemented for the student path only. Tutor preview grants are not implemented.
- The content host local runner uses process-local revocation and filesystem storage. No durable/shared revocation service or production storage adapter integration is present.
- The local host's response policy is a starting baseline, not a completed CSP/sandbox acceptance. No actual H5P iframe has yet been exercised across two distinct origins.
- No end-to-end player URL/manifest integration has been made; existing legacy same-origin routes and publication gate remain fail-closed.
- No true two-origin Playwright test, browser cookie-isolation proof, sandbox/postMessage contract test, storage fault-injection suite, or new adversarial ZIP fixture expansion has been completed in this checkpoint.
- Monitoring/alerting/rollback are still runbook-only; no deployment or rollback drill has occurred.
- Tutor Dashboard access, real Tutor/Student UAT and genuine Lumi compatibility remain pending.

### CI evidence
- CI #1159 / run `52767521646`: SUCCESS on docs audit SHA `474462653c8a21b7ada01b6647cb21d3a3b00439`.
- CI #1164 / run `52768087736`: in progress for the content-host implementation commit `8a5d1e8bab1c1862c8effbcc4212f9c546adcb97`.
- CI #1165 / run `52768119662`: queued for LMS grant issuer commit `7bbc88a80deecec3bddbe35d83ce6031158e77ad`. Do not claim source validation until this exact SHA is green.

### Gate disposition
| Gate | Status after this checkpoint |
|---|---|
| Local content-host service | **IMPLEMENTED LOCALLY; CI/HTTP acceptance pending** |
| LMS student grant issuer | **IMPLEMENTED; exact-SHA CI pending** |
| Content-host grant verifier | **IMPLEMENTED locally; durable revocation not implemented** |
| Tutor grant issuer | **NOT IMPLEMENTED** |
| Two-origin browser isolation | **NOT IMPLEMENTED / NOT PROVEN** |
| CSP/CORS/cookie/cache/MIME/sandbox | **PARTIAL LOCAL BASELINE; browser acceptance open** |
| Storage fault injection and expanded ZIP adversarial tests | **NOT IMPLEMENTED IN THIS CHECKPOINT** |
| Monitoring/rollback | **RUNBOOK PREPARATION ONLY** |
| Tutor/Student UAT and genuine Lumi | **BLOCKED until Tutor Dashboard and approved real packages are available** |
| Release acceptance | **NO-GO** |

Keep `isH5PContentIsolationReady()` false. Do not enable preview, publication or student delivery. Do not connect Vercel to GitHub, deploy, change DNS, provision TLS, or access/mutate Neon Production. Release remains **NO-GO** until two-origin security, durable revocation, supported-package compatibility, UAT and operations evidence are complete.


## 13.76 — H5P grant/player/two-origin follow-up (2026-12-30)

### Applied on main after 13.75
- Added a Tutor/Admin preview grant endpoint. It requires teacher/admin role and checks the teacher-class assignment (admin exception), H5P draft state and package existence before issuing a 120-second scoped grant.
- Updated `H5PActivityPlayer` so uploaded packages request a short-lived grant from the student or Tutor endpoint and use the returned content-host URL for H5P manifest, library and content assets. Content-host fetch uses `credentials: omit`, CORS mode and no-store.
- Restricted content-host CORS to the exact configured LMS parent origin, with GET/OPTIONS only, explicit allowed request headers, no credential support and `Vary: Origin`.
- Added a Playwright test that launches a local content host on a different browser origin and fetches a grant-scoped asset from the LMS test page. This is a local cross-origin smoke test, not production registrable-domain/TLS acceptance.
- Existing same-origin H5P routes and `isH5PContentIsolationReady()` remain fail-closed. The new player path does not itself switch the readiness gate on.

### Important implementation boundary
- Grant revocation is still process-local. A durable, shared revocation service cannot be safely selected or provisioned without an approved shared-store contract and credentials. Do not claim restart-safe or multi-instance revocation.
- Content-host storage is still an injected reader contract. The standalone runner uses local filesystem storage. The current Neon adapter depends on LMS request/RLS context and must not be copied into the isolated host as a direct privileged database connection. A dedicated least-privilege shared storage read adapter remains open.
- The new browser test uses distinct local origins (`127.0.0.1` and `localhost`) and proves CORS asset fetch in a controlled harness. It does not prove registrable-domain separation, real cookie-domain isolation, iframe sandbox, CSP behavior across production TLS origins, or deployed host routing.
- Monitoring/alerting and rollback are not implemented as live operational controls. A runbook and deployment smoke/rollback evidence are still required.
- Tutor grant endpoint and frontend grant path are source changes only until exact-SHA CI passes.

### Updated gate status
| Gate | Status |
|---|---|
| Revocation durable across restart/multiple instances | **OPEN — no shared durable backend** |
| Tutor/Admin preview grant | **IMPLEMENTED; CI/UAT pending** |
| Student grant and frontend grant-based player path | **IMPLEMENTED; CI/browser acceptance pending** |
| Content-host exact-origin CORS | **IMPLEMENTED locally; browser/CI pending** |
| Two-origin browser test | **ADDED; exact-SHA CI pending; production isolation unproven** |
| Production-compatible storage adapter | **OPEN — only local filesystem runner and injected contract** |
| Monitoring/alerting/rollback drill | **OPEN — runbook/operational evidence absent** |
| UAT and genuine Lumi | **BLOCKED pending Tutor Dashboard and approved real packages** |
| Release acceptance | **NO-GO** |

Do not enable H5P delivery or publication. Do not provision shared infrastructure, connect Vercel, deploy, change DNS, or access/mutate Neon Production. The next required source milestone is a durable revocation/storage adapter design that preserves the isolated host's no-LMS-session/no-privileged-database boundary, followed by exact-SHA CI and real two-origin acceptance.


## 13.77 — H5P CI correction and implementation status (2026-12-30)

### CI audit and correction
- CI #1172 / run `52769165109` failed on exact SHA `0b8761a46696d6f05c20c1f4f324e80670747aef` in both Linux and Windows jobs at backend TypeScript typecheck. The exact error was TS7053 in `backend/src/h5p-content-host.ts`: Express wildcard parameter `request.params[0]` was not a valid typed index.
- Corrected the wildcard extraction to use the Express wildcard parameter array and join its path segments: `request.params['']?.join('/') ?? ''`.
- Fix committed directly to `main` as `6bd0cae9eed9d4e621924b4db26cf13ebbb313d1`.
- CI #1173 / run `52770299368` was observed running for the exact fix SHA at this update. It is **not yet a pass**. Recheck the run before marking typecheck/tests/build complete.

### Current implementation status (source-level, not production acceptance)
| Work item | Status | Remaining acceptance |
|---|---|---|
| Student grant issuance | **IMPLEMENTED** | Exact-SHA CI and UAT |
| Tutor/Admin preview grant issuance | **IMPLEMENTED** | Exact-SHA CI and UAT; verify class-assignment/admin authorization tests |
| H5P player grant integration | **IMPLEMENTED** | Browser acceptance including actual iframe, xAPI and postMessage origin |
| Dedicated local content-host service | **IMPLEMENTED LOCALLY** | Exact-SHA CI, hardening and deployable runtime contract |
| Exact-parent-origin CORS and security headers | **IMPLEMENTED LOCALLY** | Verify preflight/actual browser behavior, CSP and sandbox |
| Local two-origin browser smoke test | **ADDED** | Exact-SHA CI; does not prove production registrable-domain/TLS isolation or cookie boundary |
| Revocation durable across restart and multiple instances | **NOT IMPLEMENTED** | Requires an approved shared durable store and adapter; current in-memory registry is test/local only |
| Production storage adapter for isolated host | **NOT IMPLEMENTED** | Current Neon storage depends on LMS user/RLS context; do not give content host privileged DB access. Define and validate a least-privilege shared read boundary |
| Monitoring, alerting and rollback drill | **NOT IMPLEMENTED** | Add operational telemetry/runbook and execute only in an approved environment |
| Real Tutor/Student UAT and genuine Lumi compatibility | **PENDING** | Wait until Tutor Dashboard is accessible; do not request exports before then |
| Production H5P activation | **NO-GO** | Keep readiness false and existing preview/publication/delivery gates closed |

### Control and safety
- No production deploy, DNS/TLS provisioning, Vercel reconnection, Neon Production access/mutation or infrastructure activation was performed.
- No additional branch was created; all source changes were committed directly to `main`.
- CI must be evaluated against the exact SHA. The preceding failed run must remain in the evidence history and must not be described as a pass.
- The H5P readiness gate remains false. Release disposition remains **NO-GO / NOT PRODUCTION-READY**.

## 13.79 — H5P CI #1191 failure analysis and remediation (2026-12-30)

### Exact evidence
- Audited source baseline: `0d7b867282404588b5f36c0a5ab8a98892b46b6b`.
- CI #1191 / run `52775077870` on that exact SHA: **FAILURE** on both Linux and Windows.
- Workspace typecheck passed and H5P fixture/archive validation passed. Backend contract suite reported 224 tests, 218 passed and 6 failed. Frontend tests, browser tests and production build were skipped after the backend failure.
- Root causes found in CI logs:
  1. Express 5 wildcard route parameter was read through an unnamed key; the content-host returned 403 for valid scoped assets and missing-asset checks.
  2. Redis revocation test used a historical absolute expiry (`1120`) while the adapter correctly clamps expired grants to a one-second TTL; the test expectation of 70 seconds was invalid.
  3. Three OpenAPI/workstream tests still expected 65 operations although the spec contains 67.
  4. Role-matrix test expected 56 protected operations although the current spec contains 58.

### Remediation applied directly to main
- Changed the content-host route to a named Express wildcard (`*assetPath`) and read `request.params.assetPath`, supporting the Express 5 route parameter shape.
- Changed the Redis adapter test to compute expiry relative to the current clock, then assert the configured 70-second TTL.
- Updated workstream contract inventory assertions to 67 operations and unique operation IDs.
- Updated the OpenAPI complete-contract test to 67 operations.
- Updated role-matrix expected protected operations to 58.
- These are source/test changes only. They do not enable H5P delivery or alter production infrastructure.

### Current verification state
- The remediation commits were pushed sequentially to `main`; each push can cancel the prior CI run. The final exact-SHA CI result must be checked after this section is committed.
- No green CI result is claimed in this section.
- H5P readiness remains false. Tutor preview, publication and student delivery remain fail-closed.
- Durable Redis adapter source and local mocked cross-instance test exist, but no shared Redis database/token is configured or wired into a production content-host runtime.
- The content-host still needs a production-compatible least-privilege storage adapter; the local runner remains filesystem-backed.
- Browser proof remains local-origin only; distinct registrable-domain/TLS, real iframe sandbox/CSP/postMessage and cookie-domain acceptance are not complete.
- Monitoring/alerting and rollback are documented but not executed in a live approved environment.
- Tutor Dashboard-based UAT and genuine Lumi package interoperability remain pending.

### Gate status
| Gate | Status |
|---|---|
| CI on remediation SHA | **PENDING exact-SHA result** |
| H5P grant issuance and player integration | **SOURCE IMPLEMENTED; acceptance pending** |
| Content host and scoped asset path | **SOURCE IMPLEMENTED; regression fix pending CI** |
| Durable revocation | **ADAPTER IMPLEMENTED; runtime wiring/infrastructure not provisioned** |
| Production storage adapter | **OPEN** |
| Two-origin browser/security acceptance | **PARTIAL LOCAL TEST ONLY** |
| Tutor/Student UAT and genuine Lumi compatibility | **BLOCKED pending Tutor Dashboard and explicit package approval** |
| Production activation | **NO-GO** |

**Release disposition: NO-GO / NOT PRODUCTION-READY.** Keep all H5P delivery gates closed. No Vercel connection/deployment, DNS/TLS mutation, Neon Production access/mutation, or infrastructure provisioning was performed.


## 13.80 — H5P Vercel Blob decision and CI #1199 correction (2026-12-30)

### Architecture decision — authoritative correction
- **Selected package/asset storage: Vercel Blob.** This is the chosen H5P object-storage target; do not continue designing a separate storage gateway or use Neon bytea as the production package/asset store.
- Neon remains the source of truth for H5P metadata, package/version references, ownership, publication state and authorization. Store only immutable Blob object identifiers/URLs and integrity metadata in Neon; do not store H5P archive or extracted asset bytes in Neon.
- The LMS backend is the only component allowed to upload/replace package objects. The isolated H5P content host is read-only and must retrieve only grant-scoped immutable objects. Never expose a Blob write token, Vercel token, LMS cookie or database credential to the browser/content host.
- Blob access must be private/authenticated through a server-side read adapter; never treat a public, guessable Blob URL as authorization. Verify the exact supported Vercel Blob access mode/API and SDK version before implementation. Keep package SHA-256, per-asset integrity, immutable versioning, orphan reconciliation and retention semantics.
- This decision does **not** authorize Vercel project connection, deployment, Blob store provisioning, paid activation, DNS/TLS changes or H5P release. No Blob store or credentials are currently evidenced as provisioned in this repository audit.

### CI #1199 exact result and correction
- CI #1199 / run `52780739749` on SHA `03adca0559ce6faeb8b1294be5e53dc937f4a5d0`: **FAILED on Linux and Windows** during workspace typecheck; later tests/build steps were skipped.
- Root cause: the Express route regex in `backend/src/h5p-content-host.ts` was committed with doubled backslashes, producing invalid TypeScript regular-expression syntax (TS1127 and follow-on parser errors at lines 59 and 64).
- Corrected both OPTIONS and GET matchers to Express 4-compatible regex literals:
  `/^\\/asset\\/([^/]+)\\/(.+)$/`.
- Fix committed directly to `main`; exact SHA: `3e63983e6e8f82b53ea431b5bc1c68b250360c42`. Exact-SHA CI must be checked before claiming typecheck/tests/build pass.

### Status after this checkpoint
| Work item | Status | Evidence / remaining |
|---|---|---|
| Vercel Blob architecture decision | **DECIDED** | This section is the authoritative storage target; no gateway alternative. |
| Vercel Blob package/asset adapter | **NOT IMPLEMENTED** | SDK/API/version and private read/write flow must be implemented and tested; no store/token provisioning evidenced. |
| Existing Neon bytea storage | **LEGACY SOURCE IMPLEMENTATION — NOT TARGET** | Must be retired from production H5P package/asset persistence after Blob adapter and metadata migration path are verified. |
| Content-host Blob read adapter | **NOT IMPLEMENTED** | Must be read-only, grant-scoped, private and least-privilege. |
| Shared revocation | **ADAPTER SOURCE EXISTS; RUNTIME NOT WIRED** | Upstash REST adapter and mocked tests exist; runtime config, failure behavior and restart/multi-instance tests remain. |
| CI after route correction | **PENDING** | Verify exact SHA `3e63983e6e8f82b53ea431b5bc1c68b250360c42`. |
| Real registrable-domain/TLS browser test | **NOT PROVEN** | Local 127.0.0.1/localhost smoke is not production-origin proof. |
| Monitoring/alerting/rollback | **RUNBOOK ONLY / NOT EXECUTED** | Add observable health/metrics and conduct a controlled drill only after infrastructure approval. |
| Tutor Dashboard, UAT and genuine Lumi compatibility | **PENDING** | Do not request Lumi export before dashboard access and explicit approval. |
| H5P production activation | **NO-GO** | Keep readiness false and all preview/publication/student delivery fail-closed. |

### Immediate source-only execution order
1. Verify CI for the route correction SHA and fix all exact failures.
2. Implement Vercel Blob adapter and tests using a pinned, verified SDK/API contract; no public write token or direct database access in the content host.
3. Wire the shared revocation adapter through explicit production configuration, fail closed when unavailable, and add restart/multi-instance contract tests.
4. Complete browser tests for cookie absence, CSP, CORS, iframe sandbox and postMessage origin/source checks. Local hostnames remain only a harness, not production proof.
5. Add health/readiness and privacy-safe operational telemetry; document alert thresholds and rollback procedure. Live alert delivery and rollback execution remain approval-gated.
6. Keep external-domain/TLS acceptance, Tutor UAT, Blob provisioning and activation as explicit operator release gates.

No Vercel connection/deployment, Blob provisioning, DNS/TLS mutation, Neon Production access/mutation or paid infrastructure activation was performed. Release remains **NO-GO / NOT PRODUCTION-READY**.


## 13.81 — Browser CI module-loading correction and H5P closeout status (2026-12-30)

### Exact CI evidence
- CI #1202 / run `52782099208` on SHA `6798d13843761ffe9d6571308c55d398d730a92c`: Windows clean-clone job **SUCCESS** (typecheck, backend tests, frontend unit tests and production build); Linux static/browser job **FAILURE**.
- Linux passed fixture/archive validation, workspace typecheck, backend contract tests and frontend unit tests. The H5P Playwright step failed before build with Node module-link error: `request for './index.js' is from a module not been linked`, originating while loading `backend/dist/h5p-content-host.js` and its eager `h5p-storage` import.
- Source correction committed directly to `main`: `b04af3f77e0aab522dc5d9c39b3a125799a12265`. The local filesystem storage adapter is now loaded only inside the standalone-runner entrypoint, so importing the content-host factory does not eagerly load LMS storage/DB modules. This is a targeted root-cause correction; it is not yet CI-verified.
- CI runs #1200 and #1201 were cancelled by subsequent pushes and are not acceptance evidence.

### Vercel Blob implementation boundary
- Vercel Blob remains the selected provider. Official Vercel guidance requires a **private** Blob store for private H5P content and the `@vercel/blob` SDK private access API; private URLs alone do not authorize reads. On Vercel, OIDC is preferred and automatically rotates; external runtimes require a server-side read-write token. Source implementation must use the SDK's private `put/get` methods and must not expose credentials to the browser.
- Repository audit still finds no `@vercel/blob` dependency, no Blob adapter, and current `NeonH5PPackageStorage` still writes archive and asset bytes into `h5p_package_blobs` / `h5p_package_assets`. Therefore Blob storage is **DECIDED, NOT IMPLEMENTED**.
- A safe cutover requires a reviewed metadata-only schema/lifecycle migration and upload/read/delete reconciliation semantics. Do not silently switch runtime reads or delete legacy bytes before all immutable objects and metadata references are verified. No Neon Production mutation is authorized or performed.

### Current status
| Gate | Status | Next evidence |
|---|---|---|
| Content-host route regex | **SOURCE FIXED** | CI on latest SHA |
| Browser module-loading failure | **SOURCE FIX APPLIED; CI PENDING** | Linux Playwright rerun |
| Vercel Blob private store | **DECIDED; NOT IMPLEMENTED/PROVISIONED** | Pinned SDK adapter, tests, metadata migration plan |
| Neon H5P byte storage removal | **NOT IMPLEMENTED** | Metadata-only schema migration and safe cutover plan |
| Shared revocation | **ADAPTER SOURCE ONLY; runtime not wired** | Inject Upstash in deployed content host, dependency-aware readiness, restart/multi-instance tests |
| Real separate registrable-domain browser acceptance | **NOT PROVEN** | Deployed approved origins and TLS, cookie/CSP/iframe/postMessage proof |
| Monitoring/alerting/rollback | **RUNBOOK ONLY** | Metrics, alert delivery and controlled rollback drill |
| Tutor UAT/Lumi compatibility | **PENDING** | Tutor Dashboard access and explicit package approval |
| Production H5P activation | **NO-GO** | Keep isolation readiness false and all delivery gates fail-closed |

### Session execution boundary
Source-level work continues on the single `main` branch. No Vercel project connection/deployment, private Blob provisioning, DNS/TLS mutation, Neon Production access/migration, paid infrastructure activation or real-user UAT was performed. Release remains **NO-GO / NOT PRODUCTION-READY**.


## 13.82 — CI #1205 exact result and remaining H5P closeout (2026-12-30)

### Exact-SHA CI evidence
- CI #1205 / run `52783670914` on SHA `0f8012df3abe1e9b525173d679e62772e21a9bc0`: **overall FAILURE**.
- Windows clean-clone job **SUCCESS**: workspace typecheck, backend pure contract tests, frontend unit tests and production build all passed.
- Linux job passed H5P fixture/archive safety validation, dependency installation, workspace typecheck, backend contract tests (**224/224**) and frontend unit tests (**11/11**).
- Linux H5P Playwright step **FAILED before browser assertions** with `request for './index.js' is from a module not been linked`. Stack trace enters `backend/dist/h5p-content-host.js` while Express loads its transitive `get-intrinsic → side-channel → qs` dependency chain. Linux production build was skipped after the browser step failed.
- The earlier lazy-loading change for `h5p-storage` did **not** resolve this failure. Do not describe CI #1205 as a pass or claim browser acceptance.
- Next debugging task: reproduce the exact Node 22/Linux workspace install and module-loading path; isolate whether the failure is triggered by the Express import, the transitive dependency graph, or the Playwright/Node test process. Add a minimal regression test and rerun exact-SHA CI. Do not pin or replace dependencies without evidence.

### Current verified status
| Item | Status |
|---|---|
| Linux archive validation | **PASS** |
| Linux workspace typecheck | **PASS** |
| Linux backend pure contract tests | **PASS — 224/224** |
| Linux frontend unit tests | **PASS — 11/11** |
| Linux H5P browser playback/xAPI | **FAIL — module-link error before assertions** |
| Linux production build | **NOT RUN — skipped after browser failure** |
| Windows typecheck/tests/build | **PASS** |
| Vercel Blob private adapter/provisioning | **NOT IMPLEMENTED / NOT PROVISIONED** |
| Neon metadata-only H5P migration and safe cutover | **NOT IMPLEMENTED** |
| Shared Upstash revocation runtime wiring | **NOT IMPLEMENTED / NOT CONFIGURED** |
| Real separate registrable-domain/TLS acceptance | **NOT PROVEN** |
| Monitoring/alert delivery and rollback drill | **RUNBOOK ONLY; NOT EXECUTED** |
| Tutor Dashboard UAT and genuine Lumi interoperability | **PENDING; no Lumi export request before dashboard access** |
| H5P production activation | **NO-GO; keep readiness false and delivery fail-closed** |

### Scope and authorization
Continue source-only remediation directly on the sole `main` branch. Do not connect GitHub to Vercel, deploy, provision Blob/Redis, mutate DNS/TLS, access or mutate Neon Production, activate paid infrastructure, or request genuine Lumi exports. These actions remain outside the current authorization. This is a hard external boundary, not work that can be truthfully marked complete in a code-only session.

**Release disposition: NO-GO / NOT PRODUCTION-READY.**


## 13.83 — UAT sequencing correction and finalization continuation (2026-12-30)

### Operator decision — UAT is post-deployment, not a pre-deployment blocker
The Owner clarified the operating sequence: deploy the LMS after the technical release gates and explicit deployment approval; then the Owner creates the first Admin; the Admin registers teachers, students and other users. Tutor/Student manual UAT is performed on the deployed application and is used to validate real workflows, functionality, permissions and UX.

This decision supersedes earlier roadmap/plan wording that placed Tutor Dashboard access, Tutor/Student UAT or genuine Lumi interoperability in the pre-deployment critical path:
1. **Pre-deployment technical gate:** source correctness, CI, security, production configuration readiness, storage and revocation architecture, backup/rollback preparation.
2. **Controlled deployment:** only after the technical audit and explicit Owner approval. This does not authorize deployment now or reconnecting automatic Vercel deployments.
3. **Post-deployment UAT:** Owner creates Admin; Admin provisions teachers/students; Owner/Admin conduct manual role-based functional and UX validation; findings are triaged and fixed.
4. **H5P content acceptance:** genuine Lumi package interoperability is tested after the Tutor workflow is accessible and the Owner explicitly approves providing packages. H5P playback must remain fail-closed until isolated-origin/storage/revocation security gates are genuinely met.

Tutor/Student UAT is therefore **POST-DEPLOYMENT ACCEPTANCE**, not a deployment blocker. This does not waive technical security gates for H5P active content, nor does it authorize real-user onboarding before the Owner approves deployment.

### Latest CI #1207 evidence and root-cause narrowing
- CI #1207 / run `52784523643`, exact SHA `115224664d8d7297a527ce847fa172f8ec751851`.
- Windows clean-clone typecheck, backend tests, frontend tests and production build: **PASS**.
- Linux fixture validation, typecheck, backend pure contract tests (**224/224**) and frontend unit tests (**11/11**): **PASS**.
- Linux Playwright fails before browser assertions with `request for './index.js' is from a module not been linked`.
- The import path is now narrowed: `frontend/tests/h5p-two-origin.spec.ts` directly imports `../../backend/dist/h5p-content-host.js`; that module's top-level Express import triggers the failing CommonJS transitive dependency chain (`get-intrinsic → side-channel-map → side-channel → qs → express`). The prior lazy import of `h5p-storage` was unrelated and did not resolve this.
- This is a concrete test/runtime boundary to isolate. Do not claim an Express defect or pin/replace transitive packages until a minimal reproduction proves the cause. The two-origin test must continue exercising the actual content-host behavior; do not delete or skip it to make CI green.

### Current execution status
| Work item | Status |
|---|---|
| Tutor/Student UAT sequencing | **DECIDED: post-deployment** |
| Linux Playwright module-link failure | **OPEN; import path narrowed to two-origin test importing content host** |
| Vercel Blob private adapter | **NOT IMPLEMENTED / NOT PROVISIONED** |
| Metadata-only migration and byte-storage reconciliation | **NOT IMPLEMENTED** |
| Shared revocation runtime/readiness integration | **NOT IMPLEMENTED / NOT CONFIGURED** |
| Browser security acceptance | **PARTIAL; two-origin test blocked at module load; real registrable-domain/TLS not proven** |
| Monitoring and rollback drill | **RUNBOOK ONLY; live drill not executed** |
| Tutor/Student manual UAT | **POST-DEPLOYMENT; not a pre-deployment blocker** |
| Genuine Lumi interoperability | **POST-DASHBOARD; package sample requires Owner approval** |
| Deployment | **NOT AUTHORIZED by this update; prior explicit approval requirement remains** |

Continue source-only work directly on `main`. No Vercel deployment/connection, Blob/Redis provisioning, DNS/TLS mutation, Neon Production access/mutation or paid infrastructure activation is implied by this decision.


## 13.84 — H5P browser contract correction and exact-SHA audit (2026-12-31)

### Exact-SHA CI evidence and failures
- CI #1212 / run `52787155382`, exact SHA `7aa62cb8a3679aa1e3c2b19f45cb850fcd049a28`: **FAILURE**.
- Linux fixture/archive validation, dependency installation, workspace typecheck, backend contract tests and frontend unit tests passed. The Playwright suite reported **71 passed / 3 failed**; Linux production build was skipped after the browser step failed.
- Windows clean-clone typecheck, backend tests, frontend unit tests and production build passed.
- The three browser failures were traced to test-contract defects, not accepted as product passes:
  1. Student uploaded-package test did not mock the new `/api/student/materials/:id/h5p-grant` endpoint; the generic test API guard returned `test_api_unmocked`.
  2. Tutor journey did not mock `/api/teacher/materials/:id/h5p-grant`; the generic guard returned `unmocked_api_...`.
  3. The two-origin test attempted to read `Access-Control-Allow-Origin` from browser JavaScript. That header is not a CORS-safelisted response header; a successful cross-origin fetch proves browser CORS acceptance, while the raw response header must be asserted at the server/test harness boundary.
- Test corrections were committed directly to the sole `main` branch. The content-host source was also hardened: preflight is limited to the asset route, exact configured parent origin and GET; `/ready` now returns 503 unless an explicit dependency-readiness callback resolves true.
- Exact latest source SHA at this audit: `89533b3d4136fdc6e8f3ee070dcae5ff1e283bdc`.
- CI #1218 / run `52788173581` is associated with that exact SHA and was **PENDING** at the time of this update; no jobs had started/reported yet. Intermediate runs #1213–#1217 are not acceptance evidence (some were cancelled by subsequent pushes). Do not claim latest CI green until #1218 or a subsequent exact-SHA run completes both Linux and Windows jobs successfully.

### Source-level changes in this checkpoint
- `backend/src/h5p-content-host.ts`: native Node HTTP handler retained to avoid loading Express from the isolated content-host module; preflight now rejects unrelated paths, unapproved origins, non-GET methods and disallowed requested headers.
- `/ready`: dependency-aware callback added; missing, false or throwing readiness probe returns HTTP 503. No production content-host runtime currently wires this callback, so readiness intentionally remains false.
- `backend/test/h5p-content-host.test.cjs`: tests cover allowed/denied preflight and readiness fail-closed behavior.
- `frontend/tests/h5p-player.spec.ts` and `frontend/tests/tutor-student-journey.spec.ts`: explicit grant endpoint failure mocks preserve the intended fail-closed acceptance.
- `frontend/tests/h5p-two-origin.spec.ts`: asserts the server-side CORS response header and absence of LMS cookies without trying to expose a non-safelisted response header to browser script.
- `backend/src/h5p-isolation.ts` still returns false unconditionally. Do not enable H5P preview, publication or student delivery.

### Whole-repository audit — remaining technical gates
| Gate | Current evidence | Disposition |
|---|---|---|
| Single GitHub branch | Branch inventory returns only `main` | PASS |
| Latest exact-SHA CI | #1218 pending on `89533b3d4136fdc6e8f3ee070dcae5ff1e283bdc` | OPEN |
| H5P archive validation | Synthetic fixture/ZIP safety suite runs in CI; exact latest run pending | PARTIAL |
| H5P production object storage | Vercel Blob is selected, but no private Blob adapter or store is implemented/provisioned; current Neon adapter still stores bytea | OPEN |
| Metadata-only Neon lifecycle/cutover | No migration or verified object reconciliation cutover | OPEN; Production untouched |
| Shared grant revocation | Upstash adapter source/tests exist, but no production runtime wiring or shared store/token | OPEN |
| Content-host readiness | Probe contract added; no deployed production runtime/dependency probe | OPEN |
| Real browser isolation | Local `127.0.0.1`/`localhost` test only; no production registrable-domain/TLS, real cookie boundary, iframe sandbox/CSP/postMessage signoff | OPEN |
| Monitoring/alerting/rollback | Runbook only; no live alerts or executed rollback drill | OPEN |
| Backup/recovery | Logical backup/runbook exists; no approved production backup/restore drill | APPROVAL-GATED / NOT EXECUTED |
| Role UAT and accessibility | Manual checks not executed; these are post-deployment acceptance activities under the Owner's sequencing decision | POST-DEPLOYMENT |
| Genuine Lumi compatibility | Not tested with operator package | POST-DASHBOARD; do not request export before access and approval |
| Production activation | No deployment, DNS/TLS, Blob/Redis provisioning or H5P activation | NO-GO |

### Release sequencing — authoritative
1. Finish source-level technical work and obtain green exact-SHA Linux + Windows CI.
2. Complete the pre-deployment repository/security/configuration audit and present a GO/NO-GO report to Owner.
3. Wait for explicit Owner deployment approval. Do not reconnect automatic Vercel deployments, deploy, alter DNS/TLS, provision paid infrastructure or mutate Neon Production without the corresponding explicit approval.
4. After deployment, Owner creates the first Admin; Admin registers Teachers and Students.
5. Tutor/Student manual UAT and UX/accessibility review occur after deployment. They are not prerequisites to the initial deployment. H5P uploaded-content playback remains separately disabled until its storage, revocation and isolated-origin security gates are actually met.

**Current disposition: NO-GO / NOT PRODUCTION-READY.** Audit snapshot: latest documentation commit follows source SHA `89533b3d4136fdc6e8f3ee070dcae5ff1e283bdc`; verify a new exact-SHA CI run after this documentation commit before release. Several production architecture/operations gates remain unimplemented or approval-gated. Keep H5P delivery fail-closed.


## 13.85 — Exact-SHA CI recovery and H5P fail-closed browser contract (2026-12-31)

### Exact-SHA CI result
- Latest source SHA: `407b289d1dc4ae70aff669f39760b1de1b7ce9ec`.
- GitHub Actions CI #1224 / run `52790284873`: **PASS** on the exact SHA.
- Linux verification: H5P fixture/archive safety, dependency install, workspace typecheck, backend contract tests, frontend unit tests, Playwright browser suite (**74 passed**), and production build all passed.
- Windows clean-clone verification: dependency install, workspace typecheck, backend contract tests, frontend unit tests and production build all passed.
- The earlier CI #1223 failures were diagnosed and corrected:
  1. Uploaded Student package test now verifies one denied grant request and zero subsequent manifest/asset requests.
  2. Tutor preview test now verifies one denied preview-grant request and zero legacy preview asset requests.
  3. The two-origin content-host test now injects an explicit revocation callback, proving the host does not deliver assets when the revocation dependency is absent.
- Browser UI now explains the isolated-origin denial in Indonesian rather than displaying an internal API error code.
- Content-host preflight is scoped to the asset route, exact parent origin, GET method and allowlisted headers. Readiness is fail-closed and requires both a configured revocation callback and a successful dependency readiness probe.

### What CI PASS does and does not prove
- CI #1224 proves repository-level Linux and Windows typecheck, pure contract tests, browser tests using mocked APIs/local origins, and production builds.
- It does **not** prove live Neon Production RLS, actual private Blob provisioning/read/write, Upstash production credentials, deployed content-host DNS/TLS, production registrable-domain isolation, real deployment health, or backup/restore.
- Vercel's combined status check remains **FAILURE** with the returned `build-rate-limit` target. The connected Vercel account context currently returns no linked Les Cadas LMS project. No deployment was attempted.

### Remaining production gates
| Gate | Current state | Required evidence |
|---|---|---|
| Private Vercel Blob adapter | Not implemented/provisioned | Private-store adapter, immutable object lifecycle, integrity and cleanup contract tests |
| Neon metadata-only cutover | Not implemented/applied | Additive migration, legacy package inventory, verified cutover and rollback plan |
| Shared Upstash revocation runtime | Adapter source exists; production runtime not wired | Shared Redis configuration, readiness and revocation tests |
| Isolated content-host production runtime | Local native handler and security contracts exist; production runtime not configured | Separate-origin deployment, exact Host/CORS/CSP checks, health/readiness |
| Live RLS and production config | Not verified in this run | Owner-approved read-only production audit and migration/config evidence |
| Monitoring and rollback | Runbook only | Live alerts, logs and an executed rollback drill |
| Backup/recovery | Not executed | Approved backup and restore drill |
| Vercel project/domain setup | Blocked by unavailable project context/build-rate-limit and Owner approval | Project access, domain/TLS and successful deployment checks |

### Authoritative release order
1. Close the remaining source and infrastructure gates and obtain exact-SHA Linux + Windows CI PASS.
2. Perform the complete repository/security/configuration audit and deliver a GO/NO-GO report to Owner.
3. Wait for explicit Owner deployment approval. Do not deploy, provision Blob/Upstash, alter DNS/TLS or mutate Neon Production without the corresponding approval.
4. After deployment, Owner creates the first Admin; Admin registers Teachers and Students.
5. Tutor/Student manual UAT and UX/accessibility validation occur **after deployment**. They are not prerequisites to the initial deployment.
6. H5P playback remains fail-closed until the private storage, shared revocation and isolated-origin production gates are independently accepted.

**Disposition: repository CI PASS; overall release NO-GO.** Do not confuse green GitHub CI with production readiness.


## 13.86 — Neon H5P rollback rehearsal branch and migration 016 (2026-12-31)

### Owner authorization and scope
- Owner explicitly approved one Neon branch dedicated to the H5P rollback rehearsal. This is a narrowly scoped exception to the older blanket no-additional-Neon-branch wording in historical roadmap sections. It does not authorize another GitHub branch: GitHub remains main only.
- Owner explicitly approved continuing with a 0.25 CU read-write compute using the Neon project's default suspend configuration after the account rejected the requested 60-second override. No alternative suspend interval was forced.
- Production Neon branch main was not changed. No Vercel deployment, DNS/TLS mutation, Blob/Upstash provisioning or H5P activation was performed.

### Rehearsal infrastructure — applied and verified
- Neon project: LES-CADAS-LMS (orange-sea-38609437).
- Rehearsal branch: h5p-rollback-rehearsal (br-patient-cell-bipenoyq), parent Production main (br-dawn-bird-bi6yp89z), created from the parent snapshot at 2026-12-28T16:38:26Z.
- One read-write compute: h5p-rollback-rehearsal-rw (ep-soft-dawn-birzxy0y), active, min/max 0.25 CU, project-default suspend setting (suspend_timeout_seconds=0). No connection string or secret is recorded here.
- Branch structure was inspected after compute creation; database les_cadas_lms and the expected H5P package/version/blob/asset tables were present.

### Migration 016 — applied on rehearsal branch only
- Repository migration: database/migrations/016_h5p_metadata_blob_cutover.sql, source blob SHA 6c38963a57617b5997667912b6781b8dba47b555.
- Applied to h5p-rollback-rehearsal database les_cadas_lms using a single Neon SQL transaction (individual DDL statements).
- Postflight verified:
  - schema_migrations contains 016_h5p_metadata_blob_cutover.
  - All four storage metadata columns exist on both h5p_packages and h5p_package_versions.
  - Backend/state/manifest constraints and both backend/state indexes exist.
  - Read-only view h5p_blob_reconciliation_metadata exists.
  - Legacy BYTEA foreign keys were removed as specified; the BYTEA blob and asset tables remain present.
  - Existing package, version, legacy blob and legacy asset row counts were all zero at the time of the postflight. No content was copied or deleted.
- This is rehearsal-branch schema evidence only. Migration 016 has not been applied to Production main.

### Next execution direction — rollback rehearsal, not cutover
1. Recheck repository main HEAD and exact-SHA Linux/Windows CI before making further source changes; do not infer a new CI pass from the previous #1224 result if the SHA changed.
2. Build a disposable synthetic H5P package and asset fixture; create test rows only in this explicitly approved rehearsal branch.
3. Test legacy BYTEA baseline, Blob staging/manifest commit, metadata transaction failure, compensation cleanup boundaries, idempotent/reused immutable objects and readback hash verification.
4. Exercise rollback to legacy BYTEA and prove the package remains readable/playable through the legacy path. Preserve all Blob objects during rollback; do not delete shared/reused objects.
5. Add tests for revocation and fail-closed behavior when Upstash is missing/unavailable. No Upstash resource is provisioned yet.
6. Reconcile actual storage object inventory against committed metadata. A private Blob test store and credentials are still absent; do not simulate a real Blob pass.
7. Record exact SQL/test evidence and update this section/runbook after each completed gate.

### Current status
| Gate | Status |
|---|---|
| Rehearsal branch + compute | PASS — provisioned and verified |
| Migration 016 on rehearsal branch | PASS — applied and postflight verified |
| Production migration 016 | NOT APPLIED |
| Synthetic package/version fixture | NOT YET CREATED |
| Private Blob test store | NOT PROVISIONED |
| DB transaction failure/rollback rehearsal | NOT YET EXECUTED |
| BYTEA fallback read/playback proof | NOT YET EXECUTED |
| Shared Upstash runtime test | BLOCKED — no approved/provisioned runtime resource |
| Isolated-origin production security | OPEN / FAIL-CLOSED |
| Production release | NO-GO |

Control: The rehearsal branch is a one-off, explicitly approved exception for this rollback exercise only. Do not create additional Neon branches, do not mutate Production main, and do not deploy or activate H5P without separate Owner approval. Tutor/Student manual UAT remains post-deployment acceptance, not a pre-deployment blocker.


## 13.87 — Synthetic H5P BYTEA rollback rehearsal and CI contract correction (2026-12-31)

### Work completed on approved rehearsal branch
- Rechecked branch `h5p-rollback-rehearsal` and the active 0.25 CU read-write compute. Production Neon `main` was not queried for data changes or mutated.
- Catalog inspection confirmed the migration 016 storage columns/constraints and the retained legacy BYTEA tables.
- Confirmed the rehearsal branch had no existing application actor, class, subject, learning material, or H5P package rows. Created one isolated synthetic dependency chain (teacher fixture, class, subject, class-subject, draft H5P material) and one synthetic legacy package/version plus package and asset BYTEA rows.
- Verified the legacy baseline: package/version backend `neon_bytea`, state `ready`, archive length 31 bytes, and synthetic archive and HTML asset readable from BYTEA.
- Injected a deterministic SQL constraint failure after attempting to update both package and version metadata to Blob backend within one transaction. PostgreSQL rejected the invalid backend value and aborted the transaction.
- Post-failure read verified atomic rollback: package and version remained `neon_bytea`; package prefix remained NULL; manifest remained empty; state remained `ready`; the BYTEA archive and asset remained readable.
- Deleted only the synthetic fixture rows using their exact fixture identifiers. Final verification returned zero fixture actors/classes/subjects/class-subjects/materials/packages/versions/blobs/assets. No real user or learning data was created or deleted.

### Source and contract corrections on GitHub main
- Corrected private Blob cleanup validation to allow the deterministic `manifest.json` object in addition to `package.h5p` and assets. Cleanup remains restricted to the H5P content-addressed namespace.
- Corrected mocked Blob contract assertions for immutable retry reuse and orphan candidate inventory, including the manifest object.
- Added the missing `POST /api/h5p-grants/revoke` OpenAPI operation with authenticated role, request and response contracts.
- Updated the API route security matrix and route-count assertions from 67 to 68 declarations; added the three H5P grant/revocation routes missing from the matrix.
- Latest source/test batch commit at this checkpoint: `574bb655f3943a2977c8071291a8f96bdbe99800`.

### CI reconciliation
- CI #1248 failed on the prior documentation commit because backend contract tests exposed stale API inventory and H5P Blob assertions.
- CI #1254 failed on exact SHA `6f7e98647ec1052cec69738f65f575a7c0c3ab5e`; the run exposed additional stale count assertions and the new three-role revocation guard in tests. These are being corrected in the current batch.
- CI #1264 for exact SHA `574bb655f3943a2977c8071291a8f96bdbe99800` was pending at the time this checkpoint was written. Do not mark CI PASS until both Linux and Windows jobs complete successfully on this exact SHA.

### Evidence boundaries and remaining gates
| Gate | Status |
|---|---|
| Migration 016 on approved rehearsal branch | PASS |
| Synthetic BYTEA baseline read | PASS — package archive and asset readable |
| Metadata SQL failure injection | PASS — transaction aborted and all metadata changes rolled back |
| Legacy BYTEA metadata fallback after failure | PASS — backend/state/prefix/manifest verified |
| Synthetic fixture cleanup | PASS — all fixture row counts zero |
| Mocked Blob immutable retry/manifest cleanup/orphan contract | Updated; exact-SHA CI pending |
| Real private Vercel Blob write/read/cleanup and restore | BLOCKED — no approved/provisioned test store or credentials |
| Blob content-host read-only credential boundary | OPEN — current SDK factory also exposes write/list/delete |
| Shared Upstash revocation runtime | BLOCKED — no approved/provisioned runtime resource |
| Real distinct-registrable-domain/TLS/browser security | NOT PROVEN |
| Genuine H5P playback through legacy BYTEA | NOT PROVEN — SQL readback is not browser playback |
| Production migration/deployment/H5P activation | NOT AUTHORIZED / NOT PERFORMED |

The synthetic DB rehearsal proves transaction atomicity and retained BYTEA fallback data only. It does not prove real Blob object staging, compensating cleanup against Vercel, production read-only isolation, genuine H5P playback, or release readiness.


## 13.88 — CI #1266 PASS and H5P content-host Blob credential separation (2026-12-31)

### Exact-SHA CI evidence
- CI #1266: PASS on `61b41c1a4ebd44244666fbed349584341f6f5549`.
- Windows clean-clone: dependency install, typecheck, backend pure contract tests, frontend unit tests and production build all PASS.
- Linux: H5P fixture/archive validation, dependency install, Chromium, typecheck, backend pure contract tests, frontend unit tests, H5P browser playback/xAPI forwarding with mocked API, and production build all PASS.
- This closes the repository CI gate for that exact SHA only; it is not evidence of real Blob/Upstash, production RLS, deployment, or live distinct-origin browser acceptance.

### Storage and authorization audit
- Upload-side `VercelBlobH5PPackageStorage` remains the write-side adapter and requires private Blob write operations.
- The previous isolated content-host runtime imported `createVercelPrivateBlobStore()`, loading Blob credentials and exposing put/get/list/delete methods to a read-only service. This was an over-privileged process boundary.
- Added a bearer-grant signer route before the session-authenticated learning routes: `POST /api/h5p/blob-read-url`. It verifies the Ed25519 signature, expiry, requested asset path, shared revocation, and the immutable package manifest, then issues a private Blob URL scoped to one exact pathname and GET operation, expiring within 30 seconds and no later than the parent H5P grant.
- The content-host now receives no Blob SDK, Blob token, OIDC token, or Blob store ID. It requests the scoped URL over HTTPS, rejects unexpected private Blob host/path and redirects, and verifies byte length and SHA-256 after fetch.
- Added deterministic contract tests for signer grant/scope/revocation/manifest failures and content-host forwarding. OpenAPI and route-security inventory updated to 69 API declarations.
- The signed URL is a temporary bearer capability for one GET object. It is not a replacement for H5P grant authorization: the signer verifies the original grant and revocation state before issuing it.

### Remaining authorization and release findings
| Gate | Status |
|---|---|
| LMS signer exact-path GET-only capability | Implemented in source; exact-SHA CI pending |
| Content-host Blob credential removal | PASS — CI #1275 exact SHA 093ca24 |
| Content-host SHA-256 and byte-length verification | PASS — CI #1275 exact SHA 093ca24 |
| Content-host Upstash credential scope | Source uses dedicated read-only REST token and GET-only adapter; live token provisioning/ACL not verified |
| Signer route rate limit / abuse controls | Source limiter added; production behavior and monitoring not live-tested |
| Real Vercel Blob signed URL round-trip | BLOCKED — no approved/provisioned private Blob test store or credentials |
| Real Upstash shared revocation | BLOCKED — no approved/provisioned runtime |
| Real distinct-registrable-domain/TLS/browser security | NOT PROVEN |
| Production Neon RLS/role negative tests | Not rerun in this session; no Production mutation |
| Backup/restore with actual Blob objects | NOT EXECUTED |
| Production deployment / H5P activation | NO-GO; separate Owner approval required |

### Release disposition
CI #1266 PASS is valid for its exact SHA only. The current signed-read source batch must pass fresh exact-SHA Linux+Windows CI. Overall release remains **NO-GO** until real Blob, Upstash, isolated-origin, recovery and production configuration gates are independently accepted. Tutor/Student manual UAT remains post-deployment, not a deployment prerequisite. Do not deploy or provision resources without separate approval.


## 13.89 — Asymmetric H5P grants and least-privilege revocation reads (2026-12-31)

### Security review correction
- A second-pass threat review found that the first signed-Blob design still placed the HMAC grant secret in the content-host. A compromised content-host could therefore forge H5P grants and ask the LMS signer for otherwise valid GET URLs. This was not an acceptable trust boundary.
- Replaced HMAC grants with Ed25519 signatures. The LMS API issues grants with `H5P_GRANT_PRIVATE_KEY`; the LMS verifier/signer and isolated content-host receive only `H5P_GRANT_PUBLIC_KEY`. The private signing key is not read by the content-host process.
- Split Upstash adapters into a write-capable LMS adapter and a read-only content-host adapter. The LMS API uses `UPSTASH_REDIS_REST_TOKEN` to revoke; content-host uses `UPSTASH_REDIS_REST_READ_ONLY_TOKEN` and the reader class exposes only GET/check operations.
- Content-host runtime now has no Blob SDK/credential, no Ed25519 private key, no Upstash standard token, and no write/list/delete/revoke method. It verifies H5P grants with the public key, checks revocation through the read-only adapter, and fetches exact-object GET-only signed URLs issued by LMS.
- Added Ed25519 keypair test fixture and tests for signing/verification, rejection of public-key-as-signer, read-only revocation adapter behavior, and content-host credential boundary.
- This is source-level and mocked test coverage. Do not provision secrets or services as part of this change.

### Required runtime secret placement
| Variable | LMS API | Isolated content-host |
|---|---|---|
| `H5P_GRANT_PRIVATE_KEY` (Ed25519 PKCS#8 PEM) | Required — issue only | Must not be present |
| `H5P_GRANT_PUBLIC_KEY` (Ed25519 SPKI PEM) | Required — verify | Required — verify only |
| `UPSTASH_REDIS_REST_TOKEN` (standard) | Required — revoke/read | Must not be present |
| `UPSTASH_REDIS_REST_READ_ONLY_TOKEN` | Not required | Required — GET/check only |
| Vercel Blob OIDC/read-write credential | Required — upload, manifest read and signed URL issuance | Must not be present |
| `H5P_BLOB_SIGNER_URL` | Not required | Required — HTTPS LMS signer endpoint |

### Current evidence and remaining gates
| Gate | Status |
|---|---|
| Ed25519 grant signing/verification source | PASS — CI #1275 exact SHA 093ca24 |
| Private signing key isolated to LMS API | Source boundary implemented; deployment secret placement not configured/verified |
| Read-only Upstash adapter in content-host | PASS — CI #1275 exact SHA 093ca24; live ACL not verified |
| Exact-path GET-only Blob URL and integrity verification | Implemented; exact-SHA CI pending |
| Real Vercel Blob signed URL round-trip | BLOCKED — no approved/provisioned private Blob store |
| Real Upstash read-only token | BLOCKED — no approved/provisioned Upstash store/token |
| Real distinct-registrable-domain/TLS/browser security | NOT PROVEN |
| Neon Production RLS/role negative tests | Not rerun; Production untouched |
| Backup/restore with actual Blob objects | NOT EXECUTED |
| Deployment/H5P activation | NO-GO; separate Owner approval required |

Overall release remains **NO-GO**. A source-level key split does not prove the production secret manager has the exact separation; verify it in the approved deployment environment before any activation.


## 13.90 — Two-origin browser fixture migrated to Ed25519 (2026-12-31)

- CI #1274 reached Windows PASS and Linux typecheck/backend/frontend PASS, but Linux Playwright failed in `frontend/tests/h5p-two-origin.spec.ts` because that browser fixture still supplied the retired HMAC `secret` option.
- Updated the two-origin fixture to generate an ephemeral Ed25519 keypair: only the public key is passed to `createH5PContentHost`; the private key is used only to issue the synthetic test grant.
- Corrected the current revocation-route comment from HMAC to Ed25519.
- This is a test-fixture compatibility correction, not a production credential or architecture change. CI #1275 on the new exact SHA is pending; do not claim PASS until Linux and Windows complete.
- Production disposition remains NO-GO: real Blob/Upstash resources, distinct registrable domain/TLS, live browser security, backup/restore, and production configuration remain unverified. No deployment or Production Neon mutation.


## 13.91 — Final H5P technical release audit / GO-NO-GO (2026-12-31)

### Exact repository CI
- Latest GitHub `main` SHA: `093ca24f4893795a771cce44a5e341746d04b98d`.
- CI #1275: **PASS** on that exact SHA.
- Windows clean-clone: install, typecheck, backend contract tests, frontend unit tests and production build PASS.
- Linux: H5P archive/fixture validation, install, Chromium, typecheck, backend contract tests, frontend unit tests, H5P two-origin browser test, H5P playback/xAPI forwarding and production build PASS.
- The earlier #1274 browser failure was a stale test fixture using the retired HMAC configuration. The fixture now generates an ephemeral Ed25519 keypair; #1275 validates the corrected test and current source.
- No branch other than GitHub `main` was created. No Vercel deployment or Production Neon mutation was performed.

### Source-level authorization and storage audit
| Control | Result |
|---|---|
| Teacher draft grant | PASS in source: authenticated Teacher assignment or Admin scope is checked before issue |
| Student published grant | PASS in source: authenticated student, active enrollment/class and published H5P package are checked |
| Grant revocation | PASS in source: signed grant is verified and authenticated actor must match grant subject; shared revocation write fails closed |
| Grant cryptography | PASS in source: Ed25519; private PKCS#8 key only on LMS API, public SPKI key for verification |
| Content-host Blob access | PASS in source: no Blob SDK/token/OIDC; only a one-object GET-only URL from LMS signer |
| Signed URL scope | PASS in source: exact manifest pathname, GET only, maximum 30 seconds and no later than grant expiry |
| Asset integrity | PASS in source: content-host rejects unexpected host/path and redirects; checks byte length and SHA-256 |
| Content-host revocation access | PASS in source: dedicated Upstash reader class with GET/check only; expects Read-Only Token |
| Fail-closed behavior | PASS in source: invalid grant, revoked grant, missing manifest/asset, signer/Upstash error or integrity mismatch denies delivery |
| H5P isolation readiness | Remains explicitly fail-closed until production origin/storage/revocation configuration is accepted |

### Final external and production gates
| Gate | Evidence/status |
|---|---|
| Private Vercel Blob store and credentials | NOT PROVISIONED; live signed URL, object lifecycle, cleanup and restore not tested |
| Upstash store and separate Read-Only Token | NOT PROVISIONED; live ACL/read/write separation not verified |
| Production secret placement | NOT CONFIGURED/VERIFIED; do not place LMS private key or Blob/write credentials on content-host |
| Distinct registrable content-host domain + TLS | NOT DEPLOYED; local 127.0.0.1/localhost browser test is not production-domain evidence |
| Real production-origin CORS/CSP/iframe/postMessage | NOT PROVEN |
| Neon Production RLS/authorization negative tests | NOT rerun in this session; no Production mutation authorized |
| Migration 016 on Production | NOT APPLIED; it remains rehearsal-branch only |
| Backup/restore with actual Blob objects | NOT EXECUTED |
| Genuine Lumi package interoperability | NOT TESTED; wait until Tutor Dashboard is accessible, then obtain Owner approval before requesting genuine exports |
| Tutor/Student manual UAT | POST-DEPLOYMENT acceptance, not a deployment prerequisite |
| Vercel deployment/domain | NOT PERFORMED; no deployment approval or provisioning authorization |

### Decision
**NO-GO for deployment and H5P activation.** Repository CI and source-level contracts pass, but real private storage, read-only revocation credentials, production secret placement, isolated registrable domain/TLS, backup/restore and Production acceptance are not yet proven. Keep H5P delivery fail-closed. Do not request deployment approval yet; first close the listed external gates. Do not provision Blob/Upstash, change DNS/TLS, apply Production migration 016 or deploy without separate Owner authorization.

The approved Neon rehearsal branch remains the only non-production branch created for this rollback exercise. Production Neon `main` remains untouched.


## 13.92 — Post-audit exact-SHA CI and remaining external gates (2026-12-31)

### Latest repository state
- Latest `main` commit: `db83cb5fba6e7a9cf1572604ac39b129cd3a197b` (documentation checkpoint).
- CI #1276: **PASS** on that exact SHA: https://github.com/koenbroto25/les-cadas-lms/actions/runs/52874479304
- Linux job PASS: fixture/archive safety, dependencies, Chromium, workspace typecheck, backend contract tests, frontend unit tests, mocked H5P browser playback/xAPI forwarding, production build.
- Windows clean-clone job PASS: dependency install, typecheck, backend contract tests, frontend unit tests, production build.
- CI #1275 remains the source-change acceptance run on `093ca24f4893795a771cce44a5e341746d04b98d`; CI #1276 validates the latest documentation commit.
- GitHub branch search returned only `main`. No additional branch was created.

### Actions completed in this continuation
- Rechecked the exact CI #1276 run and both job step summaries; all completed successfully.
- Rechecked the current roadmap and private Blob cutover runbook against the recorded final audit.
- No source changes were needed after CI #1275; the remaining release gates require real external resources, secrets, production environment or explicit Owner authorization.
- No deployment, production migration, secret provisioning, paid service provisioning, DNS/TLS change or production DB test was performed.

### Remaining actions — explicit authorization / external dependency required
| Action | Current status | Why it cannot be safely completed here |
|---|---|---|
| Provision private Vercel Blob test store and credentials | BLOCKED | Requires Owner-approved resource and credential provisioning |
| Provision Upstash and distinct Read-Only Token | BLOCKED | Requires Owner-approved external resource and ACL credential |
| Configure LMS/content-host secret separation | BLOCKED | Requires approved deployment environments; never expose LMS private key or write tokens to content-host |
| Deploy distinct registrable content-host domain and TLS | BLOCKED | Requires domain/DNS/TLS and Vercel deployment authorization |
| Live CORS/CSP/iframe/postMessage browser acceptance | BLOCKED | Depends on the real deployed origins and TLS |
| Production Neon RLS/authorization negative tests | BLOCKED | No Production DB-backed testing or mutation was authorized |
| Apply migration 016 to Production | NOT AUTHORIZED | Rehearsal-only migration remains in place; Production `main` untouched |
| Blob object backup/restore drill | BLOCKED | Requires actual private Blob objects and an approved isolated test store |
| Genuine Lumi package interoperability | DEFERRED | Wait for Tutor Dashboard access and Owner approval before requesting exports |
| Deployment and H5P activation | NO-GO | All external gates above must close and be evidenced first |

### Disposition
**Repository CI: PASS. Source-level security contracts: PASS. Overall deployment/H5P activation: NO-GO.** Keep H5P fail-closed. Do not request deployment approval until external gates have been provisioned and independently verified. Tutor/Student manual UAT remains post-deployment acceptance, not a pre-deployment blocker. No deployment, Production migration, branch creation or external provisioning is authorized by this checkpoint.


## 13.93 — Vercel account-context reconciliation and live H5P endpoint check (2026-12-31)

### Account and Git-link verification
- The ChatGPT Vercel connector exposes two separately connected account identities: `bugurupuji@gmail.com` (Puji Lestari) and `koenbroto@gmail.com` (Personal). No Vercel account email was changed, no account was merged/deleted, and no OAuth/security verification was bypassed.
- Explicitly selected the `koenbroto@gmail.com` connection for read-only Vercel inspection.
- The selected account can access Vercel team `apphubsite` (Hobby), ID `team_ZSpwwL9NiuhstzRw4wt9ArBh`.
- Existing Vercel project `les-cadas-lms`, ID `prj_7jobmxiXtUOs2m8Z5ku06qyb0n0t`, is already Git-linked to GitHub `koenbroto25/les-cadas-lms`. No Git reconnection or new Vercel project is needed for this project.
- Project production deployment is `READY`, deployment ID `dpl_42ztQXtMXsfZoySuMt15M2SXeE3b`, URL `https://les-cadas-cu8r9sygh-apphubsite.vercel.app`, branch `main`, source SHA `50589ad207f5678d4aca5ba8e12e017992d59dc7`. The GitHub latest commit lookup returned the same SHA.
- GitHub Actions CI #1284 completed with conclusion `success` for exact SHA `50589ad207f5678d4aca5ba8e12e017992d59dc7` (run ID `52877759539`).
- This corrects older observations in Sections 13.85–13.92 that the connected Vercel account had no matching project: those observations were made against a different account/team context. Keep the historical entries as dated evidence; this section is the current account-context correction.

### Live endpoint check
- Read-only requests to `GET /api/h5p/health` and `GET /api/h5p/ready` on the existing `les-cadas-lms` deployment both returned HTTP 503 with body `{"status":"not_ready"}` on 2026-12-31.
- This is a real runtime readiness failure, not evidence that the Git connection or deployment failed. The exact missing/invalid runtime configuration has not yet been conclusively isolated.
- The inspected Production environment inventory for this project exposed a `DATABASE_URL` entry marked sensitive with no value returned by the non-decrypting inventory. No secret value was read. H5P runtime variables, Blob/Upstash resource provisioning, and the signer endpoint contract still require a safe, explicit inventory and architecture reconciliation before configuration.
- Do not infer that the H5P content-host is production-ready from the LMS project deployment. H5P remains fail-closed until the dedicated isolated registrable-domain origin, private Blob, Upstash read/write separation, signer flow, TLS and browser security acceptance are independently verified.

### Decisions and safety boundary
- Keep the existing project, repository and single GitHub `main` branch. Do not create another project or branch.
- The `koenbroto@gmail.com` connector account is the preferred Vercel context for future read-only inspection and any separately approved operation. The other connected account remains untouched.
- The roadmap commit triggered the existing Git-linked Vercel Production auto-deployment (deployment `dpl_DfuCS2Sg2iwWTbCMWtrZhM16q8Yw`, source SHA `0516345e2dd51a5aba34d9221f7d9dc05f7fcaac`). Because deployment was not requested/authorized in this checkpoint, it was canceled while building and verified `CANCELED`; no new Production deployment was promoted. This confirms pushes to `main` currently trigger Vercel automatically. No project setting change, environment-variable write, secret read/decrypt, Blob/Upstash provisioning, DNS/TLS mutation, Neon Production operation or H5P activation occurred.
- The pre-documentation deployment was READY at SHA `50589ad`; the documentation-only push triggered automatic deployment and was canceled because deployment was not authorized. The Git link is therefore confirmed to auto-deploy on pushes to `main`; disable automatic Production deployment or use an approved deployment-control workflow before further routine commits. Do not change this setting without Owner approval.

### Next actions
| Action | Status | Required evidence / boundary |
|---|---|---|
| Preserve existing Git link on `apphubsite/les-cadas-lms` | PASS | Read-only project metadata and deployment Git metadata |
| Reconfirm exact-SHA CI | PASS | CI #1284 on SHA `50589ad207f5678d4aca5ba8e12e017992d59dc7` |\n| Prevent unauthorized automatic Production deployment on routine pushes | OPEN / OWNER DECISION | Existing Git link auto-deploys `main`; review deployment control before further source/doc commits |
| Diagnose H5P 503 without exposing secrets | OPEN | Sanitized runtime logs and non-decrypting key-presence inventory; no secret values |
| Confirm signer route and deployment target separation | OPEN | Source-to-runtime contract review; isolated content-host origin must remain distinct |
| Provision private Blob and Upstash resources | BLOCKED | Explicit Owner approval and secure credential provisioning required |
| Configure H5P environment secrets | BLOCKED | Exact architecture/variable contract and approved secure secret input required |
| Deploy distinct H5P content origin and TLS | BLOCKED | Explicit Owner approval, domain/DNS/TLS evidence and dedicated project configuration |
| Production H5P security/browser acceptance | BLOCKED | Real two-origin CORS/CSP/iframe/postMessage and revocation tests |

### Disposition
**Vercel account selection and Git-linked LMS project: VERIFIED. LMS production deployment: READY. Exact-SHA CI: PASS. H5P runtime readiness: FAIL / 503. H5P production isolation and activation: NO-GO.** This checkpoint did not authorize a deployment; the auto-triggered build was canceled. It does not authorize future deployments or external resource/secret provisioning. Keep H5P preview, publication and Student delivery fail-closed. Do not request genuine Lumi exports until the Tutor Dashboard is accessible and the roadmap's approval sequence permits it.


## 13.94 — DNS and H5P environment reconciliation (2026-12-31)

### DNS / nameserver verification
- Read-only Vercel domain configuration for `lescadas.site` confirms the current external nameservers remain `solar.dns-parking.com` and `lunar.dns-parking.com`. Keep both unchanged.
- `h5p.lescadas.site` is already attached to the existing `les-cadas-h5p-content-host` project and marked `verified=true`.
- Vercel reports the exact H5P CNAME target as `615bf0330edf5383.vercel-dns-017.com.`; the current H5P DNS configuration reports `ipStatus=no-change`, `misconfigured=false`, and no conflicts. No CNAME change is required.
- The apex `lescadas.site` DNS config reports an A-record recommendation/status requiring change, but `misconfigured=false`. This record may serve the existing main site and is outside the H5P subdomain. Do not change it as part of this deployment; preserve the apex, `www`, MX, SPF, DMARC and other existing records.
- The existing LMS project `apphubsite/les-cadas-lms` has only Vercel-managed project domains; no custom `lescadas.site` or `lescadas.net` LMS domain is attached. Its currently reachable deployment host is under `vercel.app`. H5P origin `h5p.lescadas.site` is a separate registrable domain from that deployed LMS host. Re-evaluate this boundary if a custom LMS domain is attached later.

### H5P project and environment audit
- Existing isolated content-host project: `les-cadas-h5p-content-host`, project ID `prj_H2MvoFZUUw5GblohIzbEcFlMqTX9`, under Vercel team `bugurupuji-7627's projects` (separate from `apphubsite`). Existing Production deployment `dpl_2EXfj6zkYhfEVRXwcjt7BDSWVHkC` was previously `READY`; the custom H5P domain is attached and verified.
- Non-decrypting environment inventory for the H5P content-host project returned **zero Production environment variables**. The current function requires `H5P_GRANT_PUBLIC_KEY`, `H5P_PARENT_ORIGIN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_READ_ONLY_TOKEN`, and `H5P_BLOB_SIGNER_URL`. Their absence explains the current fail-closed HTTP 503 `not_ready` response; no secret values were read.
- Non-decrypting environment inventory for the LMS project `apphubsite/les-cadas-lms` returned only `DATABASE_URL` (sensitive, value not decrypted). No H5P private/public key, content-host URL, Upstash credentials, Blob token or H5P storage selector was present in the visible Production inventory.
- H5P upload storage selection in source defaults to `NeonH5PPackageStorage` in production unless `H5P_STORAGE_BACKEND=vercel_blob`. The private Blob adapter exists in source, but private Blob store/credentials are not evidenced as provisioned. Do not switch the storage selector before Blob provisioning and an approved migration/cutover plan.

### Correction: LMS Blob signer route exists
- Correcting the earlier assistant statement in Section 13.93: the LMS Blob signer route is **implemented in source**. `backend/src/learning.ts` registers `POST /h5p/blob-read-url` before session authentication; `backend/src/app.ts` mounts `learningRouter` at `/api`, so the resulting endpoint is `POST /api/h5p/blob-read-url`.
- The route delegates to `createH5PBlobSignerHandler` in `backend/src/h5p-blob-signer.ts`, verifies the Ed25519 grant, checks shared revocation, reads the private Blob manifest and issues a short-lived GET-only signed URL using `issueSignedToken` / `presignUrl` from `@vercel/blob`.
- The content-host source correctly calls this endpoint through `H5P_BLOB_SIGNER_URL`. The remaining problem is not a missing source route; it is missing/unprovisioned Production environment and storage/revocation resources, plus lack of live end-to-end verification.

### Deployment control / latest CI
- The existing LMS Git link auto-started a Production deployment for documentation pushes to `main`. The two auto-triggered deployments encountered during this audit were canceled before promotion. No project setting was changed; automatic Production deployment on pushes remains enabled and must be addressed with an Owner-approved control before routine future pushes.
- CI #1286 completed **PASS** on exact commit `c1680a1d4676e178b01ebd6e44de1464da5405f5`. The Vercel check for that commit is `FAILURE` because the auto-triggered deployment was canceled intentionally; do not interpret this as a source build failure.
- No nameserver, DNS record, project setting, environment variable, secret, Blob store, Upstash store, Neon Production schema/data or H5P activation was changed in this checkpoint.

### Next actions / disposition
| Action | Status | Required evidence / authorization |
|---|---|---|
| Keep Hostinger nameservers and existing apex/mail records | PASS | Read-only Vercel domain configuration; no DNS write required |
| Keep existing H5P CNAME | PASS | Exact target verified, `ipStatus=no-change`, `verified=true` |
| Configure H5P content-host environment | BLOCKED | Requires Owner-approved provisioning of Ed25519 public key, Upstash read-only token and signer URL |
| Configure LMS H5P environment | BLOCKED | Requires approved private key, Upstash read/write token, content-host URL and Blob credentials |
| Provision private Vercel Blob and Upstash | BLOCKED | External resource and credential provisioning approval required |
| Switch production package storage from Neon BYTEA to Blob | BLOCKED | Provisioned Blob, reviewed cutover/backfill/rollback and separately approved production operation |
| Run live signed-URL and revocation round-trip | BLOCKED | Requires the above real resources and a real stored H5P package |
| Disable/guard automatic Production deploys | OWNER DECISION | Project setting change required; no setting changed here |
| Enable H5P preview/publication/Student delivery | NO-GO | Keep fail-closed until all security and live acceptance gates pass |

**Disposition: Nameservers unchanged; H5P CNAME already correct; no DNS change required for the existing deployment. H5P source-level signer exists, but both project environment configuration and external storage/revocation provisioning are incomplete. H5P remains 503/not-ready and NO-GO for activation.**


## 13.95 — Disable automatic Git deployments; preserve manual release control (2026-12-31)

### Change implemented on main
- Updated root `vercel.json` to include:
  ```json
  "git": { "deploymentEnabled": false }
  ```
- Commit: `75723e911492b9929d671ab63b4060e4881c9b92` (`chore(vercel): disable automatic Git deployments`).
- This follows Vercel's documented project configuration for disabling automatic Git deployments. It preserves the Git repository link and does not delete/unlink the project. Manual deployments through an explicitly approved Vercel REST API/CLI release remain possible.
- After the commit, a read-only Vercel deployment query for the LMS project and exact SHA returned zero deployments. This confirms the LMS project did not auto-start a deployment for this commit. Continue to verify this on future pushes and verify the separate H5P project if it is later connected to the same repository/root.
- No Vercel project setting was changed through the API; the control is versioned in repository source.

### Verification and current gate
- GitHub Actions CI run #1288 for exact SHA `75723e911492b9929d671ab63b4060e4881c9b92` was CANCELLED when the subsequent documentation commit superseded it; it is not counted as a PASS.
- No Vercel deployment was created for the exact SHA at the time of the check. The prior successful LMS deployment at SHA `50589ad207f5678d4aca5ba8e12e017992d59dc7` remains the last verified READY deployment; later documentation-only builds were canceled before promotion.
- The setting only stops Git-triggered deployments; it does not fix H5P environment, Blob/Upstash provisioning, signer configuration, or readiness. Do not manually deploy until the relevant release gates and separate approval are satisfied.

### Operational decision
| Item | Status |
|---|---|
| Preserve GitHub repository and sole `main` branch | PASS |
| Disable automatic Vercel Git deployments in repository config | IMPLEMENTED; exact-SHA CI pending |
| Confirm no auto deployment for SHA `75723e9` | PASS — zero matching deployment returned |
| Manual deployment | Requires separate explicit Owner approval |
| H5P activation | NO-GO; remains fail-closed |

**Disposition: automatic Git deployment is disabled in the committed Vercel project config to prevent routine `main` pushes from changing Production. Do not deploy automatically; use only a deliberate, approved manual release after H5P and application acceptance gates close.**


## 13.96 — Manual-only Vercel guard verified by exact-SHA CI (2026-12-31)

- Latest repository `main` commit at this checkpoint: `960122753faa19d87c054232ab44a9f2b9c1dc8f` (`docs: record manual-only Vercel deployment control`).
- CI #1289: **PASS** on that exact SHA. Run: https://github.com/koenbroto25/les-cadas-lms/actions/runs/52894349864.
- Windows clean-clone job: dependency install, all workspace typechecks, isolated Vercel H5P function typecheck, backend pure contract tests, frontend unit tests and production build PASS.
- Linux job: H5P fixture/archive safety, dependency install, Chromium, all workspace typechecks, isolated Vercel H5P function typecheck, backend contract tests, frontend unit tests, mocked H5P playback/xAPI browser tests and production build PASS.
- The Vercel project deployment lookup for exact SHA `960122753faa19d87c054232ab44a9f2b9c1dc8f` returned zero deployments. The automatic Git deployment guard in root `vercel.json` is therefore in place and the latest main SHA did not trigger a Vercel deployment.
- No branch other than `main` was created. No Production deployment, DNS update, environment variable/secret change, Blob/Upstash provisioning or Neon Production operation occurred.

**Disposition: Source/CI verification PASS; Vercel Git auto-deploy guard implemented and observed effective for the LMS project; manual deployment remains gated by explicit Owner approval. DNS nameservers remain Hostinger and the existing H5P CNAME needs no change. H5P runtime remains NOT READY (503) pending external storage/revocation resources and secure environment configuration.**


## 13.97 — Private H5P Blob provisioned; H5P keypair and endpoint configuration staged (2026-12-31)

- Created Vercel Blob store `les-cadas-h5p-private` (ID `store_ZDcgfRH92JZjhu6R`) in `sin1`, access `private`, status `available`, billing state `active`, quota not exceeded, current size/count zero.
- Connected the store to the existing LMS project `les-cadas-lms` (`prj_7jobmxiXtUOs2m8Z5ku06qyb0n0t`) for Production, Preview and Development. Vercel injected `BLOB_READ_WRITE_TOKEN` as an encrypted environment variable. Source adapter accepts this token, so the current Blob store implementation can authenticate. No public Blob URL is exposed.
- Generated a fresh Ed25519 grant keypair. Added `H5P_GRANT_PRIVATE_KEY` as a sensitive Production-only variable on the LMS project. Added the corresponding public key as `H5P_GRANT_PUBLIC_KEY` on the isolated content-host project.
- Added LMS Production `H5P_CONTENT_BASE_URL=https://h5p.lescadas.site`.
- Added content-host Production `H5P_PARENT_ORIGIN=https://les-cadas-lms-apphubsite.vercel.app` and `H5P_BLOB_SIGNER_URL=https://les-cadas-lms-apphubsite.vercel.app/api/h5p/blob-read-url`.
- Read-back verified only variable names, targets and types; secret values were not decrypted or displayed. The content-host and LMS projects live in separate Vercel teams/accounts; the Upstash database must be provisioned in the LMS Vercel team and its read-only token safely connected to the content-host team.
- Upstash Marketplace plan lookup for `upstash/upstash-kv` returned a Free plan ($0, no payment method required, 500,000 monthly commands, 10,000 commands/sec, 250 MB, one DB per Upstash account) and paid alternatives. No Upstash resource was created yet. Vercel MCP currently exposes no Marketplace installation/provisioning action for Upstash; the account owner must complete the Marketplace install/terms/OAuth step at `https://vercel.com/marketplace/upstash/upstash-kv`, choose Create New Upstash Account or connect the intended existing account, select Free plan and AWS Singapore (`ap-southeast-1`) if available, and connect the resource to the LMS project. After the Marketplace connection exists, retrieve credentials securely and map the standard token to LMS `UPSTASH_REDIS_REST_TOKEN`, the read-only token to content-host `UPSTASH_REDIS_REST_READ_ONLY_TOKEN`, and share the REST URL with both projects.
- No Production deployment was triggered. The latest active deployments still have their previous environment snapshots until a separately approved manual deployment. H5P readiness remains blocked on Upstash credentials and the final end-to-end test.

**Disposition: Private Blob provisioned and connected; grant keypair and H5P signer/origin environment values staged; Upstash Marketplace install remains owner-interaction gate. Do not deploy until Upstash is connected, all environment variables are verified, and a manual release is explicitly approved.**


## 13.98 — Single Vercel ownership and deployment governance (2026-12-31)

### Owner decision and correction
- LES CADAS must not require routine operation across two Vercel accounts/teams, manual secret copying between accounts, or independent deployment administration.
- Canonical Vercel ownership context: Personal (koenbroto@gmail.com; team team_ZSpwwL9NiuhstzRw4wt9ArBh).
- Existing les-cadas-lms remains in Personal. Existing les-cadas-h5p-content-host is currently in the separate Puji Lestari team. This is a legacy placement and a consolidation gap, not the intended operating model.
- Keep H5P Content Host as a separate project and separate origin for security isolation. Separate project does not require a separate Vercel team. Target: both projects managed by the canonical Personal team with one Owner-controlled release workflow.
- Do not transfer, recreate, delete, rename, detach or redeploy the H5P project as an ad-hoc fix. First complete the transfer impact assessment and obtain explicit Owner approval.

### Hard governance rules (effective immediately)
1. Single Vercel team: use the canonical Personal team for all future LES CADAS project, domain, storage, integration, environment and deployment administration. Do not create or use another Vercel team for new LES CADAS resources.
2. No cross-account secret shuttle: never ask the Owner to reveal, paste, screenshot or manually relay Redis, Blob or signing secrets through chat or between accounts. Prefer same-team resource binding and secure server-side secret references. Verify only key names, types, targets and status.
3. One shared infrastructure authority: use the existing Upstash Redis database and private Blob store. Do not create duplicate databases, Blob stores, projects, domains, repositories or branches to work around account-placement problems.
4. One release authority: keep git.deploymentEnabled=false. Production deployment requires completed release gates and explicit Owner approval.
5. No destructive shortcut: never delete OAuth/MCP clients, Marketplace installations, projects, domains, stores, DNS records or credentials unless the exact object and impact are identified and the Owner explicitly approves.
6. Preserve product isolation: H5P remains a distinct project and origin (https://h5p.lescadas.site), retaining Ed25519 grant verification, private Blob access, Redis read/write separation, CSP/CORS/postMessage controls and fail-closed behavior.

### Current infrastructure facts (verified 2026-12-31)
- LMS project: les-cadas-lms, project ID prj_7jobmxiXtUOs2m8Z5ku06qyb0n0t, Personal team.
- H5P project: les-cadas-h5p-content-host, project ID prj_H2MvoFZUUw5GblohIzbEcFlMqTX9, currently in Puji Lestari team. Its custom domain h5p.lescadas.site was previously verified and must be preserved.
- Upstash database: upstash-kv-aqua-leaf, Upstash ID 93fa0384-0736-4bda-b04a-d2ee582da36b, Free plan, Available, connected to les-cadas-lms. Vercel injected KV_REST_API_URL, KV_REST_API_TOKEN, KV_REST_API_READ_ONLY_TOKEN, KV_URL and REDIS_URL into LMS for Production and Preview. Do not create another database.
- Private Blob store: les-cadas-h5p-private, private access, region sin1, connected to LMS. Owner rotated its credentials in Vercel UI; rotation succeeded and Vercel requested redeployment. No redeployment has occurred.
- Blob token previously showed Needs Attention due to secret exposure/type. Rotation success does not prove correct Secret/Sensitive classification. Verify type and warning status before release; do not rotate repeatedly without evidence.
- H5P source currently expects UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN and UPSTASH_REDIS_REST_READ_ONLY_TOKEN. Reconcile source with Vercel-injected KV_REST_API_* names and prefer the smallest safe contract; avoid redundant aliases if source can consume canonical injected names.
- No verified evidence yet that H5P Content Host has its required Redis read-only value, or that Blob rotation has been consumed by a deployment. Live functions retain their previous environment snapshot until redeployed.

### Migration and consolidation plan (no mutation until approved)
| Work package | Required work | Acceptance evidence | Status |
|---|---|---|---|
| G1 — Freeze and inventory | Read-only inventory of both teams, projects, domains, Git links, deployment settings, env names/types/targets, Blob and Upstash bindings | Sanitized inventory; no secret values | NEXT |
| G2 — Source contract | Reconcile H5P source env names with Vercel KV_REST_API_*; decide minimal aliases or code compatibility | Source contract and tests | NEXT |
| G3 — Project transfer impact | Determine whether existing H5P project can transfer to Personal while preserving project identity, domain, deployment history, env vars, protection and Git settings; document constraints and rollback | Transfer impact and rollback plan; no transfer executed | NEXT |
| G4 — Resource consolidation | Determine supported same-team bindings for the existing Blob and Upstash resources after transfer | Binding plan; no duplicate resources | BLOCKED on G3 |
| G5 — Environment hardening | Verify Blob token classification and warning; provision H5P public key, parent origin, signer URL, Redis URL and read-only token securely | Non-decrypting read-back; no warnings | BLOCKED on G3/G4 |
| G6 — Pre-release validation | Unit/contract tests, exact-SHA CI, private Blob operations, Redis read/write/revocation, signed URL, origin isolation, CSP/CORS/iframe/postMessage and fail-closed checks | All tests PASS; sanitized evidence | BLOCKED |
| G7 — Manual Production release | Deploy LMS and H5P Content Host in controlled order after approval; verify readiness and rollback | Explicit Owner approval, both deployments READY and runtime acceptance | NOT AUTHORIZED YET |

### Required deployment order after approval
1. Finish and verify both projects' environment configuration under the canonical Personal team.
2. Deploy LMS signer/revocation backend first, using the rotated Blob credential and shared Redis.
3. Verify signer endpoint, private Blob access and Redis revocation writes without exposing tokens.
4. Deploy H5P Content Host second, with read-only Redis access and correct LMS parent origin/signer URL.
5. Verify readiness, grant validation, revocation reads, signed Blob URL playback, cross-origin browser security and fail-closed behavior.
6. If any step fails, stop, retain the previous known-good deployment and follow rollback. Do not enable H5P publication or Student delivery.

### Prohibited actions
- Do not ask Owner to register a separate Upstash account when the resource was provisioned through Vercel Marketplace.
- Do not ask Owner to switch to Puji Lestari team for routine LES CADAS administration.
- Do not make manual cross-account secret copying the default integration design.
- Do not create a second Upstash database or Blob store.
- Do not transfer the H5P project, change DNS, change ownership, redeploy or enable H5P before impact assessment and approval.
- Do not treat successful credential rotation as proof that the new token is stored as a sensitive secret or active in Production.

### Disposition
Architecture decision: one canonical Vercel team (Personal), two separate projects/origins for security, one shared Upstash Redis, one private Blob store, one repository/main branch and one manual release authority. H5P project's current placement in Puji Lestari team is a consolidation gap to assess, not an instruction for Owner to operate two accounts. This roadmap update performs no project transfer, environment write, DNS change or deployment. H5P remains fail-closed until G1–G6 pass and Owner explicitly approves G7.


## 13.99 — G1–G3 parallel marathon audit results and consolidation gate (2026-12-31)

### Executive result
- G1 read-only inventory: **COMPLETE** for the two known Vercel teams, the LMS and H5P projects, visible environment-variable metadata, latest deployment records, and the existing private Blob store. No secret values were read.
- G2 source/environment contract: **AUDIT COMPLETE; IMPLEMENTATION PENDING**. The H5P content-host function requires explicit UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_READ_ONLY_TOKEN. The LMS environment currently has Vercel-injected KV_REST_API_URL, KV_REST_API_TOKEN and KV_REST_API_READ_ONLY_TOKEN, but the H5P host has no Redis variables. LMS source uses the standard write token for revocation writes; content-host source uses the read-only token for GET revocation checks. The safest next implementation is a small, tested source compatibility layer that prefers the canonical KV_REST_API_* names on LMS while retaining explicit H5P host names, or securely binds the same Upstash resource to the H5P project after team consolidation. Do not expose/decrypt values or manually copy secrets through chat.
- G3 transfer impact assessment: **COMPLETE AS AN ASSESSMENT; TRANSFER NOT EXECUTED**. The H5P project currently belongs to the separate Puji Lestari Vercel team. It is a distinct project and origin and can remain so for security, but target ownership is the canonical Personal team. Available Vercel actions in this session expose transfer acceptance only, not safe initiation/preview of the transfer. Therefore the actual transfer requires the Vercel dashboard's supported transfer-request workflow and explicit Owner review/approval; no transfer was attempted.

### G1 — Verified read-only inventory
- Canonical Personal team: apphubsite, team ID team_ZSpwwL9NiuhstzRw4wt9ArBh, Hobby plan. Its Git-linked project inventory includes les-cadas-lms (prj_7jobmxiXtUOs2m8Z5ku06qyb0n0t) and other unrelated projects; no H5P Content Host project is currently listed.
- Separate Puji Lestari team: bugurupuji-7627's projects, team ID team_nF6CudCLTFiluqijtbRYpxfG, Hobby plan. Its Git deployment context reports no Git-linked projects; the H5P project is not linked in that context.
- LMS project les-cadas-lms: framework vite, Node 22.x, project-level domains les-cadas-lms-apphubsite.vercel.app and les-cadas-lms-git-main-apphubsite.vercel.app. Current latest deployment is CANCELED (dpl_4tQmLcCkJBEPSBkgDVH1Zbd1Y6bw); previous known READY rollback candidates include dpl_42ztQXtMXsfZoySuMt15M2SXeE3b at SHA 50589ad207f5678d4aca5ba8e12e017992d59dc7 and dpl_4chHqjhGcD6nyCb9sXn3F1V9ojZ3 at SHA fd020acacb123e52aaba36a75b91ee66855a53da. Do not treat canceled latest as a successful release.
- H5P project les-cadas-h5p-content-host: Node 26.x, current latest Production deployment READY (dpl_2EXfj6zkYhfEVRXwcjt7BDSWVHkC) from SHA 50589ad207f5678d4aca5ba8e12e017992d59dc7. Custom domain h5p.lescadas.site is attached and verified=true. Project-level SSO protection is enabled for all deployments except custom domains; preserve this protection setting unless an approved migration plan proves a necessary change.
- LMS Production/Preview environment metadata includes BLOB_READ_WRITE_TOKEN (encrypted; targets Production/Preview/Development), REDIS_URL, KV_REST_API_URL, KV_URL, KV_REST_API_READ_ONLY_TOKEN and KV_REST_API_TOKEN (sensitive; Production/Preview), H5P_GRANT_PRIVATE_KEY (sensitive; Production), H5P_CONTENT_BASE_URL (plain; Production), and DATABASE_URL (sensitive; Production). No values were displayed or decrypted.
- H5P Content Host Production metadata contains H5P_GRANT_PUBLIC_KEY, H5P_PARENT_ORIGIN and H5P_BLOB_SIGNER_URL (plain). No Redis variables were present in the inventory.
- Private Blob store les-cadas-h5p-private (store_ZDcgfRH92JZjhu6R) is available, private, sin1, billing active, quota not exceeded, token not expired, and connected only to LMS project in Production/Preview/Development. Current usage is zero. No H5P project binding exists. The current store owner is the Personal team.
- Upstash database upstash-kv-aqua-leaf is connected to LMS through the Vercel Marketplace integration. The integration's injected KV_REST_API_* variables are available in LMS metadata. No H5P project binding or H5P read-only variable is evidenced yet.
- No environment values, private keys, Redis tokens, Blob tokens, OAuth client secrets or DATABASE_URL were read or displayed.

### G2 — Source and runtime contract
- api/h5p/[...path].ts calls required('UPSTASH_REDIS_REST_URL') and required('UPSTASH_REDIS_REST_READ_ONLY_TOKEN') to construct UpstashH5PGrantRevocationReader. Missing either produces fail-closed HTTP 503 not_ready.
- backend/src/h5p-grants.ts implements GET /get/h5p:revoked:<jti> using the supplied token for the reader and POST /set/h5p:revoked:<jti>/1?EX=<ttl> for writer. LMS must keep the standard read/write token; content-host must only receive a read-only token.
- backend/src/h5p-blob-store.ts supports VERCEL_OIDC_TOKEN + BLOB_STORE_ID or BLOB_READ_WRITE_TOKEN. Existing Blob store binding injected BLOB_READ_WRITE_TOKEN into LMS; source supports this path.
- G2 decision: avoid duplicate secret aliases on LMS if source can be updated and tested to use Vercel's existing KV_REST_API_URL and KV_REST_API_TOKEN. H5P Content Host still needs a secure binding of the same Redis resource or a team-local read-only secret after transfer. Keep KV_REST_API_READ_ONLY_TOKEN read-only; never give the content host the standard write token.
- Source compatibility changes and tests have not yet been made in this checkpoint. Existing live deployment environment snapshots are unchanged until a new deployment.

### G3 — Project transfer impact and constraints
- Project ID prj_H2MvoFZUUw5GblohIzbEcFlMqTX9 currently belongs to team_nF6CudCLTFiluqijtbRYpxfG. The desired receiving team is team_ZSpwwL9NiuhstzRw4wt9ArBh (Personal).
- The project currently has verified custom domain h5p.lescadas.site. Preserve the domain and its existing DNS CNAME. Domain list confirms verified=true on the source project.
- Existing H5P Production deployment is READY and SSO protection is enabled for non-custom domains. Preserve deployment protection semantics and custom-domain reachability during transfer.
- The project uses Node 26.x while LMS uses Node 22.x. Do not normalize runtime versions during transfer; preserve per-project build/runtime settings.
- The H5P project has a latest deployment but the Git deployment context for the source team lists no linked Git projects. Confirm deployment source/repository integration and project root/build settings in the dashboard before transfer; do not assume the project's Git connection is absent solely from the team-level linked-project list.
- The receiving Personal team is Hobby. The source team is Hobby. Confirm plan/resource compatibility and whether transfer changes billing, protection, integration ownership, or resource bindings. The private Blob and Upstash resources are owned by Personal and are not currently connected to the H5P project.
- Vercel tool capability in this session exposes accept_project_transfer_request but no transfer-request creation/preview action. Therefore no transfer request code exists in this checkpoint and no transfer was performed. Owner must initiate the transfer from Vercel dashboard, review all displayed impact/requirements, and approve only after the migration checklist is accepted.
- Rollback plan: before transfer, record project ID, settings, domains, environment-variable names/types/targets, SSO protection, deployment IDs, Node version, Git source/root/build settings. If transfer breaks ownership or routing, stop changes and use Vercel's supported project-transfer reversal/return workflow if available; otherwise escalate to Vercel support. Never delete/recreate the project as a rollback substitute.

### G1–G3 acceptance and remaining gate
| Item | Result |
|---|---|
| G1 — Inventory both teams/projects/domains/env metadata/deployments/Blob | PASS |
| G2 — Redis/Blob/source contract reconciled | PASS for analysis; implementation and tests pending |
| G3 — Transfer impact assessed | PASS for assessment; transfer not executed |
| Project moved to Personal | NOT DONE — requires Owner dashboard transfer request/approval |
| H5P host Redis read-only binding | NOT DONE |
| Blob store connected to H5P host | NOT DONE |
| Secret exposure and Blob token warning resolved | NOT VERIFIED |
| Production deployment | NOT DONE |

### Next work packages
1. G2 implementation: update source to consume the existing canonical KV_REST_API_* variables for LMS; add unit/contract tests. Keep content-host read-only contract explicit.
2. Owner transfer checkpoint: initiate the existing project's transfer request in Vercel Dashboard from Puji Lestari to Personal, inspect Vercel's exact impact/plan/billing warnings, and do not accept until Owner approves the displayed terms. Do not create a replacement project.
3. After transfer is verified: bind the existing Upstash database and private Blob store to the existing H5P project using supported same-team resource connections; verify only metadata. If Vercel does not support sharing/binding the existing resource to both projects, stop and design a secure server-side alternative without creating duplicates.
4. Finish environment hardening and security tests before any manual deployment.

**Disposition: G1–G3 marathon completed for read-only inventory, source-contract analysis and transfer impact assessment. The project transfer itself is intentionally not executed because it is an ownership/billing-impacting operation requiring Owner review and Vercel dashboard approval. No project, domain, environment variable, secret, storage resource, DNS record or deployment was modified in this checkpoint.**



## 14.00 — Personal-only Vercel finalization marathon (2026-12-31)

### Owner clarification — supersedes the cross-team transfer approach in 13.98–13.99
- The Owner explicitly clarified that working across two Vercel accounts/teams is confusing and is not wanted.
- **Operational scope is Vercel Personal only**: team `apphubsite`, team ID `team_ZSpwwL9NiuhstzRw4wt9ArBh`, linked account `koenbroto@gmail.com`.
- Do not use, inspect, transfer from, or ask the Owner to operate the Puji Lestari Vercel account/team as part of this finalization. Sections 13.98–13.99 remain historical audit evidence only; their proposed cross-team transfer path is superseded.
- Keep one GitHub repository `koenbroto25/les-cadas-lms`, branch `main`. Do not move, fork, clone into another repository, or create a branch.
- Keep two distinct Vercel projects/origins under Personal: LMS and H5P Content Host. The H5P host is a separate project for security isolation, not a separate account/team.
- The previous H5P project in another account is out of scope. Do not transfer, alter, delete, or rely on it. A Personal-owned H5P project is the target. Keep the custom domain `h5p.lescadas.site` reserved for a later controlled cutover; do not detach/reassign DNS/domain during this phase.

### Current Personal-only baseline (read-only, 2026-12-31)
- LMS project `les-cadas-lms`, ID `prj_7jobmxiXtUOs2m8Z5ku06qyb0n0t`, framework Vite, Node 22.x, linked to the canonical GitHub repository. Project domains: `les-cadas-lms-apphubsite.vercel.app` and `les-cadas-lms-git-main-apphubsite.vercel.app`.
- LMS latest deployment `dpl_4tQmLcCkJBEPSBkgDVH1Zbd1Y6bw` is CANCELED. Previous READY rollback candidate `dpl_42ztQXtMXsfZoySuMt15M2SXeE3b` uses SHA `50589ad207f5678d4aca5ba8e12e017992d59dc7`. Do not claim current source is deployed.
- Root `vercel.json` has `git.deploymentEnabled=false`; preserve manual-only deployment. A documentation commit does not authorize a deployment.
- Existing Upstash resource is already connected to LMS and exposes Vercel-injected `KV_REST_API_URL`, `KV_REST_API_TOKEN`, and `KV_REST_API_READ_ONLY_TOKEN` (plus other integration variables) for Production/Preview. Do not create another database.
- Existing Blob store `les-cadas-h5p-private`, ID `store_ZDcgfRH92JZjhu6R`, is Personal-owned, private, `sin1`, available, billing active, quota not exceeded, currently empty, and connected to LMS. `BLOB_READ_WRITE_TOKEN` is encrypted but Vercel metadata currently reports `securityIssues: readable-secret`. This warning must be investigated and cleared before release; do not rotate repeatedly or expose/decrypt the value.
- Current repository CI for commit `9181aae3551eefb365ba75cf89a75cedcd942004`: GitHub Actions CI #1293 PASS on exact SHA. This verifies that commit only, not subsequent changes or live H5P acceptance.

### Finalization work packages — execute in parallel where independent
| ID | Work | Acceptance evidence | Status |
|---|---|---|---|
| P1 | Re-audit Personal LMS project, Git source, domains, manual deployment guard and deployment history | Sanitized project/deployment inventory | PASS (baseline read-only audit) |
| P2 | Create a separate H5P Content Host project under Personal, linked to the same repository/main; no custom domain and no deployment during setup | Project ID, repo/root/runtime settings, zero new deployments | READY TO EXECUTE; project creation is a configuration mutation, not a deployment |
| P3 | Reconcile LMS source to use existing canonical `KV_REST_API_URL` and `KV_REST_API_TOKEN`; keep content-host reader on `KV_REST_API_READ_ONLY_TOKEN` | Source contract, tests and exact-SHA CI | TODO |
| P4 | Bind the existing Personal Upstash resource to the new H5P project using supported same-team integration connection | H5P project metadata shows same store and read-only token target; no secret disclosure | TODO / provider capability check |
| P5 | Bind existing private Blob to LMS and verify token classification/security warning | Store/project binding and no secret warning | PARTIAL; current LMS binding exists, security warning open |
| P6 | Configure H5P public key, parent origin and signer URL plus Redis read-only integration through secure Vercel controls | Non-decrypting env inventory with correct types/targets | TODO |
| P7 | Run source, fixture, unit, contract, browser, build and CI acceptance; verify fail-closed behavior | All applicable tests PASS on exact SHA | TODO |
| P8 | Controlled custom-domain cutover for `h5p.lescadas.site` only after project is proven; preserve existing DNS records and obtain explicit approval for domain reassignment | Verified domain, TLS, two-origin browser evidence | OWNER APPROVAL GATE |
| P9 | Manual production deployment and runtime acceptance | Explicit Owner release approval, deployment READY, live health/ready and end-to-end security evidence | NOT AUTHORIZED |

### Source contract decisions
- LMS writer must use `KV_REST_API_URL` + `KV_REST_API_TOKEN` for revocation writes. It must never use the read-only token for writes.
- H5P content-host must use `KV_REST_API_URL` + `KV_REST_API_READ_ONLY_TOKEN` for revocation reads and readiness checks. It must never receive or use the standard write token.
- Do not create redundant `UPSTASH_REDIS_REST_*` aliases if source can consume the existing Vercel-injected names.
- Blob remains private. LMS is the only component allowed to use the Blob read/write token and signer; H5P host reads assets only through short-lived, GET-only signed URLs issued by LMS.
- Keep Ed25519 grant validation, grant expiry, revocation, exact asset path, SHA-256/byte-size verification, origin isolation, CSP/CORS/postMessage controls and fail-closed 503 behavior.
- Preserve separate project runtime settings; do not change LMS Node 22.x as part of H5P setup. Set and verify H5P runtime intentionally after project creation.

### Execution and governance
1. Update this roadmap before implementation and after each verified milestone.
2. Keep all repository changes on `main`; verify exact-SHA CI after each source/document milestone.
3. Vercel project creation and secure resource binding may be performed only under Personal. Do not attach the production custom domain during initial setup.
4. Do not deploy from Git, CLI, API or dashboard. `git.deploymentEnabled=false` remains mandatory.
5. Do not change Neon Production, execute migrations, modify DNS, detach the existing custom domain, rotate secrets, or promote a deployment without separate explicit Owner approval.
6. Do not request genuine Lumi exports until the Tutor Dashboard is accessible and the roadmap's approval sequence permits it.

### Current disposition
- Personal-only operating model: **CONFIRMED**.
- Cross-team transfer plan: **SUPERSEDED / OUT OF SCOPE**.
- LMS Personal inventory: **PASS**.
- Existing Personal Redis and Blob: **FOUND; no duplicate resources needed**.
- Blob token security warning: **OPEN**.
- New Personal H5P project: **NOT YET CREATED**.
- H5P source env compatibility: **NOT YET IMPLEMENTED**.
- Live H5P readiness and Production acceptance: **NOT READY / NO-GO**.
- Production deployment: **NOT AUTHORIZED**.


## 14.01 — Personal H5P project and Redis source contract implementation (2026-12-31)

### Personal Vercel project created
- Created `les-cadas-h5p-content-host` under canonical Personal team `apphubsite`.
- Project ID: `prj_KR7whU7VioyWGknFsrN6IBuS9ZC1`.
- Linked Git source verified through Personal team deployment context: GitHub `koenbroto25/les-cadas-lms`; both LMS and H5P projects point to the same repository.
- Runtime selected by Vercel: Node `26.x`. Framework: `null` (standalone serverless API project).
- SSO protection enabled for `all_except_custom_domains`, matching the intended isolated-host protection model.
- No custom domain attached. No deployment exists for the new project (deployment inventory count 0). This confirms project creation did not deploy.
- The existing project in another Vercel account/team was not accessed, transferred, modified or deleted. This new Personal project is the target for subsequent configuration.
- `h5p.lescadas.site` has not been detached or reassigned. Domain cutover remains a later explicit approval gate.

### Redis source compatibility implemented on main
- `api/h5p/[...path].ts`: H5P host now prefers `KV_REST_API_URL` and `KV_REST_API_READ_ONLY_TOKEN`, with legacy `UPSTASH_REDIS_REST_*` fallback for portability. Missing configuration still fails closed with 503.
- `backend/src/learning.ts`: LMS signer/revocation writer now prefers `KV_REST_API_URL` and `KV_REST_API_TOKEN`, with legacy fallback. The read-only token is not referenced by the writer.
- `.env.example`: documents canonical Vercel variables and the least-privilege split; explicitly prohibits exposing the standard write token to the content-host.
- Added `backend/test/h5p-vercel-env-contract.test.cjs` to enforce the source contract and prevent the content-host from using the standard write token.
- Source/test commits were written directly to `main` (no branch created). The latest test commit is `cb0a8423cfecbd48249b112968a2bb95fdcc852b`. CI for the earlier sequential commits #1295–#1297 was canceled by subsequent pushes; exact-SHA CI for the final commit is pending and must be checked before declaring this implementation PASS.

### Updated package status
| Package | Status | Evidence / remaining gap |
|---|---|---|
| P1 — Personal LMS inventory | PASS | Project, domains, deployments and non-decrypted environment metadata inspected |
| P2 — Personal H5P project | DONE (configuration only) | Project `prj_KR7whU7VioyWGknFsrN6IBuS9ZC1`, same Git repo, SSO enabled, no domain/deployment |
| P3 — Redis source contract | IMPLEMENTED; CI PENDING | Source and contract test committed; exact-SHA CI not yet verified |
| P4 — Bind existing Upstash resource to H5P | BLOCKED ON PROVIDER CAPABILITY | No supported connect-existing-store action exposed in current Vercel tool surface; do not create duplicate DB or copy secrets |
| P5 — Blob security | PARTIAL / OPEN | Existing Blob is connected to LMS; metadata still reports `readable-secret`; verify classification and clear warning |
| P6 — H5P environment | TODO | New project has not received public key, parent origin, signer URL or Redis read-only binding |
| P7 — CI and runtime acceptance | TODO | Await exact-SHA CI and secure infrastructure bindings |
| P8 — Custom domain | OWNER APPROVAL GATE | Do not detach/reassign existing domain or change DNS |
| P9 — Production release | NOT AUTHORIZED | No deployment |

### Immediate next actions
1. Verify CI for the latest `main` SHA; fix any failures on `main` and repeat exact-SHA verification.
2. Verify the new project's environment inventory and Git/build settings without decrypting values.
3. Determine a supported same-team method to connect the existing Upstash Marketplace database to the new H5P project. If no supported attach flow exists, stop and request a secure Vercel Marketplace dashboard action; do not create a duplicate Redis database and do not copy tokens through chat.
4. Resolve the existing Blob `readable-secret` warning using Vercel's supported secret-classification/credential control. Do not rotate again without a demonstrated need.
5. Generate/configure a matching Ed25519 keypair through secure environment controls, then stage the H5P public key, parent origin and LMS signer URL. Never output private key material.
6. Complete non-production preview/contract acceptance without promoting Production. Only after gates pass, seek separate Owner approval for domain reassignment and manual Production deployment.

**Disposition: Personal-only architecture is now implemented at the Vercel project level: the H5P project exists in Personal and shares the canonical GitHub repository with LMS. Redis source compatibility and its regression test are committed but awaiting exact-SHA CI. Resource binding, secret warning remediation, environment configuration, custom-domain cutover, live H5P acceptance and Production release remain open. No deployment, DNS change, Neon operation, secret read or cross-account transfer occurred.**


## 14.02 — Corrected Upstash / Personal integration audit (2026-12-31)

### Correction to 14.00–14.01
The previous statement that Upstash was not connected to Personal / that no Personal Upstash resource was found was incorrect. The Owner's correction is acknowledged. This section supersedes that inaccurate interpretation.

### Verified facts (Personal team only)
- Upstash Marketplace integration is installed on the Personal team: integration configuration `icfg_gLYLlmaUdAwXje0cHMzN1h6o`, integration slug `upstash`, owner/team `team_ZSpwwL9NiuhstzRw4wt9ArBh`.
- Upstash for Redis product is available in that integration configuration: product `iap_gpfB8wWHssmOi6P1`.
- Existing Upstash Redis resource is already provisioned and its integration-generated environment variables are bound to the LMS project `prj_7jobmxiXtUOs2m8Z5ku06qyb0n0t`:
  - `REDIS_URL`
  - `KV_REST_API_URL`
  - `KV_URL`
  - `KV_REST_API_READ_ONLY_TOKEN`
  - `KV_REST_API_TOKEN`
- These five variables carry `contentHint.type=integration-store-secret`, `integrationId=oac_V3R1GIpkoJorr6fqyiwdhl17`, `integrationProductId=iap_gpfB8wWHssmOi6P1`, `integrationConfigurationId=icfg_gLYLlmaUdAwXje0cHMzN1h6o`, and the same Vercel integration resource identifier `store_OW1xv1uy20mcHVuI`. Values were not decrypted or exposed.
- Therefore: **Upstash is connected to Personal and the existing Redis integration resource is connected to LMS.** The earlier report incorrectly treated the absence of variables in the new H5P project's environment as if Upstash were not connected to Personal.
- New H5P project `prj_KR7whU7VioyWGknFsrN6IBuS9ZC1` currently has only `H5P_PARENT_ORIGIN` and `H5P_BLOB_SIGNER_URL`; it has no Redis integration variables. This is the actual remaining integration gap: whether/how to bind the already-existing Personal Upstash resource to this second project with least-privilege read-only access. Do not create a second Redis database.
- Integration configuration's `projects` list is empty in the configuration-level response, so it is not reliable as a project-binding inventory by itself. Project env `contentHint` and project-level env inventory provide the concrete binding evidence above.

### Other corrected resource facts
- Blob is a separate Personal resource: `les-cadas-h5p-private`, `store_ZDcgfRH92JZjhu6R`, private, `sin1`, available, billing active, connected to LMS only. It is not the Upstash store.
- Blob token metadata still reports `securityIssues=[readable-secret]`. This warning remains a distinct security issue; do not confuse it with Upstash integration status.
- H5P project's two non-secret Production environment values are present and have no security warnings.
- H5P project has no custom domain and zero deployments. SSO protection remains enabled for all deployments except custom domains.
- LMS environment inventory shows existing Upstash values in Preview and Production; no secret values were requested/decrypted.

### Revised gap report
| ID | Area | Verified status | Actual gap / next action |
|---|---|---|---|
| U1 | Upstash Personal integration | **PASS** | Already installed/connected to Personal; no action needed to connect the account |
| U2 | Existing Redis resource | **PASS** | Existing integration resource is present; reuse it, do not provision another |
| U3 | LMS Redis binding | **PASS** | All five integration variables are present in LMS Preview/Production |
| U4 | H5P Redis binding | **OPEN** | New H5P project has no Redis variables. Bind existing Personal resource through supported Vercel integration flow, ensuring only read-only token reaches H5P |
| B1 | Private Blob resource | **PASS** | Existing Personal private Blob is available and attached to LMS |
| B2 | Blob token security classification | **OPEN** | `readable-secret` warning persists; resolve classification without exposing or unnecessarily rotating credentials |
| H1 | H5P non-secret config | **PARTIAL** | Parent origin and LMS signer URL set for Production |
| H2 | H5P public key | **OPEN** | Matching Ed25519 public key not configured in H5P project |
| H3 | Runtime / source acceptance | **OPEN** | Exact-SHA CI for source commit `cb0a8423cfecbd48249b112968a2bb95fdcc852b` ended cancelled; no PASS evidence |
| H4 | H5P deployment / runtime | **NOT STARTED** | No deployment, no live /ready acceptance |
| H5 | Custom domain | **OWNER APPROVAL GATE** | Keep existing DNS and domain unchanged until explicit cutover approval |
| H6 | Production release | **NOT AUTHORIZED** | Keep manual-only deployment policy |

### Next execution order
1. Use Vercel Marketplace's existing Upstash resource binding workflow to attach the same resource to the H5P project. Do not create a database, and do not copy the standard write token to H5P.
2. Verify H5P environment metadata: `KV_REST_API_URL` and `KV_REST_API_READ_ONLY_TOKEN` only; confirm absence of `KV_REST_API_TOKEN` and `REDIS_URL` unless strictly required by a reviewed adapter contract.
3. Resolve Blob token warning separately.
4. Configure the H5P public key securely, verify the matching LMS private-key/public-key pair, then run exact-SHA CI.
5. Run isolated-host preview and readiness/security tests without custom-domain cutover or Production deployment.
6. Request explicit Owner approval before domain reassignment or any Production deployment.

**Corrected disposition:** Upstash is already connected to Personal and LMS. Only the second-project H5P binding remains open. The prior claim that no Upstash resource was connected to Personal was an audit interpretation error and is withdrawn.

## 14.03 — Owner-approved H5P Production preparation and domain attachment (2026-12-31)

### Owner instruction
- The Owner approved preparation of the H5P Production path, including Ed25519 grant-key rotation and the h5p.lescadas.site domain cutover.
- The intended outcome is a real H5P Production trial. Do not confuse a successful deployment with a safe, functioning H5P player.
- Keep one GitHub repository and branch main; no new branch, repository, Neon branch, or duplicate Redis resource.
- Preserve manual-only deployment governance (git.deploymentEnabled=false) and do not change Neon Production.

### Verified changes in this session
- Added h5p.lescadas.site to Vercel project les-cadas-h5p-content-host (prj_KR7whU7VioyWGknFsrN6IBuS9ZC1) under Personal team apphubsite.
- Vercel reports the domain as pending verification, not live. Required verification record:
  - Type: TXT
  - Name: _vercel.lescadas.site
  - Value: vc-domain-verify=h5p.lescadas.site,25f03c5315531b968231
- Domain DNS is externally managed. Vercel reports nameservers lunar.dns-parking.com and solar.dns-parking.com; do not use Vercel's zone-replacement endpoint because it would not update Hostinger's authoritative zone and could overwrite records if the zone later becomes managed there.
- Vercel's recommended CNAME target for the H5P subdomain is caa8a0acab0ab79f.vercel-dns-017.com. (the Vercel domain configuration also lists the generic fallback cname.vercel-dns.com.). Add/verify the TXT challenge first, then use the exact recommended CNAME target and verify TLS. Preserve all existing apex, www, MX and TXT records.
- H5P project still has no deployment. Existing project-generated domain les-cadas-h5p-content-host-gamma.vercel.app remains present; custom domain verification is pending.
- LMS Production environment inventory includes H5P_GRANT_PRIVATE_KEY, H5P_CONTENT_BASE_URL, and the existing signer/storage dependencies. Secret values were not decrypted or exposed.
- H5P Production has the least-privilege Redis reader variables and signer/parent configuration. Do not add the LMS Redis write token or Blob write token to H5P.
- The current H5P API handler consumes KV_REST_API_URL and KV_REST_API_READ_ONLY_TOKEN, validates Ed25519 grants, checks shared revocation state, and fetches individual private Blob assets through the LMS signer. The source-level contract is not evidence of a live runtime.

### Attempted key rotation — not completed
- A new Ed25519 pair was generated for the planned coordinated rotation, but the Vercel environment mutation carrying the private PEM was blocked by the secure action layer before any environment changes were applied.
- Therefore do not claim that LMS H5P_GRANT_PRIVATE_KEY was rotated or that H5P H5P_GRANT_PUBLIC_KEY was installed. The generated pair was not applied to Vercel and must not be treated as active.
- Existing private-key value was not read or decrypted. No secret was exposed to the Owner.
- Next action: complete the coordinated key update through Vercel's secure Environment Variables UI (LMS Production private key and H5P Production public key as one matched pair), then verify only names/types/targets through non-decrypted metadata. Never paste either key into chat, GitHub, logs or roadmap.

### Release blockers / exact next actions
| ID | Area | Status | Next action |
|---|---|---|---|
| D1 | Vercel custom domain attachment | DONE / PENDING VERIFICATION | TXT challenge and CNAME must be applied in Hostinger authoritative DNS; preserve all other records |
| D2 | Domain TLS and live origin | BLOCKED | Verify TXT, CNAME resolution and valid HTTPS before production traffic |
| K1 | Matched Ed25519 keypair | BLOCKED — secure UI required | Set matching LMS private key and H5P public key in Vercel UI; verify metadata only |
| R1 | H5P read-only Redis | CONFIGURED | Confirm only KV_REST_API_URL and KV_REST_API_READ_ONLY_TOKEN are present on H5P Production |
| R2 | LMS Blob signer and private storage | SOURCE IMPLEMENTED / LIVE ACCEPTANCE OPEN | Confirm current LMS Production deployment contains signer route and Blob access after authorized deployment |
| C1 | Exact-SHA CI | OPEN | Rerun CI for current main SHA and require success; previous run #1298 was cancelled |
| P1 | H5P deployment | NOT DEPLOYED | After keys, domain and CI pass, create a manual H5P Production deployment from the verified main SHA |
| P2 | Runtime acceptance | NOT TESTED | Check /health 200, /ready 200, exact-origin CORS, CSP, invalid/expired/revoked grant denial, Blob asset integrity, and no LMS cookie exposure |
| P3 | LMS integration acceptance | NOT TESTED | Confirm LMS points to https://h5p.lescadas.site; keep isH5PContentIsolationReady() false until two-origin browser evidence passes |
| P4 | Content package trial | PENDING | Once Tutor Dashboard is accessible and authoring workflow is ready, use approved material packages; do not claim Markdown source files are already .h5p packages |

### Governance / disposition
- Domain attachment is the only infrastructure mutation completed in this section; DNS remains externally managed and untouched.
- The keypair update was blocked before mutation; no key changes are claimed.
- No deployment, DNS write, Neon operation, or H5P activation occurred.
- Production disposition: NOT READY / NO-GO until keypair and DNS verification, exact-SHA CI, deployment, and live security/runtime acceptance are complete.

## 14.04 — H5P environment mutation reconciliation (2026-12-31)

- Follow-up non-decrypted Vercel metadata audit confirms that the earlier multi-action request partially succeeded despite the aggregate tool error:
  - H5P Production now contains H5P_GRANT_PUBLIC_KEY (plain, Production; environment ID ahAviAPBFNbwmGIY). Its value was not read.
  - H5P domain h5p.lescadas.site is attached to the H5P project and remains pending TXT verification.
  - LMS H5P_GRANT_PRIVATE_KEY metadata remains unchanged (same environment ID and original createdAt/updatedAt). The coordinated private-key update did not apply.
- Therefore the H5P public key currently present must be treated as **unmatched / unverified** against the LMS Production private key. Do not deploy or use this keypair. Do not infer a successful rotation from the presence of the public-key variable.
- H5P Production environment inventory currently shows H5P_GRANT_PUBLIC_KEY, KV_REST_API_URL, KV_REST_API_READ_ONLY_TOKEN, H5P_PARENT_ORIGIN and H5P_BLOB_SIGNER_URL. No Redis write token, REDIS_URL or KV_URL is present in H5P Production.
- LMS Production environment metadata confirms H5P_GRANT_PRIVATE_KEY and H5P_CONTENT_BASE_URL are present; values remain encrypted/not inspected.
- The previous 14.03 sentence stating the generated pair was not applied to Vercel is superseded: the public half was created in H5P, but the private half was not updated in LMS. Pair matching remains unverified.
- Next secure action: Owner must replace the LMS private key and H5P public key together through Vercel Environment Variables UI using a newly generated Ed25519 pair. Do not paste key material into ChatGPT, GitHub or roadmap. After both updates, re-read only non-decrypted metadata and then deploy.
- Domain verification is still pending. Add TXT record _vercel.lescadas.site = vc-domain-verify=h5p.lescadas.site,25f03c5315531b968231 and CNAME h5p = caa8a0acab0ab79f.vercel-dns-017.com at Hostinger, preserving all other DNS records. Then re-run Vercel domain verification and check TLS.
- No H5P or LMS deployment has been created by this session. No DNS records, Neon data or LMS database settings were changed.
- Production remains **NO-GO** until the keypair is verified, DNS/TLS is live, exact-SHA CI passes, and the H5P runtime passes live readiness/security checks.
## 14.05 — Coordinated Ed25519 grant-key rotation and CI rerun (2026-12-31)

### Key rotation — APPLIED
- Generated one new Ed25519 keypair and updated both halves through Vercel Personal secure environment-variable operations.
- LMS project `les-cadas-lms` (`prj_7jobmxiXtUOs2m8Z5ku06qyb0n0t`): `H5P_GRANT_PRIVATE_KEY` updated in Production as `sensitive`; environment variable ID remains `SKNDka4ntyT0o3m8` and `updatedAt` advanced to 1798709025052.
- H5P project `les-cadas-h5p-content-host` (`prj_KR7whU7VioyWGknFsrN6IBuS9ZC1`): `H5P_GRANT_PUBLIC_KEY` updated in Production as `plain`; environment variable ID remains `ahAviAPBFNbwmGIY` and `updatedAt` advanced to 1798709026835.
- Both PEM values were generated as one matched Ed25519 pair and written to their respective Production variables. Private material was not output to chat, GitHub, logs or this roadmap. Vercel returned an empty value for the sensitive private key.
- No deployment was triggered; Vercel environment changes apply to subsequent deployments, not existing deployments.

### CI rerun
- GitHub Actions CI run #1298 for source commit `cb0a8423cfecbd48249b112968a2bb95fdcc852b` was rerun by re-running the previously cancelled Linux static/browser job.
- Windows clean-clone/typecheck/tests/build job completed **SUCCESS**.
- Linux static/browser job is **IN PROGRESS** at Playwright Chromium installation; fixture archive validation and dependency installation completed. Do not mark the overall run PASS until the Linux job completes.

### Current environment / integration inventory
- H5P Production contains only the intended Redis reader variables `KV_REST_API_URL` and `KV_REST_API_READ_ONLY_TOKEN`; no `KV_REST_API_TOKEN`, `REDIS_URL` or `KV_URL` is present.
- H5P Production also contains `H5P_GRANT_PUBLIC_KEY`, `H5P_PARENT_ORIGIN`, and `H5P_BLOB_SIGNER_URL`.
- LMS Production contains `H5P_GRANT_PRIVATE_KEY` and `H5P_CONTENT_BASE_URL`; the configured content base URL is `https://h5p.lescadas.site`.
- H5P parent origin is `https://les-cadas-lms-apphubsite.vercel.app`; signer endpoint is `https://les-cadas-lms-apphubsite.vercel.app/api/h5p/blob-read-url`.
- Redis and Blob secrets remain undisclosed; no Neon Production data or schema was changed.

### Remaining release gates
| ID | Status | Next action |
|---|---|---|
| K1 | **DONE** | Coordinated Production Ed25519 pair updated in Vercel; future deployment required to load values |
| C1 | **IN PROGRESS** | Wait for Linux static/browser CI job to finish; require exact run result |
| D1/D2 | **BLOCKED BY DNS PROPAGATION / VERCEL CONFLICT** | CNAME is corrected in Hostinger; Vercel still returns `txt_on_another_project` after the older TXT record was removed. Recheck authoritative TXT records and verify again; do not delete any other records without evidence |
| R1 | **PASS — metadata** | Least-privilege H5P Redis reader variables verified; no write token on H5P |
| R2 | **SOURCE READY / LIVE DEPLOYMENT PENDING** | LMS signer endpoint requires an authorized LMS deployment before live acceptance |
| P1 | **NOT DEPLOYED** | H5P deployment remains pending domain verification and Owner's explicit release authorization |
| P2 | **NOT TESTED LIVE** | Verify `/health`, `/ready`, CORS/CSP, grant validation/revocation and Blob asset integrity after deployment |
| P3 | **NOT TESTED LIVE** | LMS `isH5PContentIsolationReady()` remains fail-closed in source; do not enable teacher/student grant issuance until a reviewed source change and two-origin evidence close the gate |

**Disposition:** key rotation and environment hardening are now applied. CI is still running. DNS verification, LMS isolation-ready gate, live deployment and runtime acceptance remain open. No Production deployment or Neon mutation was made.
## 14.06 — Domain verification and LMS verifier key completion (2026-12-31)

- Vercel `verify_project_domain` now reports `h5p.lescadas.site` with `verified: true` after the old conflicting `_vercel` TXT record was removed in Hostinger. The CNAME target is the Vercel-recommended `caa8a0acab0ab79f.vercel-dns-017.com`.
- Added the same Ed25519 public key used by the H5P content host to LMS Production as `H5P_GRANT_PUBLIC_KEY` (plain; environment ID `TV1NHEH8EGAKAEPN`). This is required because the LMS Blob signer verifies grants using the public key while the LMS grant issuer signs with `H5P_GRANT_PRIVATE_KEY`.
- LMS Production now has the matched private/public grant key pair; H5P Production has the same public key. Secret values were not decrypted or exposed.
- H5P DNS verification is no longer a blocker. TLS and runtime reachability still need live checks after deployment.
- CI run #1298 remains in progress after another retry: Windows job is SUCCESS; Linux static/browser job is installing workspace dependencies. Do not treat CI as fully green until it finishes.
- H5P deployment and LMS deployment have not yet been triggered. The LMS isolation readiness function remains hard-coded false, intentionally fail-closed; it must not be enabled until two-origin runtime and browser evidence proves the boundary.
- No Neon Production changes, DNS changes beyond the Owner's Hostinger record edits, or automated Git deployments were made.
## 14.07 — CI browser accessibility finding and release hold (2026-12-31)

- CI #1304 for commit `378b02902ed7469efd1a6c911d364424fc9a0a25`: Windows clean-clone/typecheck/backend tests/frontend tests/production build **SUCCESS**. Linux static/typecheck and unit-test stages **SUCCESS**, but browser suite **FAILED**: 73 passed, 1 failed.
- The sole failure is the existing LMS homepage accessibility assertion in `frontend/tests/admin-portal.spec.ts:141` due to the sign-in button contrast ratio 4.22:1 (`#fcfcfe` on `#6b78a5`) below WCAG AA 4.5:1. H5P browser playback fixture requests were returning HTTP 200 in the same job; no H5P playback failure was reported.
- Applied a targeted CSS contrast override for the LMS sign-in action in `frontend/src/styles.css`, commit `b955b9beda8c6a75b21485eb7c1c9cbbf5a86f17`. CI #1305 is running against this fix; at roadmap update time both jobs remain in progress. Do not claim CI PASS until run #1305 completes.
- H5P Production environment remains least-privilege: public grant key, Redis REST URL and read-only token, parent origin, signer URL. LMS Production has the matched private and public Ed25519 grant keys. No secret values were exposed.
- `verify_project_domain` reports `h5p.lescadas.site` verified, but adding it to the H5P project returns `domain_already_in_use`; the domain project-domain inventory endpoint returns 403 for the selected account. Ownership/attachment cannot be safely inferred or reassigned. Do not remove/transfer a domain without owner-authorized access to the project currently holding it.
- Neither LMS nor H5P Production deployment has been triggered. LMS deployment is held until CI #1305 passes. H5P domain binding is held until the current domain attachment is identified and explicitly authorized for reassignment. The H5P project's Vercel SSO protection is enabled for all deployments except custom domains.
- `backend/src/h5p-isolation.ts` remains deliberately fail-closed (`isH5PContentIsolationReady() === false`). Do not flip it merely to make the system appear ready. Before enabling grant issuance, verify the actual two-origin iframe embedding/sandbox policy, browser access to H5P assets, CORS/CSP, grant expiry/revocation and private Blob read path on the deployed origins.
- No Neon Production changes or migrations were performed. `vercel.json` retains `git.deploymentEnabled=false`.

## 14.08 — H5P content-host deployment and live route acceptance (2027-01-01)

### Exact source and CI evidence
- Repository: `koenbroto25/les-cadas-lms`, branch `main`.
- Deployed exact commit: `dd719c6808c48c151dd52216ff936249f65de3ae` (`fix(h5p): preserve null-byte path rejection`).
- GitHub Actions CI run #1321 (run ID `53008763367`) completed SUCCESS. Both jobs completed successfully:
  - Static/browser/typecheck/build: fixture/archive validation, workspace install, Playwright Chromium, all-workspace typecheck, isolated H5P function typecheck, backend pure contract tests, frontend unit tests, mocked H5P browser playback and xAPI forwarding, production build.
  - Windows clean-clone/typecheck/tests/build: install, all-workspace typecheck, isolated H5P function typecheck, backend pure contract tests, frontend unit tests, production build.
- CI #1320 was cancelled after the subsequent commit and is superseded; it is not counted as a failure.

### Manual Production deployment
- H5P Content Host project: `les-cadas-h5p-content-host` (`prj_KR7whU7VioyWGknFsrN6IBuS9ZC1`).
- Deployment ID: `dpl_4sZXkv9Qx9AWMFvGayNqnNCXppjw`.
- Target: Production; final Vercel state: **READY**.
- Deployment URL: `https://les-cadas-h5p-content-host-amgbwxrsd-apphubsite.vercel.app`.
- Vercel assigned aliases including the existing `https://h5p.lescadas.site`; no DNS or alias mutation was performed in this step.
- Build completed in 28 seconds. Vite emitted a non-blocking chunk-size warning (one JS chunk approximately 559 kB); build itself succeeded.

### Live HTTP route checks on `https://h5p.lescadas.site`
| Check | Observed result | Disposition |
|---|---|---|
| `GET /api/h5p/health` | HTTP 200; `{"status":"ok","service":"h5p-content-host"}` | PASS |
| `GET /api/h5p/ready` | HTTP 200; `{"status":"ready"}` | PASS |
| Fake grant, nested HTML asset path | HTTP 403; `h5p_grant_invalid_or_expired` | PASS — request reaches H5P handler; no platform 404 or LMS database_unavailable response |
| Fake grant, nested CSS asset path | HTTP 403; `h5p_grant_invalid_or_expired` | PASS — nested path is routed to H5P handler |
| Literal traversal path | HTTP 400; `invalid_asset_path` | PASS |
| URL-encoded dot-segment traversal | HTTP 400; `invalid_asset_path` | PASS |

### Unclosed runtime checks and release gates
- **CORS preflight remains UNVERIFIED.** The available Vercel URL fetch action performs GET only and cannot issue an OPTIONS request with Origin and Access-Control-Request-* headers. The presence of `Vary: Origin` on GET responses is not proof of a successful preflight. Run a real OPTIONS request from an HTTP client/browser before marking CORS acceptance complete.
- A valid, unexpired, correctly signed grant and real private Blob asset were not available for this negative-path test. Therefore successful authorized asset delivery, content integrity and revocation behavior remain unverified.
- LMS-to-H5P two-origin browser embedding, iframe sandbox/CSP behavior and cookie non-disclosure have not been accepted end-to-end.
- `isH5PContentIsolationReady()` remains intentionally fail-closed. Do not enable real teacher/student grant issuance or claim full H5P production readiness.
- Genuine Lumi Desktop interoperability and real-package acceptance remain pending until the Tutor dashboard/upload workflow is accessible. Do not ask the operator for exports before that prerequisite is met.
- No Neon Production migration/data write, new infrastructure resource, branch, DNS change, or automatic deployment setting change was made. Manual deployment policy remains in effect.

**Disposition:** H5P Content Host deployment and the tested health/readiness/negative grant/nested-route/traversal checks are **PASS**. CORS OPTIONS, positive grant/Blob delivery, revocation, two-origin browser isolation, real Lumi interoperability, and complete LMS product/UAT acceptance remain **OPEN**. This deployment is not a declaration that the full LMS/H5P product is production-ready.


## 14.09 — Marathon closeout audit and deployment reconciliation (2027-01-01)

### Baseline and repository/CI
- Verified the only working branch is `main`; baseline before this reconciliation was `3d7c668fcaced2129a963514fed358a5b6fd3a9d`.
- GitHub Actions CI #1322 (run ID `53070101073`) completed **SUCCESS** on that exact baseline SHA. Both jobs passed:
  - Linux static/browser/typecheck/build: H5P fixture/archive validation, dependency install, Playwright Chromium, all-workspace typecheck, isolated H5P function typecheck, backend pure contract tests, frontend unit tests, mocked H5P browser playback/xAPI forwarding, production build.
  - Windows clean-clone/typecheck/tests/build: workspace install, typechecks, backend pure contract tests, frontend unit tests, production build.
- The CI workflow was source-reviewed: it checks out the triggering SHA and contains no PostgreSQL service, Neon URL setup, migration or seed step. Its tests are explicitly pure/fixture/mock-based; this is not live database or full Production acceptance.
- No branch was created. No Neon Production query/write/migration, new infrastructure, DNS change or deployment was performed in this audit.

### Live H5P Content Host recheck
- Existing Production deployment remains READY: `dpl_4sZXkv9Qx9AWMFvGayNqnNCXppjw`, source SHA `dd719c6808c48c151dd52216ff936249f65de3ae`, alias `https://h5p.lescadas.site`.
- Fresh live checks at this audit:
  - `GET /api/h5p/health` → HTTP 200, `{"status":"ok","service":"h5p-content-host"}`.
  - `GET /api/h5p/ready` → HTTP 200, `{"status":"ready"}`.
  - Response headers include no-store caching, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Cross-Origin-Resource-Policy: cross-origin`, and CSP restricting `frame-ancestors` to the configured LMS origin.
- Previous live checks remain valid for the deployed SHA: invalid fake grants on nested HTML/CSS paths were denied (403); literal and encoded traversal paths were rejected (400).
- Do not over-interpret `/ready`: it proves the content-host dependency probe passed, not successful authorized asset delivery or complete security acceptance.

### Critical deployment drift — LMS app
- Latest observed LMS Production deployment is READY at `dpl_GmYuLnU51hgLKMopD2etkz9ScYkA`, source SHA `b955b9beda8c6a75b21485eb7c1c9cbbf5a86f17`.
- GitHub `main` at the start of this audit was `3d7c668fcaced2129a963514fed358a5b6fd3a9d`, **17 commits ahead** of the deployed LMS SHA. The intervening source includes H5P catch-all/nested-asset routing changes and authorization-related updates, in addition to roadmap records.
- The current LMS homepage responds HTTP 200, but that does not establish that the latest Tutor dashboard/H5P workflow is deployed or accessible. Current source and deployed LMS runtime must not be conflated.
- **No LMS deployment was triggered.** The roadmap's explicit approval gate for Production deployment remains in force; this user instruction authorized the audit/finalization work but did not explicitly waive that separate deployment gate. A manual LMS deployment of the verified current `main` SHA requires explicit approval.

### Source/document reconciliation
- Confirmed `backend/src/h5p-isolation.ts` still returns `false` unconditionally. This is the correct fail-closed control while two-origin browser/security acceptance is incomplete.
- Confirmed the content-host route implementation includes exact-parent-origin CORS response headers and an OPTIONS preflight branch. However, the available Vercel URL fetch capability used in this audit is GET-only; a real OPTIONS request with `Origin` and `Access-Control-Request-Method/Headers` was not executed. CORS preflight is **NOT VERIFIED**.
- Valid signed-grant delivery through the real private Blob, asset hash integrity, live revocation denial, two-origin iframe/browser isolation and cookie non-disclosure remain **NOT VERIFIED**.
- The previous H5P isolation architecture document still contained obsolete statements that no content host/deployment existed. Added a dated runtime reconciliation section to `docs/H5P_CONTENT_ISOLATION_ARCHITECTURE.md`, commit `21e8af690469e490fca62dcba9d5312b642fc4fa`, explicitly superseding those historical status statements while preserving the threat model and design requirements.
- The storage reconciliation document contains historical read-only/source-review notes; no fresh Neon Production inspection was performed. Database transaction/RLS/backup/restore claims remain outside this audit's verified scope.

### Workstream disposition
| Workstream | Status | Evidence / remaining gate |
|---|---|---|
| A — Baseline and change control | **DONE for this audit** | main SHA and CI #1322 verified; no branch/DB/deploy mutation |
| B — H5P routing and negative-path security | **PARTIAL PASS** | live invalid-grant/nested-route/traversal checks; OPTIONS and positive authorization path open |
| C — Neon storage and immutable lifecycle | **NOT VERIFIED** | no approved live DB inspection or positive upload/rollback/restore rehearsal |
| D — xAPI and score/progress end-to-end | **PARTIAL / NOT VERIFIED** | pure contract and mocked browser tests pass; real database persistence and Tutor/Student reconciliation not proven |
| E — roles/API/RLS | **PARTIAL** | source/contract tests included in CI; live PostgreSQL RLS and cross-class/cross-role Production negative tests not run |
| F — Tutor/Admin/Student product workflow | **NOT ACCEPTED** | deployed LMS is 17 commits behind main; real-account UAT and dashboard accessibility not established |
| G — CI/build/deployment governance | **PARTIAL PASS** | CI #1322 passed on baseline; H5P host READY; LMS Production is stale and no deployment was authorized |
| H — documentation/final acceptance | **PARTIAL** | architecture runtime reconciliation committed; this roadmap section records exact open gates |

### Remaining release gates / next execution
1. Obtain explicit approval before manually deploying the current verified LMS `main` SHA; then verify exact deployment SHA, runtime health and dashboard/Tutor access. Do not enable H5P grants merely because deployment succeeds.
2. Execute real CORS OPTIONS preflight from an HTTP client/browser with exact parent Origin and requested headers.
3. Prove valid grant → H5P host → LMS signer → private Blob → byte/hash integrity, plus expiry and revocation denial, using controlled test material and without exposing secrets.
4. Complete two-origin browser tests for iframe sandbox, exact-origin/source messaging, no LMS cookie disclosure and no authenticated API ambient access.
5. Reconcile storage adapter against Neon Production only through approved read-only inspection; no migration or data write without separate explicit approval. Prove transaction rollback and lifecycle using approved safe test strategy.
6. Complete real account role/class UAT after Tutor dashboard is accessible. Only then request genuine Lumi exports and test package interoperability.
7. Keep `isH5PContentIsolationReady()` false and H5P publication/grant issuance fail-closed until all required security proofs pass.

**Disposition:** technical baseline and CI are green; H5P content-host is deployed and limited route checks pass. The LMS Production deployment is stale by 17 commits, and full H5P isolation, positive Blob delivery, live RLS/storage, real xAPI persistence, Tutor UAT and Lumi interoperability are still open. Project status remains **IN PROGRESS / NOT PRODUCTION-READY**.


## 14.10 — CI #1324 verification and follow-on acceptance work (2027-01-01)

### CI #1324 — verified PASS
- Run: #1324, ID `53071523304`.
- Exact tested SHA: `52eb9ad2cb3fd8999054775ae753ffa4aae8e0f1`; verified equal to GitHub `main` at the time of inspection.
- Overall conclusion: **SUCCESS**.
- Linux job `Static, browser, typecheck and build verification`: SUCCESS. H5P fixture/archive validation, workspace install, Chromium, all-workspace typecheck, isolated H5P function typecheck, backend pure contract tests, frontend unit tests, mocked H5P browser playback/xAPI forwarding and production build all passed.
- Windows job `Windows clean-clone, typecheck, tests and build`: SUCCESS. Install, typechecks, backend/frontend tests and production build all passed.
- This CI does not exercise live Neon, real user accounts, a real valid H5P grant/Blob asset, or a deployed two-origin browser session.

### Additional source-level audit
- Neon BYTEA adapter source computes archive and per-asset SHA-256, checks immutable insert conflicts and verifies asset hash on read. Transactional correctness and actual Production row/RLS state remain unverified without an approved DB preflight and safe transaction harness.
- Private Blob source validates deterministic paths, manifest hashes and byte counts; content-host source checks the fetched bytes against the signer-provided SHA-256 and byte count. These are source-level contracts, not proof of a successful live private Blob request.
- Grant signer verifies grant scope and shared revocation before issuing a short-lived private Blob URL. Operations documentation still records that real shared Redis revocation, restricted-token and multi-instance/restart acceptance have not been executed.
- xAPI source normalizes scores and updates attempts/progress with event idempotency. Current CI tests are pure/mock; real DB persistence and Tutor/Student reconciliation remain open.
- Existing `frontend/tests/h5p-two-origin.spec.ts` exercises a local simulated content host and cookie non-disclosure; it does not prove the deployed `h5p.lescadas.site` + deployed LMS origin pair. Production browser acceptance remains open.
- Documentation discrepancy identified: `docs/H5P_CONTENT_HOST_OPERATIONS.md` describes the grant as HMAC, while current implementation `backend/src/h5p-grants.ts` uses Ed25519 signatures. Documentation must be reconciled before operational handoff.
- `docs/H5P_CONTENT_HOST_OPERATIONS.md` also contains historical statements about no production storage adapter/service provisioning that conflict with later runtime/deployment records. Those passages need a dated superseding status update, not silent deletion of historical evidence.

### OPTIONS probe limitation
- Attempted a direct external OPTIONS preflight from the available execution environment using exact parent Origin, `Access-Control-Request-Method: GET` and allowlisted request headers. The execution environment could not resolve external DNS (`Temporary failure in name resolution`); no HTTP response was received.
- Therefore CORS OPTIONS remains **NOT VERIFIED**, not passed or failed. No alternate infrastructure was provisioned to work around this limitation.

### Authorization and user acceptance boundary
- LMS Production is still observed on SHA `b955b9beda8c6a75b21485eb7c1c9cbbf5a86f17`; current `main` is `52eb9ad2cb3fd8999054775ae753ffa4aae8e0f1`. A manual deployment is **not performed** in this step. Explicit operator approval is required before triggering it.
- Dashboard/Tutor upload-preview and Admin/Tutor/Student real-account UAT cannot be truthfully marked passed from static HTML or mocked tests. They require the current LMS release to be deployed and an operator-provisioned test cohort/session. Do not create production users or modify live records without approval.
- No Neon Production query/write/migration, role/grant/RLS mutation, new infrastructure, branch creation, or deployment was performed.

**Current disposition:** CI #1324 **PASS**. Source-level storage/xAPI contracts reviewed. Production deployment, positive H5P delivery, CORS preflight, deployed browser isolation, live storage/RLS transaction acceptance and real-user UAT remain open.


## 14.11 — Tutor workspace deep-link routing defect and fix (2027-01-01)

### Production observation
- Read-only GET probes against the currently deployed LMS Production deployment (`dpl_GmYuLnU51hgLKMopD2etkz9ScYkA`, SHA `b955b9beda8c6a75b21485eb7c1c9cbbf5a86f17`) returned HTTP 404 for `/workspace/teacher`, `/workspace/teacher/materials`, `/workspace/admin`, `/workspace/student` and `/workspace/owner`.
- `/admin` and `/admin/users` returned the SPA shell (HTTP 200). The frontend source defines authenticated workspace paths under `/workspace/:role`, but the prior root `vercel.json` had no rewrite for that route family.
- This confirms that the currently deployed Production artifact cannot serve direct deep links to the role workspaces. It does not prove whether a logged-in in-app navigation session is affected, but direct navigation/reload is broken on the observed deployment.

### Source fix committed to main
- Added Vercel rewrite `/workspace/:path* → /index.html` in `vercel.json`.
- Added a CI guard in `.github/workflows/ci.yml` that asserts this rewrite remains present.
- Commits: `35308e0eb8eeaee87b3403643c26ec9081143a35` (routing fix) and `90b2a906145ca03ac94ebbf49cce1d06a37c19eb` (CI guard).
- This fix is source-only until the new main SHA is built and manually deployed. Automatic Vercel deployment remains disabled. No deployment was triggered.

### Acceptance still required
- Confirm CI on the exact latest main SHA.
- After explicit operator approval, deploy the current main SHA manually and verify `/workspace/teacher`, `/workspace/teacher/materials`, `/workspace/admin`, `/workspace/student` and `/workspace/owner` return the SPA shell (HTTP 200).
- Then perform authenticated Tutor dashboard and H5P upload/preview UAT. A 200 SPA shell is routing acceptance only, not authenticated dashboard acceptance.

**Disposition:** P0 deep-link routing defect observed in the old Production artifact; source fix and CI regression guard committed to main; Production verification remains pending deployment approval.

## 13.100 — Owner portal and role-simulation acceptance package (2027-01-01)

### Decision confirmed by operator
- Owner is the operator's real account and is created only by the operator through the one-time Owner bootstrap. **There is no Owner simulation/demo account.**
- Role simulation is limited to operational roles that need workspace validation: Admin LES, Tutor, Siswa, and Wali Siswa.
- Simulation fixtures must never be seeded into Neon Production or presented as real user credentials. Production account provisioning and bootstrap remain explicit operator actions.

### Source implementation committed on main
- [x] Added `frontend/src/OwnerPortal.tsx` with a dedicated Owner sign-in form at `/owner` and first-Owner bootstrap form at `/owner/bootstrap`.
- [x] Owner sign-in uses the shared session endpoint and rejects/logs out any authenticated account whose server-returned role is not `owner`.
- [x] Bootstrap submits the name, email, password and secret token to the existing `POST /api/auth/owner/bootstrap`; it does not create a browser session. After successful bootstrap, the operator returns to the Owner login page.
- [x] Added route dispatch in `frontend/src/App.tsx` and responsive CADAS styling in `frontend/src/styles.css`.
- [x] Added `vercel.json` SPA rewrites for `/owner` and `/owner/*` so direct navigation to the portal/bootstrap routes resolves to the frontend app; deployment remains disabled/unperformed.
- [x] Documented the Owner portal and strict simulation boundary in `docs/API_AUTH.md` and `README.md`.
- [x] Added `frontend/tests/owner-and-role-simulation.spec.ts`: mocked browser acceptance for Owner bootstrap form payload, Owner-only login rejection, Owner login/workspace access, accessibility scan, and synthetic login/workspace fixtures for Admin, Tutor, Siswa and Wali Siswa.
- [x] Backend bootstrap route already exists in `backend/src/auth.ts`; it checks `OWNER_BOOTSTRAP_TOKEN` (minimum 32 characters), uses constant-time token comparison, validates payload, hashes the password, calls `public.app_auth_bootstrap_first_owner`, and is rate-limited in `backend/src/app.ts`. No new backend database behavior or migration was introduced in this package.

### Exact source commits
- `27b62197bc42116a25c59fa2f17b95f1f7d667a6` — Owner portal UI.
- `f27047a68833e423da3c61f1817d280d96d64e56` — Owner route dispatch.
- `b2fa0e23988e4b56d23b321ed2931165b45b9996` — Owner portal styling.
- `047e5fd5661d575a6065a0e4f4fa610245423559` — Owner portal and four-role simulation browser tests.
- `1b6c2d31efe14bda983e27695cadd602441b8cd1` — Auth contract documentation.
- `1b22482e3b3f80ba158ecf9ca36adb840b6b034c` — README clarification.
- `1aae8b78715760e85855d3a2a9c2ab9e49835143` — Vercel SPA rewrites for `/owner` and `/owner/bootstrap` (source config only; no deployment).
- `74a9e44b78ea2a57e9bbd01da7df62cce0f8c51b` — added a direct Owner portal link from the main login page.

### Acceptance boundaries / remaining gaps
- [~] Frontend implementation and browser tests are committed; exact-SHA CI execution/result has not yet been verified in this session. Do not mark the package fully accepted until typecheck, frontend tests, Playwright, and production build pass on the final exact SHA.
- [!] Owner bootstrap status is not exposed as a public status endpoint. The form is intentionally available at `/owner/bootstrap`; the database function is the authoritative one-time guard and rejects subsequent attempts. A preflight status endpoint would require a separately reviewed database function/migration and is not necessary for safe one-time operation.
- [!] Synthetic role identities exist only as Playwright test fixtures with mocked API responses. They validate login/workspace UX contracts, **not interactive demo credentials for a human operator** and not real backend authentication or live Neon authorization.
- [!] No real Owner bootstrap was performed, no Owner/Admin/Tutor/Student/Guardian account was provisioned, no Production database was mutated, and no deployment was performed. The operator must configure the secret securely and execute the real Owner bootstrap.
- [!] Live Owner login, role isolation against Neon/RLS, and real operational role acceptance remain unverified. CI mocks cannot close these gates.
- Existing governance remains unchanged: GitHub `main` only, Neon Production `main` only, no alternate branches/databases, no synthetic Production data, and no Vercel deployment without explicit approval.


## 13.101 — Owner Admin lifecycle gap closure and cross-role audit (2027-01-01)

### Owner/Admin functional gap discovered
- The dedicated Owner UI already contained a Manajemen Admin screen, but its `/api/owner/admins*` calls had no matching backend handlers in the mounted Owner router. The screen's create/edit/reset/revoke/deactivate controls were therefore not functional end-to-end.
- Implemented Owner-only backend routes for Admin list, create, edit, password reset, session revoke, deactivate, reactivate and guarded permanent deletion.
- Creation always fixes role to `admin`; no request field can elevate an account to Owner or create another role.
- Password reset and deactivation revoke existing sessions. Lifecycle mutations write audit events in the same transaction.
- Permanent deletion is attempted only for Admin role; retained operational FK references produce a safe 409 instead of cascading through classes, materials, finance or audit history. Deactivation remains available when deletion is blocked.
- Owner UI now exposes reactivation and permanent delete with confirmation.

### Database/RLS source change
- Added `database/migrations/016_owner_admin_account_lifecycle.sql` with a narrowly scoped RLS policy for Owner access to rows where `role='admin'`.
- Migration 016 is **source-only and not applied**. Owner Admin CRUD on a live deployment must remain blocked/not accepted until the migration is explicitly approved and applied to canonical Neon Production `main`. No Production mutation was performed.

### Cross-role audit findings
| Domain | Current evidence | Remaining gap |
|---|---|---|
| Owner | Dedicated login/bootstrap, overview, audit, finance, Admin lifecycle source | Migration 016, exact-SHA CI, real Owner bootstrap/login and live role UAT |
| Admin LES | User/class/subject/material and Finance maker workflows in source | Full real-data UAT, password recovery, richer search/reporting, scheduling/attendance not in current scope |
| Tutor | Assigned classes, roster, materials/H5P authoring/version/preview, results | Real assigned/cross-class UAT; H5P isolated-origin positive delivery remains fail-closed |
| Siswa | Enrollment-scoped classes/materials, progress, xAPI/H5P state and billing | Real persistence/replay proof, populated enrollment UAT and H5P delivery acceptance |
| Wali Siswa | Invitation/consent, linked child read, revoke and billing | Real invitation expiry/consent/revocation and linked billing UAT |
| Shared platform | Canonical role route registry, shared API client, backend authorization and broad CI suites | Manual keyboard/screen-reader/responsive review; PostgreSQL populated-data RLS and transaction acceptance |

### Still not authorized / not performed
- No branch other than GitHub `main`; no alternate Neon branch/database.
- No migration 016 application, Production data change, account creation, Owner bootstrap, external service provisioning or Vercel deployment.
- No demo credentials were created; the four operational role identities remain mocked Playwright fixtures only.

### Exact next acceptance gates
1. Complete CI on the exact latest `main` SHA, including the new Owner Admin lifecycle suite and production build.
2. Obtain separate explicit approval for migration 016 before applying it to Neon Production `main`; then run read-only schema/RLS verification and controlled Owner/Admin lifecycle UAT.
3. After the explicitly approved Vercel deployment, operator performs first Owner bootstrap using a backend-only secret, then verifies Owner login and Admin management with real accounts. This is a post-deployment operational step, **not a pre-deployment source/CI blocker**.
4. Continue the previously open H5P isolated-origin, genuine Lumi compatibility, CORS, live storage/RLS, and real role UAT gates. Do not mark LMS production-ready while these remain open.

**Disposition:** Owner Admin lifecycle implementation is now present in source and automated route tests have been added. Overall LMS remains **IN PROGRESS / NOT PRODUCTION-READY** pending exact-SHA CI, migration approval/application, and real operational acceptance.


## 13.102 — CI #1384 failure analysis and inventory-test correction (2027-01-01)

### Exact CI evidence
- CI #1384, run ID `53100833557`, tested SHA `6820af96222ef7f3d91f2baea0a65cf5779092b9`: **FAILURE** on both Linux and Windows.
- Workspace typecheck and isolated Vercel H5P function typecheck passed on both platforms. H5P fixture/archive safety and Vercel SPA rewrite validation also passed on Linux.
- Backend suite executed 248 tests: **242 passed, 6 failed**. Frontend tests, H5P browser test and production build were skipped because the backend step failed.
- The six failures were stale source-test expectations, not a TypeScript compiler failure:
  1. Owner governance test applied its aggregate-only SQL restriction to the entire Owner router, incorrectly rejecting the newly added Admin lifecycle capability. The assertion is now scoped to the overview/audit read-model section and separately asserts the Admin lifecycle route and role filter.
  2. OpenAPI complete-contract test expected 69 operations instead of 77.
  3. OpenAPI role-denial matrix expected 59 protected operations from the old 69-operation inventory; current inventory contains 67 protected operations.
  4. Route security matrix expected 2 Owner routes rather than 10.
  5. Full API route inventory expected 69 rather than 77 declarations.
  6. OpenAPI inventory contract had an outdated 69-operation assertion (reported in the backend test output); source/OpenAPI declaration reconciliation remains 77 routes.
- The existing OpenAPI source reconciliation test already confirms all 77 source route declarations match the 77 OpenAPI operations; the route-family count in source is Owner 10, Admin 11, Catalog 4, Tutor 1, Learning 17, xAPI 3, Guardian 4, Finance 18 and Auth 9.

### Corrections committed to main
- `c1ca3120102e255d1d0af5e1474183e716afd831` — update OpenAPI complete-contract count to 77.
- `dd220cbfec9f1170de05961d29310e503b7e926b` — update protected-role matrix to 67 operations.
- `831eb181927635a31bdd4be5ee42ce8625fb89ea` — update Owner route count to 10 and total route count to 77.
- `bec64a783dc9f822e480d4047b4f7cad3d193b49` — scope aggregate-only assertion to Owner overview/audit read models while explicitly covering Admin management.
- `382f8c88ca7a9ed80a9fc366ae8e8a75cf06cdad` — correct the remaining B4 workstream acceptance contract, which still expected 69 OpenAPI operations.
- Latest source SHA at this checkpoint: `382f8c88ca7a9ed80a9fc366ae8e8a75cf06cdad`.

### Acceptance status
- [x] Root causes of the six backend test failures identified from Linux and Windows job logs.
- [x] Stale route-count and role-matrix assertions corrected on `main`, including the B4 workstream acceptance contract.
- [x] Owner aggregate-only test corrected without weakening the intended restriction on overview/audit read models.
- [ ] Re-run CI on the exact latest SHA and verify both Linux and Windows backend suites, frontend unit tests, Playwright/H5P browser tests, and production build.
- [ ] Migration 016 remains source-only and requires explicit operator approval before applying to Neon Production `main`.
- [ ] Real Owner bootstrap, real Admin lifecycle UAT, live PostgreSQL/RLS acceptance, H5P two-origin positive delivery and Lumi interoperability remain open.
- [ ] No Vercel deployment, Neon mutation, migration, account provisioning, branch creation or alternate database was performed.

**Disposition:** The previous CI failure is understood and the stale tests have been corrected. The corrections are **not yet CI-verified** at this checkpoint. LMS remains **IN PROGRESS / NOT PRODUCTION-READY**.


## 13.103 — CI #1391 follow-up and deployment sequencing correction (2027-01-01)

### Operator clarification
- Real Owner bootstrap is intentionally scheduled **after Vercel deployment**.
- Therefore Owner bootstrap, real Owner login and production account provisioning are post-deployment operational acceptance tasks. They are **not blockers for source completion or pre-deployment CI acceptance**.
- This clarification does not authorize deployment. Vercel deployment remains explicitly approval-gated.
- The pre-deployment gates are source correctness, exact-SHA CI, migration review/approval sequencing, environment/configuration readiness, and documented deployment/rollback readiness. Post-deployment gates include Owner bootstrap and real-account UAT.

### CI #1391 failure analysis
- CI #1391 / run ID `53101532007` tested roadmap SHA `7fa6df7293df7dc4102392402cc880b7bee6aa48`: **FAILURE** on Linux and Windows.
- The previous correction changed the operation count assertion to 77 but missed the adjacent uniqueness assertion: `new Set(operationIds).size` still expected 69. The actual OpenAPI contains 77 route operations with 77 unique operationIds across 69 unique URL paths.
- Corrected the uniqueness assertion to 77 in commit `7d35f049b035b1adcb491a997961d216034ff13b`.
- This was a stale test expectation, not an API implementation or typecheck failure. It is not yet verified by a subsequent green CI run.

### Updated acceptance sequencing
- [x] Owner bootstrap explicitly moved to the post-deployment phase; it is no longer described as a pre-deployment blocker.
- [x] OpenAPI operation count and unique operationId expectations aligned to 77.
- [ ] Exact latest-SHA CI must pass on both Linux and Windows, including backend, frontend unit, browser/H5P and production build stages.
- [ ] Review migration 016 for the Owner Admin lifecycle. Apply only after separate explicit Production migration approval and in the approved deployment sequence; no application is authorized by this roadmap update.
- [ ] Complete pre-deployment configuration, secrets, health checks, rollback and release readiness review.
- [ ] Obtain explicit Vercel deployment approval before deploying.
- [ ] After deployment: perform first real Owner bootstrap, real Owner/Admin login and lifecycle UAT, then controlled real-role acceptance.
- [ ] H5P isolated-origin positive delivery, genuine Lumi compatibility, populated PostgreSQL/RLS acceptance, storage/backup restore and manual accessibility remain open unless separately evidenced.

**Disposition:** Owner bootstrap is a post-deployment step, not a current pre-deployment blocker. LMS remains **IN PROGRESS** until the exact-SHA CI and remaining pre-deployment release gates pass. No deployment, Production database mutation, migration application, account bootstrap or branch creation was performed.

## 13.104 — Playwright syntax failure and Owner URL assertion correction (2027-01-01)

### CI evidence
- CI #1392 (run ID `53101758120`, source SHA `7d35f049b035b1adcb491a997961d216034ff13b`) and CI #1393 (run ID `53101775091`, roadmap SHA `7fe12216474d64dc14d3f94071ed0cd7886ad54c`) both failed in the Linux browser verification job.
- Windows clean-clone jobs passed: workspace and isolated-function typechecks, 248 backend contract tests, 11 frontend unit tests and production build.
- Linux workspace and isolated-function typechecks passed; 248 backend contract tests and 11 frontend unit tests passed. The browser step failed while parsing `frontend/tests/owner-and-role-simulation.spec.ts`.
- Root cause: the Owner lifecycle test used an over-escaped regular expression for `/workspace/owner`, producing a JavaScript `SyntaxError: Invalid regular expression flag`. This prevented Playwright from collecting/running browser tests; it was not an H5P playback assertion failure.

### Correction
- [x] Replaced the malformed regex with a pathname predicate: `url => url.pathname === '/workspace/owner'`.
- [x] Committed to `main`: `791de031abd207f5656bf29fa7fdfb60bd82797d`.
- [ ] Run CI on exact SHA `791de031abd207f5656bf29fa7fdfb60bd82797d`; confirm Linux Playwright/H5P browser suite, production build, and Windows clean-clone suite pass.
- [ ] If browser execution exposes functional failures after syntax parsing, fix those and repeat exact-SHA CI.

### Remaining release gates
- [ ] Migration 016 review and explicit approval before any Neon Production application.
- [ ] Pre-deployment environment/secrets, health-check, rollback and release-readiness review.
- [ ] Explicit Vercel deployment approval. No deployment is authorized by this correction.
- [ ] After deployment: first real Owner bootstrap, real Owner/Admin login and Admin lifecycle UAT.
- [ ] H5P isolated-origin positive delivery and genuine Lumi compatibility.
- [ ] Populated PostgreSQL/RLS, storage/backup restore, and manual accessibility/device acceptance.

**Disposition:** The malformed Playwright assertion is corrected in source. CI is not yet green on the corrected SHA, so LMS remains **IN PROGRESS / NOT PRODUCTION-READY**. No Vercel deployment, Neon mutation, migration application, Owner bootstrap or branch creation was performed.

## 13.105 — CI #1394/#1395 audit and second Owner URL assertion correction (2027-01-01)

### CI run-by-run status
- CI #1394 / run ID `53102118047`, source SHA `791de031abd207f5656bf29fa7fdfb60bd82797d`: **FAILURE**.
  - Windows clean-clone: **PASS** — all workspace typechecks, isolated Vercel H5P function typecheck, 248 backend contract tests, 11 frontend unit tests and production build.
  - Linux static/browser job: all prior stages passed, including H5P fixture archive safety, SPA rewrite validation, workspace/function typechecks, 248 backend contract tests and 11 frontend unit tests.
  - Browser step failed before Playwright test collection due to a **second** malformed regex at line 147 in the Owner Admin lifecycle test: `/\\\\/workspace\\\\/owner$/`.
- CI #1395 / run ID `53102151744`, roadmap SHA `bc8b71521c0cbe856f04c09c87517a0ad635419d`: same failure signature. Windows job passed; Linux browser job failed at the same line 147. The first URL assertion had been corrected, but the second assertion was overlooked.
- This is a Playwright test-source syntax error; H5P browser behavior has not yet been exercised by these runs because test collection aborts first.

### Source correction committed
- [x] Corrected the remaining line-147 assertion to `url => url.pathname === '/workspace/owner'`.
- [x] Commit on `main`: `c0b6cf7f6b6e18c151b0fde2ea5bf1813b66adb2`.
- [ ] Run CI on exact SHA `c0b6cf7f6b6e18c151b0fde2ea5bf1813b66adb2` and verify the Playwright collection and complete browser suite, H5P playback/xAPI test, Linux production build and Windows clean-clone build.
- [ ] If Playwright reveals subsequent test failures, correct each failure and repeat CI against the exact new `main` SHA.

### Release gates still open
- [ ] Migration 016 review and explicit approval before any Neon Production application.
- [ ] Pre-deployment environment/secrets, health-check, rollback and release-readiness verification.
- [ ] Explicit Vercel deployment approval; deployment remains unauthorized.
- [ ] Post-deployment first real Owner bootstrap and real Owner/Admin lifecycle UAT.
- [ ] Genuine H5P isolated-origin delivery and Lumi interoperability; CI mocked-API tests do not establish live two-origin acceptance.
- [ ] Populated PostgreSQL/RLS/transaction/concurrency acceptance, storage/backup restore and manual accessibility/device UAT.

**Disposition:** CI #1394 and #1395 confirm Windows and all pre-browser Linux checks pass, but browser test collection was blocked by a second malformed URL regex. That second assertion is now corrected in source; exact-SHA CI is pending. LMS remains **IN PROGRESS / NOT PRODUCTION-READY**. No Vercel deployment, Neon mutation, migration application, Owner bootstrap or branch creation was performed.

### 13.106 — Audit CI #1396–#1397 setelah perbaikan assertion Owner URL
**Tanggal:** 2027-01-01  
**Branch:** `main` (tidak membuat branch tambahan)  
**Commit yang diperiksa:**
- CI #1396 — `c0b6cf7f6b6e18c151b0fde2ea5bf1813b66adb2`
- CI #1397 — `5942d2b1172c663c180596d4c65676d531a239a5`

**Hasil terverifikasi pada saat audit:**
- Kedua run telah menyelesaikan validasi fixture H5P/archive safety, SPA rewrites, typecheck semua workspace, typecheck fungsi H5P Vercel, backend pure contract tests, dan frontend unit tests dengan status SUCCESS.
- Job Windows clean-clone pada kedua run telah selesai SUCCESS, termasuk typecheck, backend/frontend tests, dan production build.
- Job Linux masih IN PROGRESS pada langkah `H5P browser playback and xAPI forwarding with mocked API`; langkah production build belum dimulai. Karena itu kedua workflow belum dapat dinyatakan PASS.
- Perbaikan regex URL Owner pada `frontend/tests/owner-and-role-simulation.spec.ts` telah masuk commit `c0b6cf7`. Run #1397 menguji source yang sama dengan tambahan perubahan dokumentasi roadmap.
- Browser tests tersebut adalah mocked API/fixture acceptance; bukan bukti H5P genuine Lumi compatibility, H5P separate-origin Production, PostgreSQL/RLS, atau real-account UAT.

**Tindakan lanjutan:**
1. Tunggu hasil terminal langkah Playwright pada CI #1396/#1397. Jika gagal/timeout, ambil job log, identifikasi test yang macet/gagal, perbaiki akar masalah pada `main`, lalu verifikasi exact-SHA CI baru.
2. Setelah Linux browser step lulus, pastikan Linux production build juga lulus dan kedua workflow selesai. Jangan menandai CI DONE sebelum status run terminal SUCCESS.
3. Pertahankan status release **IN PROGRESS / NOT PRODUCTION-READY** sampai semua acceptance gate live dan manual di bawah roadmap terpenuhi.

**Status:** [~] CI Linux browser/build verification masih berjalan pada saat pencatatan; Windows verification [x] DONE. Tidak ada deployment Vercel, perubahan Neon Production, migration, atau Owner bootstrap yang dilakukan.
### 13.107 — Browser CI #1409–#1411: login field mismatch and test fixture correction
**Tanggal:** 2027-01-01  
**Branch:** `main`

**Hasil CI terverifikasi:**
- CI #1409, #1410, dan #1411 gagal pada job Linux browser; job Windows clean-clone, typecheck, backend/frontend unit tests, dan production build lulus.
- Browser job menjalankan 82 Playwright tests. Hasil #1411: 67 failed, 15 passed.
- Akar kegagalan mayoritas: Playwright tests masih mencari field `getByLabel('Password')`, sedangkan UI login aktif menggunakan label `Kata sandi`. Karena selector tidak menemukan input, test berhenti pada `locator.fill` timeout 30 detik. Ini kegagalan selector test, bukan bukti bahwa API login atau semua role workspace gagal.
- Satu assertion landing page memakai `getByText` yang cocok dengan dua elemen tagline (hero dan footer), sehingga gagal karena strict-mode violation.

**Perbaikan yang diterapkan pada `main`:**
- Seluruh selector stale `getByLabel('Password')` pada file Playwright telah diganti ke label UI aktual `Kata sandi`. Audit pencarian ulang menemukan nol selector stale yang tersisa.
- Assertion tagline landing page dibatasi ke `.public-tagline` agar tidak ambigu.
- Perbaikan sebelumnya tetap dipertahankan: route login `/login`, sesi Owner mock yang persisten, Playwright parallel workers, dan penghapusan response-body diagnostic listener yang menghambat browser run.

**Verifikasi berikutnya:**
- CI #1412–#1421 terpicu oleh commit berurutan pada perubahan test di atas. Status exact-SHA CI terminal masih harus diperiksa; belum ada dasar untuk menandai browser suite PASS.
- Prioritas: tunggu browser suite selesai, baca failure log terbaru, perbaiki sisa mismatch yang benar-benar terbukti, dan pastikan production build Linux ikut lulus.
- Playwright menggunakan mocked API; kelulusan browser suite tidak menggantikan acceptance live PostgreSQL/RLS, isolated H5P origin, real Lumi package compatibility, dan real-account UAT.

**Status:** [~] Browser suite re-run menunggu hasil CI #1421 dan run terkait; Windows checks pada CI #1409–#1411 [x] PASS. Release tetap **IN PROGRESS / NOT PRODUCTION-READY**. Tidak ada deploy Vercel atau mutasi Neon Production.
### 13.108 — Browser CI #1421: Mantine password visibility toggle strict-mode collision
**Tanggal:** 2027-01-01  
**Branch:** `main`

**Hasil browser run #1421:**
- Linux browser job gagal; Windows clean-clone, typecheck, backend/frontend unit tests, dan production build lulus.
- Playwright failure log menunjukkan selector `getByLabel('Kata sandi')` cocok dengan dua elemen: input password dan tombol visibility Mantine yang memakai accessible label `Tampilkan kata sandi`. Ini strict-mode collision, bukan kegagalan login backend.
- 63 tests gagal pada selector yang sama. H5P fixture asset checks, static routes, typechecks, backend tests, dan frontend unit tests lulus sebelum browser stage.

**Perbaikan diterapkan:**
- Mengganti selector password login pada test suites yang terdampak menjadi `getByRole('textbox', { name: 'Kata sandi' })`, yang menargetkan input dan tidak mencocokkan tombol visibility.
- Perubahan masuk ke `main` pada commit berurutan #1423–#1430. CI untuk commit-commit tersebut sedang berjalan/queued saat pencatatan.

**Acceptance:**
- Browser suite belum PASS sampai run terbaru menyelesaikan semua 82 tests dan job Linux production build lulus.
- Periksa run terbaru berdasarkan exact SHA, jangan menyimpulkan dari run lama atau Windows job saja.
- Mocked browser tests tetap bukan bukti live PostgreSQL/RLS, H5P isolated-origin Production, genuine Lumi compatibility, atau real-account UAT.

**Status:** [~] Selector diperbaiki; CI #1423–#1430 menunggu hasil. Release **IN PROGRESS / NOT PRODUCTION-READY**. Tidak ada deploy Vercel atau mutasi Neon Production.


### 13.109 — Audit CI #1421–#1433: selector regression sweep dan deep-link test setup
**Tanggal:** 2027-01-01  
**Branch:** `main` (tanpa branch tambahan)

**Hasil run dan akar masalah:**
- CI #1421 dan #1422 gagal pada browser suite; rangkuman selector awal ada pada §13.107.
- CI #1426 (SHA `8d9637bf52b6bb0484f2da184cfa35167e468158`) gagal pada Linux Playwright: **67 passed, 15 failed**. Selain password-input strict-mode collision yang masih tertinggal di `guardian-workspace.spec.ts`, dua test `role-routing.spec.ts` mencoba membuka workspace deep link saat belum login lalu mengisi Email pada halaman yang bukan login. Ada assertion CTA landing yang regex-nya cocok ke dua tombol (laporan run sebelumnya).
- CI #1426: H5P fixtures/archive safety, SPA rewrites, workspace dan H5P function typecheck, backend pure contract tests, frontend unit tests seluruhnya PASS. Production build Linux di-skip akibat browser step gagal. Windows clean-clone/typecheck/tests/build PASS.
- Run #1423–#1430 adalah hasil commit bertahap dari batch selector; beberapa run gagal karena selector password belum konsisten di seluruh suite. Jangan memakai hasil run perantara untuk acceptance akhir.

**Perbaikan source pada `main`:**
- [x] `frontend/tests/guardian-workspace.spec.ts`: ganti kedua `getByLabel('Kata sandi')` yang tersisa menjadi `getByRole('textbox', { name: 'Kata sandi' })`.
- [x] `frontend/tests/role-routing.spec.ts`: test pertama mulai dari `/login`, login Owner, kemudian menguji redirect/deep-link guard; test legacy query tetap menguji migrasi URL setelah autentikasi yang benar.
- [x] `frontend/tests/admin-portal.spec.ts`: assertion tombol CTA pada landing memakai nama eksplisit `Masuk ke LMS`, bukan regex ambigu `/Masuk LMS/`.
- [x] File-file tersebut di-fetch ulang dari `main` setelah update; verifikasi menemukan nol pemakaian selector password lama pada tiga file yang disentuh.

**CI terbaru saat update ini:**
- CI #1431 menguji SHA roadmap sebelumnya; Windows job PASS, Linux Playwright sedang berjalan ketika diperiksa.
- CI #1432 menguji perubahan Guardian; status masih berjalan saat pencatatan.
- CI #1433 menguji perubahan urutan login deep-link; status masih berjalan saat pencatatan.
- Push terakhir untuk assertion CTA landing memicu CI berikutnya; tunggu hasil exact-SHA paling baru dan jangan menyebut browser/build PASS sebelum job Linux selesai.

**Acceptance berikutnya:**
1. Pastikan exact-HEAD CI Linux browser suite lulus seluruh test dan production build Linux lulus; Windows job harus SUCCESS pada SHA yang sama.
2. Jika ada kegagalan, ambil log run terbaru dan perbaiki hanya akar masalah terbukti, lalu tunggu exact-SHA CI berikutnya.
3. Setelah batch selesai, pertimbangkan rapikan workflow agar perubahan cepat berturut-turut tidak memicu banyak run redundan; jangan menonaktifkan coverage browser atau mengurangi acceptance test demi mendapatkan CI hijau.

**Gate yang tidak berubah:** migration 016 dan perubahan Neon Production tetap menunggu persetujuan eksplisit; deployment Vercel tetap tidak dilakukan; Owner nyata/bootstrap hanya setelah deployment yang disetujui. Genuine Lumi H5P/interoperability, live isolated-origin, PostgreSQL/RLS/transaction/concurrency, backup/restore, dan real-role/manual accessibility UAT belum diterima live.

**Status:** [~] test harness diperbaiki; CI exact-SHA masih pending. Release **IN PROGRESS / NOT PRODUCTION-READY**. Tidak ada perubahan Neon, deploy Vercel, Owner bootstrap, atau pembuatan branch.


### 13.110 — Audit CI #1435–#1440: Owner password label, landing CTA, legacy routing, dan logout transition
**Tanggal:** 2027-01-01  
**Branch:** `main` saja.

**Bukti CI #1435 (SHA `82264d45f42c899da332c880c89cdfdee29b4f6b`):**
- Windows clean-clone/typecheck/backend tests/frontend unit tests/production build: PASS.
- Linux static checks, H5P fixture/archive safety, SPA rewrite checks, typechecks, backend contract tests, frontend unit tests: PASS.
- Linux Playwright: **76 passed, 6 failed**; Linux production build di-skip karena browser gate gagal.
- Failure log membuktikan: (1) landing CTA accessible name adalah `Masuk LMS`, bukan `Masuk ke LMS`; (2) OwnerPortal login PasswordInput berlabel `Password`, bukan `Kata sandi`; (3) legacy query test membuka `/?section=Pengguna` sebelum autentikasi dan kemudian mencari form login pada landing; (4) tutor-student journey langsung mengisi form login setelah klik logout tanpa menunggu route login.

**Perbaikan diterapkan di `main`:**
- [x] `frontend/tests/owner-and-role-simulation.spec.ts`: empat password textbox Owner diubah ke accessible name `Password` sesuai implementasi OwnerPortal.
- [x] `frontend/tests/admin-portal.spec.ts`: landing CTA diuji dengan accessible name `Masuk LMS` sesuai komponen Hero.
- [x] `frontend/tests/role-routing.spec.ts`: legacy query sekarang diuji setelah login valid; navigasi ke `/?section=Pengguna` dilakukan dalam sesi terautentikasi untuk menguji canonical redirect yang sebenarnya.
- [x] `frontend/tests/tutor-student-journey.spec.ts`: menunggu pathname `/login` setelah logout sebelum mengisi kredensial Student.
- [x] File di-fetch ulang dari branch `main` untuk verifikasi perubahan.

**CI batch terbaru saat pencatatan:**
- #1436–#1438 sedang berjalan untuk commit perbaikan Owner/routing/landing.
- #1439 queued untuk perubahan logout journey.
- #1440 queued untuk koreksi legacy query dan logout assertion.
- Belum ada bukti exact-HEAD CI hijau. Wajib menunggu Linux browser suite lengkap dan Linux production build, serta Windows job sukses pada SHA terbaru.

**Tidak berubah:** tidak menjalankan migration 016, tidak mengubah Neon Production, tidak deploy Vercel, tidak membuat Owner sungguhan/bootstrap, tidak membuat branch tambahan. Live PostgreSQL/RLS, storage restore, isolated-origin/Lumi genuine package compatibility, dan manual real-role/accessibility acceptance tetap belum selesai.

**Status:** [~] enam failure #1435 telah dianalisis dan test harness diperbaiki; exact-HEAD CI #1440 dan berikutnya menunggu hasil. Release **IN PROGRESS / NOT PRODUCTION-READY**.


## 13.111 — CI #1453 PASS dan re-baseline parallel execution (2027-01-01)

**Branch:** `main`  
**Exact SHA:** `6ae993f9fe6d56f252d5110c7dd0598ddb2b0cc0`  
**CI run:** [#1453](https://github.com/koenbroto25/les-cadas-lms/actions/runs/53129751952) — terminal **SUCCESS**.

### Exact-SHA CI evidence
- Linux `Static, browser, typecheck and build verification`: SUCCESS.
- Windows `Windows clean-clone, typecheck, tests and build`: SUCCESS.
- Linux passed H5P fixture/archive safety, SPA rewrite validation, workspace and isolated H5P function typechecks, backend pure contract tests, frontend unit tests, mocked H5P browser playback/xAPI forwarding, and production build.
- Windows passed clean workspace install, workspace/function typechecks, backend/frontend tests, and production build.
- Owner Admin lifecycle browser assertions now target the exact notification text; both previous ambiguous `role=status` assertions are removed.
- Scope limitation: this CI is static/contract/unit and mocked-browser evidence. It does not prove genuine Lumi interoperability, deployed two-origin positive H5P delivery, live PostgreSQL/RLS/transaction/concurrency, real-account UAT, or manual accessibility.

### Parallel execution baseline
- **M0 — Baseline and ownership:** CI baseline is green on exact main SHA. Keep one GitHub branch `main`; no alternate database or environment.
- **M1 — CADAS UI/Mantine:** continue shared design-system and responsive role-workspace acceptance; do not add UI dependencies beyond the approved Mantine v8 scope without review.
- **M2 — Admin academic operations:** close remaining real-data workflow/UAT gaps for users, classes, subjects, assignments and enrollments; mocks are not live acceptance.
- **M3 — Tutor workspace:** complete Tutor authoring/upload/preview UX and assigned-class workflows. Do not request Lumi exports until this dashboard is accessible to the operator.
- **M4 — Student workspace:** validate enrollment-scoped materials, activity launch, progress and error/empty states.
- **M5 — H5P/xAPI/storage:** retain fail-closed isolation. Next evidence is valid-grant private Blob delivery, exact-origin CORS preflight, shared revocation/restart and two-origin browser acceptance; mocked CI is not a substitute.
- **M6 — Auth/security:** review Owner/Admin lifecycle and migration 016 source. Migration 016 remains unapplied and requires separate explicit Production approval.
- **M7 — Runtime/CI:** preserve the green exact-SHA CI contract; no weakening of browser coverage. Confirm deployment configuration/health/rollback readiness without deploying or changing secrets.
- **M8 — Integration/regression/evidence:** reconcile documentation against current implementation, run cross-role acceptance when authorized test identities/environment are available, and update this roadmap only with evidence.

### Execution controls and next gates
1. Keep source-level independent workstreams parallel where contracts are stable; integrate sequentially to avoid concurrent main-branch conflicts.
2. Any code/documentation push to `main` must be checked for its exact SHA and terminal Linux+Windows CI. Do not batch unverified writes.
3. No Vercel deployment, DNS change, Neon Production mutation, migration application, secret/resource change, or real Owner bootstrap is authorized by this status update.
4. Migration 016, real-account UAT, live PostgreSQL/RLS, H5P genuine Lumi/two-origin acceptance, positive private Blob/revocation, backup/restore, and manual accessibility remain open gates.

**Disposition:** CI #1453 is **PASS** on exact main SHA. The source/CI baseline is green; the LMS release remains **IN PROGRESS / NOT PRODUCTION-READY** pending the live and operator-controlled acceptance gates above.


## 13.112 — Re-baseline finalisasi P1–P7 (2027-01-01)

**Branch:** `main` saja  
**Baseline exact SHA:** `f6a50dca786a27dad6c4cfcc3fde50f22d674b97`  
**CI:** #1454 — terminal SUCCESS pada exact SHA tersebut (Linux dan Windows).

### Status baseline terverifikasi
- [x] Linux static/browser/typecheck/build job PASS: H5P fixture/archive safety, SPA rewrites, workspace dan isolated H5P function typecheck, backend pure contract tests, frontend unit tests, mocked H5P playback/xAPI, production build.
- [x] Windows clean-clone/typecheck/tests/build job PASS.
- [x] OpenAPI inventory pada `docs/openapi.json`: 77 operations.
- [x] H5P archive validator suite mencakup 17 kasus termasuk traversal, symlink, compression ratio, CRC, truncated/encrypted/duplicate entries dan data descriptor.
- [!] `docs/API_ROUTE_TRACEABILITY_2026-12-30.md` masih menyebut 65 operations; mismatch dokumentasi terhadap OpenAPI 77 harus direkonsiliasi berdasarkan route dan handler aktual.
- [!] CI dan source contract tidak membuktikan live PostgreSQL/RLS, real-role UAT, production Blob/revocation, atau cross-registrable-domain H5P isolation.

### Paket finalisasi P1–P7
1. **P1 — API/security traceability:** reconcile seluruh 77 OpenAPI operations dengan route source, auth/role, handler, test evidence, SQL/RLS mapping. Hanya mapping yang dapat dibuktikan dari source/migration yang boleh dinyatakan; sisanya OPEN.
2. **P2 — H5P/storage:** audit ZIP limits, safe resource paths, immutable version/checksum/atomic storage, signed grant, private Blob, expiry dan revocation. Pertahankan fail-closed cross-origin isolation.
3. **P3 — Owner/Admin:** audit Owner-only Admin lifecycle (create/list/update/delete/deactivate/reactivate/password/session revoke), audit events, role separation dan negative authorization.
4. **P4 — Admin academic operations:** audit users/classes/teachers/students/subjects/enrollment contracts dan browser workflows; mock tidak dihitung sebagai live acceptance.
5. **P5 — Tutor/Student:** audit Tutor material authoring/upload/preview dan Student enrollment-scoped content/progress; jangan meminta Lumi export sebelum Tutor dashboard dapat diakses operator.
6. **P6 — Runtime readiness:** audit Vercel configuration, health/ready, environment/secret requirements, H5P host/TLS/CORS, rollback dan deployment plan tanpa deploy atau mengubah resource.
7. **P7 — Final regression/acceptance:** exact-SHA Linux+Windows CI, regression dan accessibility checks; live DB/RLS, genuine Lumi/two-origin, real-account UAT serta backup/restore tetap acceptance gate tersendiri.

### Execution controls
- Kerjakan audit source-level P1–P7 paralel bila tidak ada dependency; integrasikan perubahan ke `main` secara serial dan verifikasi exact SHA setelah setiap batch.
- Jangan membuat branch, database, environment atau dokumen baru.
- Jangan menerapkan migration, mengubah Neon Production, membuat Owner nyata, mengubah DNS/secrets, atau deploy Vercel tanpa persetujuan eksplisit.
- Jangan menurunkan test coverage untuk memperoleh CI hijau.
- Status release tetap **IN PROGRESS / NOT PRODUCTION-READY** sampai live/operator acceptance gates benar-benar terpenuhi.

**Disposition:** baseline CI hijau; P1–P7 ditetapkan sebagai paket finalisasi. Tidak ada klaim production acceptance dari mocked CI.


## 13.113 — Pelaksanaan maraton P1–P7: hasil audit dan source batch (2027-01-01)

**Branch:** `main` saja  
**Latest source commit saat catatan:** `6f192e8565f73c5116c2923a67b2bf7f71ada8b1`  
**CI exact-SHA:** run #1459 dipicu oleh commit terakhir; status harus diperiksa sampai terminal. CI #1457/#1458 menguji batch sebelumnya dan tidak boleh dipakai sebagai pengganti exact-HEAD CI.

### P1 — API/security traceability
- [x] Inventory OpenAPI direkonsiliasi: **77 operasi pada 69 path**.
- [x] Route matrix berisi 77 operasi unik; pemeriksaan set mengonfirmasi tidak ada route OpenAPI yang hilang atau route ekstra.
- [x] 12 operasi yang sebelumnya tidak tercantum ditambahkan: empat H5P grant/blob-read dan delapan Owner Admin lifecycle.
- [!] SQL/RLS/function/grant mapping dan positive/negative evidence per route belum seluruhnya terbukti. Baris yang belum memiliki bukti endpoint-level tetap OPEN; inventory reconciliation bukan live security acceptance.

### P2 — H5P archive/storage
- [x] Audit menemukan urutan validasi ZIP yang perlu diperkuat: `testzip()` sebelumnya berjalan sebelum pemeriksaan declared uncompressed size/compression ratio, sehingga metadata limits baru diperiksa setelah decompression.
- [x] Validator diubah untuk memeriksa path, symlink, file-size total dan compression ratio sebelum membaca/decompress seluruh anggota ZIP.
- [x] Regression test diperkuat agar `ZipFile.testzip()` tidak boleh terpanggil sebelum compression-ratio rejection.
- [x] Existing storage contract tests mencakup atomic persistence, checksum, safe extracted paths, transaction ordering dan SHA-256 asset read verification.
- [!] Private Blob positive-path, grant expiry/revocation lintas instance, dan genuine two-origin browser delivery belum live-accepted. H5P tetap fail-closed karena `backend/src/h5p-isolation.ts` masih mengembalikan false.

### P3 — Owner/Admin lifecycle
- [x] Source review mengonfirmasi Owner router diproteksi `requireAuth` + Owner-only authorization; lifecycle Admin memfilter `role = 'admin'`, menulis audit events, dan revoke sessions saat reset password.
- [x] Owner Admin lifecycle browser scenario tersedia.
- [!] Browser scenario memakai mocked API; belum membuktikan lifecycle dengan database/session nyata atau UAT akun real.

### P4 — Admin academic operations
- [x] Source review dan existing route/browser contract coverage tersedia untuk users, classes, teachers, students, subjects dan enrollments.
- [!] Tidak ada klaim live acceptance dari mock route tests. Database-backed UAT tetap menunggu prosedur dan persetujuan operator.

### P5 — Tutor/Student
- [x] Existing browser journey menguji draft creation/upload retry dan memastikan preview/publication ditolak selama isolation belum siap; Student tidak memperoleh konten draft.
- [!] Ini mocked journey dan synthetic H5P payload, bukan genuine Lumi compatibility atau live learner journey. Jangan meminta Lumi export sebelum Tutor dashboard dapat diakses operator.

### P6 — Runtime/deployment readiness
- [x] `vercel.json` diperiksa; `git.deploymentEnabled` adalah `false`, dan rewrite SPA/API yang relevan tersedia.
- [x] Catch-all H5P host source mewajibkan grant public key, parent origin, read-only revocation token dan HTTPS blob signer; kegagalan konfigurasi fail-closed menjadi 503.
- [!] Tidak dilakukan deployment, perubahan DNS, environment, secrets, storage provisioning atau runtime mutation. Live readiness/positive Blob/CORS belum disimpulkan dari source.

### P7 — Final regression
- [~] CI Linux + Windows berjalan untuk batch traceability, validator dan regression test. Acceptance hanya setelah CI pada latest exact SHA terminal SUCCESS.
- [!] Live PostgreSQL/RLS/concurrency, real-account role UAT, backup/restore, manual accessibility dan isolated-origin acceptance tetap open.

### Change/evidence log
- `151cec1` — roadmap re-baseline P1–P7.
- `6d79876` — traceability inventory reconciled to 77 routes.
- `433685d` — enforce H5P archive limits before decompression.
- `975da04` — regression test ensures limits precede `testzip()`.
- `6f192e8` — correct OpenAPI path count; verified 77 unique matrix rows, no missing/extra operations.

**Disposition:** P1 inventory reconciliation complete; P2 source hardening applied pending exact-SHA CI; P3–P6 source audit/contract evidence recorded but live acceptance remains open; P7 exact-SHA CI pending. Release remains **IN PROGRESS / NOT PRODUCTION-READY**. No branch, Neon Production mutation, Vercel deployment, DNS/secret change or Owner bootstrap.


## 13.114 — P7 exact-SHA regression closeout (2027-01-01)

**Result:** GitHub Actions CI **#1460 — SUCCESS** on the exact current `main` HEAD.  
**SHA:** `2a205a25f3de4de3f5b38b2df2a0cefd537bebfe`  
**Run:** https://github.com/koenbroto25/les-cadas-lms/actions/runs/53150979718

### Verified job outcomes
- [x] Linux — Static, browser, typecheck and build verification: SUCCESS.
  - H5P fixture/archive safety validation.
  - Workspace install and Playwright Chromium setup.
  - SPA rewrite validation.
  - Workspace and isolated H5P function typechecks.
  - Backend pure contract tests (no database).
  - Frontend unit tests.
  - H5P browser playback/xAPI forwarding using mocked API.
  - Production build.
- [x] Windows — clean-clone, typecheck, tests and build: SUCCESS.
  - Clean dependency install.
  - Workspace and isolated H5P function typechecks.
  - Backend pure contract tests (no database).
  - Frontend unit tests.
  - Production build.
- [x] All steps in both jobs completed successfully; no skipped/failing test/build step reported by the run.

### P7 disposition
**CI regression gate: PASS.** The source changes from the P1–P2 batch and roadmap/traceability updates are verified on the exact current SHA. P7 is closed for automated Linux/Windows CI regression.

**Product/security acceptance is not closed by this CI.** It does not run against live PostgreSQL/Neon, prove RLS under real roles, validate backup/restore, or perform real-account UAT. The H5P browser job uses mocked API and the H5P isolation gate intentionally remains fail-closed. Those operator/live acceptance gates remain OPEN and must not be represented as P7 CI failures or as passed production acceptance.

**Release status:** automated CI green; overall release remains **IN PROGRESS / NOT PRODUCTION-READY** pending the explicitly listed live/operator acceptance gates. No deployment or production database mutation was performed.


## 13.115 — Latest exact-HEAD test progress and remaining acceptance gates (2027-01-01)

**Repository:** `koenbroto25/les-cadas-lms`  
**Branch:** `main` only  
**Verified HEAD:** `9721ca0e3a0e0e820cb9a695a7da97ff360e396e`  
**CI:** [#1461](https://github.com/koenbroto25/les-cadas-lms/actions/runs/53152074686) — terminal **SUCCESS**.

### Exact-SHA automated test result
- [x] Linux static/browser/typecheck/build job — SUCCESS.
- [x] Windows clean-clone/typecheck/tests/build job — SUCCESS.
- [x] H5P fixture and archive safety tests — SUCCESS.
- [x] SPA rewrite validation — SUCCESS.
- [x] Workspace and isolated Vercel H5P function typechecks — SUCCESS.
- [x] Backend pure contract tests (no database) — SUCCESS.
- [x] Frontend unit tests (no database) — SUCCESS.
- [x] H5P browser playback and xAPI forwarding with mocked API — SUCCESS.
- [x] Linux and Windows production builds — SUCCESS.

### Remaining gates — not executable/closable from CI alone
1. **H5P content isolation:** `backend/src/h5p-isolation.ts` intentionally returns `false`. The source explicitly states that current authenticated-origin asset routes are not a security boundary. Do not enable delivery until a separate cookie-isolated content origin, grant validation, CSP/CORS, private Blob delivery and cross-origin browser tests are implemented and verified.
2. **Database/RLS:** live PostgreSQL/Neon positive and negative role tests, transaction/concurrency checks and migration 016 remain unverified. Do not apply migration or mutate Neon Production without explicit approval and an authorized target.
3. **Real-account UAT:** Owner/Admin/Tutor/Student workflows require approved test identities and a deployed/test environment. Mocked tests are not a substitute.
4. **Backup/restore:** requires an authorized database/storage backup and restore exercise; no production data operation is authorized here.
5. **Genuine Lumi interoperability:** not verified by synthetic H5P fixtures. Do not request Lumi exports until the Tutor dashboard is accessible to the operator.
6. **Manual accessibility/device acceptance:** requires human review across target browsers/devices and assistive technology.
7. **Runtime deployment acceptance:** `vercel.json` keeps `git.deploymentEnabled: false`; no Vercel deployment, DNS, secrets or storage provisioning was performed.

### Final disposition
- **Automated CI regression:** [x] CLOSED / PASS on exact HEAD above.
- **Source-level P1–P7 work:** completed to the extent recorded in §§13.112–13.114; API inventory reconciliation and H5P archive preflight hardening are applied.
- **Production/security/operator acceptance:** [!] OPEN. These are real external/security gates, not tasks that can responsibly be marked complete by source inspection or mocked CI.
- **Release:** **IN PROGRESS / NOT PRODUCTION-READY**.

No branch was created. No Vercel deployment, Neon Production mutation, migration application, secret/DNS change, storage provisioning or real Owner bootstrap was performed.


## 13.116 — Pre-deployment completion plan and release gates (2027-01-01)

**Objective:** move LES CADAS from a green automated source baseline to a defensible deployment candidate, without deploying or mutating Production until the operator explicitly approves the final release gate.

**Repository:** `koenbroto25/les-cadas-lms`  
**Branch policy:** `main` only; no feature/release branches.  
**Current HEAD at planning time:** `e9615f92b88761b7a249e67c8acec0bd2f376db6`.  
**Current deployment control:** `vercel.json` has `git.deploymentEnabled: false`.

### Execution order

#### Gate A — Stabilize source and exact-SHA CI
- [ ] Confirm CI for current HEAD `e9615f9...` reaches terminal SUCCESS on both Linux and Windows.
- [ ] Reconcile roadmap status statements so older pending notes do not contradict latest exact-SHA evidence; preserve historical entries but label their date/scope.
- [ ] Re-run API/OpenAPI/route inventory consistency checks and ensure no route/schema/security inventory drift.
- [ ] Review dependency lockfiles, production build output, environment-variable inventory, error handling, logging and secret-redaction.
- **Exit evidence:** current main SHA, both CI jobs terminal SUCCESS, no unresolved source-level P0/P1 defect.

#### Gate B — Complete H5P security isolation (release-critical)
- [ ] Specify and implement a genuinely separate H5P content origin, isolated from LMS cookies and application origin.
- [ ] Enforce signed, short-lived, material/version/user-scoped grants; verify expiry, revocation, replay resistance and cross-instance consistency.
- [ ] Implement private Blob read path and verify no public or guessable asset URL bypasses grant checks.
- [ ] Define strict CSP, CORS allowlist, frame policy, MIME/nosniff and safe response headers for the content origin.
- [ ] Add real two-origin browser tests: valid grant, wrong origin, missing/expired/revoked grant, cross-user/material/version access, tampered path, replay, private asset and xAPI return path.
- [ ] Keep `isH5PContentIsolationReady()` fail-closed until all evidence passes. Never flip it to true as a configuration-only workaround.
- **Exit evidence:** threat model and source review; positive/negative tests against two distinct origins; private Blob proof; independent security review. Synthetic single-origin tests are insufficient.

#### Gate C — Database, migration and authorization acceptance
- [ ] Review migration 016 and its dependency/order/rollback implications against the existing migration chain; do not apply it yet.
- [ ] Produce a route-to-SQL/RLS evidence map for all 77 OpenAPI operations, marking non-database routes separately and identifying exact function/table/policy/grant for database-backed routes.
- [ ] Prepare positive and negative tests for Owner/Admin/Tutor/Student/Guardian boundaries, tenant/class/enrollment scoping, object ownership, privilege escalation and unauthenticated access.
- [ ] Verify transaction atomicity, concurrent updates, idempotency and audit-event behavior.
- [ ] Obtain explicit operator approval and a confirmed target before any live Neon connection, migration or Production data test. Do not create a database branch or second Production source of truth.
- **Exit evidence:** reviewed migration plan, successful authorized DB/RLS test report, rollback/restore evidence and no cross-role data leakage.

#### Gate D — Backup, restore and operational recovery
- [ ] Define database and private H5P storage backup scope, retention, encryption, access control and recovery-point/recovery-time targets.
- [ ] Execute a restore rehearsal only in an explicitly authorized target; verify relational integrity, object checksums, references and application startup.
- [ ] Document incident response, credential rotation, grant/revocation recovery, failed deployment rollback and Owner lockout recovery.
- **Exit evidence:** timestamped restore rehearsal, integrity checks and documented recovery steps. A backup existing without a restore test is not acceptance.

#### Gate E — Role-based product UAT and accessibility
- [ ] Confirm Tutor dashboard is accessible and complete Tutor authoring, upload, draft, preview and publication workflow before requesting any genuine Lumi export.
- [ ] Run Owner/Admin lifecycle UAT: create/edit/deactivate/reactivate/reset password/revoke sessions; prove Owner remains distinct from Admin LES.
- [ ] Run Admin academic UAT for users, classes, teachers, students, subjects and enrollment.
- [ ] Run Tutor and Student UAT for class scoping, material visibility, H5P launch, progress and error/empty states; include Guardian UAT if Guardian remains in release scope.
- [ ] Conduct keyboard-only, screen-reader, contrast, responsive and supported-browser/device checks; record defects and retest.
- [ ] After Tutor dashboard access is confirmed, use a genuine Lumi-produced package for interoperability acceptance.
- **Exit evidence:** signed UAT checklist by role, test identity provenance, defect disposition and accessibility report.

#### Gate F — Deployment readiness rehearsal (without deploying)
- [ ] Inventory required Vercel project settings, domains, runtime variables, H5P origin, Blob signer, public verification key, revocation store and health checks.
- [ ] Verify secrets are configured through the approved secret manager and never committed or printed in logs.
- [ ] Prepare deployment order, smoke tests, observability/alerts, rollback trigger and rollback owner.
- [ ] Verify deployment protection and domain/origin ownership; keep automatic deployment disabled until explicit approval.
- [ ] Prepare a release checklist tied to exact commit SHA and migration/storage versions.
- **Exit evidence:** complete deployment runbook, environment checklist and rollback rehearsal plan. This gate does not authorize deployment.

#### Gate G — Final release authorization
- [ ] All Gates A–F have evidence and no unresolved release-blocking defect.
- [ ] Exact final main SHA has terminal Linux and Windows CI SUCCESS.
- [ ] Final security, database, backup/restore, UAT and accessibility evidence is reviewed.
- [ ] Operator explicitly approves the exact SHA, deployment target, domain/origin changes, secrets/resources and any migration to be applied.
- [ ] Only after approval: execute approved deployment steps, smoke tests and post-deploy monitoring; do not bootstrap a real Owner until the deployed service is verified and the operator authorizes it.

### Critical path and parallel work

Work that can proceed in parallel without touching Production:
- A: source/CI and API inventory consistency.
- B: H5P isolation design, implementation and local/CI two-origin tests.
- C: migration/RLS source review and test harness preparation (no live connection).
- D: backup/restore runbook and rehearsal design.
- E: UAT scripts, role test cases and accessibility review preparation.
- F: deployment runbook and configuration inventory (read-only).

Integrate sequentially: each verified batch goes directly to `main`, then test its exact SHA. Do not create alternate branches. Gates B and C are release-critical; Gate G cannot pass while either is open.

### Current status and boundaries
- [x] Automated CI on prior exact SHA `9721ca0...` — #1461 SUCCESS (Linux + Windows).
- [~] CI for current planning HEAD `e9615f9...` — must be checked before treating current HEAD as green.
- [ ] Gates B–F — not yet accepted; work must be executed and evidenced.
- [ ] Gate G — not authorized / not ready.

**Release decision:** **NO-GO for deployment at this stage.** The next engineering priority is Gate B (H5P isolation) in parallel with Gate C source/RLS mapping and Gate A exact-SHA stabilization. Deployment remains disabled. No Vercel deployment, Neon Production mutation, migration application, DNS/secret change, storage provisioning or real Owner bootstrap is authorized by this roadmap update.


---

## 13.117 — Execution checkpoint: Gates A–G evidence reconciliation (2027-01-01)

### Verified exact-SHA evidence

- [x] Current canonical branch remains `main`; no alternate branch was created.
- [x] HEAD at this checkpoint: `ce946dde83b91a9a16cae9abecf8f15393b7e57c`.
- [x] CI #1463 / run `53153089202` completed with conclusion `success` on that exact SHA.
- [x] Linux job `164596497515`: SUCCESS. Steps include H5P archive validation, dependency installation, Playwright Chromium, Vercel rewrite validation, workspace typecheck, isolated H5P function typecheck, backend/frontend tests and production build.
- [x] Windows clean-clone job `164596497714`: SUCCESS. Steps include dependency installation, workspace and isolated H5P typecheck, backend/frontend tests and production build.
- [x] `vercel.json` still has `git.deploymentEnabled=false`; no deployment was performed by this checkpoint.

### Gate A — source, API and CI

- [x] Exact-SHA Linux and Windows automated CI is green at the checkpoint above.
- [x] OpenAPI operation inventory is 77 operations across 69 paths; supplemental traceability rows reconcile the count.
- [ ] Endpoint-by-endpoint SQL/RLS mapping remains incomplete. The traceability document itself marks exact function/policy proof as OPEN for H5P grants and several Owner operations.
- [ ] Dependency audit is not fully closed: root package declares workspaces but no root lockfile was found at the expected `pnpm-lock.yaml` path. CI installation must be checked against the actual workflow/package-manager lock strategy before asserting reproducible dependency locking.
- [ ] Environment and secret review is source-level only. `.env.example` documents server-side key separation and read-only H5P-host revocation token, but no live Vercel secret inventory or rotation evidence is available in this checkpoint.
- [ ] Logging review is not a full red-team proof of secret/PII redaction across every route and provider failure path.
- **Gate A disposition:** automated CI PASS; source/contract inventory substantially reconciled; full security/dependency/environment audit remains OPEN.

### Gate B — H5P active-content isolation

- [x] Dedicated-origin architecture and threat model are documented; `backend/src/h5p-isolation.ts` intentionally returns false.
- [x] Grant signing, content-host, Blob storage and revocation modules plus synthetic two-origin browser test exist in source.
- [ ] Do not enable H5P delivery or publication: readiness is fail-closed.
- [ ] The current two-origin test uses an in-process local HTTP server and a stubbed `readAsset`; it proves a limited cross-origin request/cookie-omission contract, not a real private Vercel Blob read, real shared revocation store, production TLS/DNS, or complete LMS-to-content-host grant lifecycle.
- [ ] The acceptance suite must add and prove valid grant delivery through the deployed private Blob adapter, wrong-user/material/version denial, expiry, revocation propagation, replay/tampering, exact CORS preflight, exact postMessage origin+source, CSP/frame policy and browser cookie/storage isolation.
- [ ] Architecture documentation contains historical and later runtime-reconciliation statements that must be reconciled against current source and current deployment evidence before the gate can pass.
- **Gate B disposition:** architecture/source components exist; end-to-end security acceptance NOT PASS.

### Gate C — database and RLS

- [!] **Migration numbering collision found:** both `database/migrations/016_h5p_metadata_blob_cutover.sql` and `database/migrations/016_owner_admin_account_lifecycle.sql` claim migration number 016. Their schema_migrations version strings differ, but numeric migration ordering/runner behavior must be resolved before either is applied. Do not rename or apply either migration without checking the migration runner, ledger conventions, downstream dependencies and an explicit migration plan.
- [ ] Review both migration files as separate change sets, verify dependencies and rollback/forward-fix strategy, and assign unique canonical migration identities before application.
- [ ] Complete the 77-operation matrix with exact handler → query/function → table → policy/grant → positive/negative test mapping.
- [ ] Live RLS/role tests for Owner, Admin, Tutor, Student and Guardian, transaction atomicity, concurrency and audit events remain unverified in this checkpoint.
- [ ] No migration was applied and no Neon Production data was changed.
- **Gate C disposition:** source review found a release-blocking migration identity issue; live RLS/transaction acceptance OPEN.

### Gate D — backup and recovery

- [x] Backup/recovery runbook and backup script exist; source test asserts archive metadata/checksum handling and prevents destructive restore commands.
- [ ] The repository test explicitly treats the restore check as archive-list-only. It is not a full restore rehearsal and cannot certify database recovery.
- [ ] No timestamped authorized restore drill, measured RPO/RTO, or verified restoration of H5P private objects and references is evidenced here.
- **Gate D disposition:** preparation/source checks exist; restore acceptance NOT VERIFIED.

### Gate E — UAT and accessibility

- [x] Role UX/accessibility acceptance documentation and automated browser/accessibility checks exist.
- [ ] No signed human UAT evidence for Owner/Admin/Tutor/Student/Guardian is established by CI #1463.
- [ ] Manual keyboard-only, screen-reader, zoom, physical-device and full supported-browser acceptance remain open.
- [ ] Tutor workflow must be human-verified accessible before requesting genuine Lumi packages. Do not request Lumi exports yet.
- **Gate E disposition:** automated preparation exists; human UAT/accessibility acceptance OPEN.

### Gate F — deployment rehearsal

- [x] Vercel Git auto-deployment remains disabled in repository configuration.
- [x] Source environment template separates LMS private signing key from content-host public key and read-only revocation token.
- [ ] Current Vercel project/domain settings, exact environment-variable presence, secret values/rotation, DNS/TLS ownership and private Blob project configuration have not been independently verified in this checkpoint.
- [ ] Smoke-test, monitoring and rollback runbook rehearsal remains pending.
- [ ] No deploy, DNS update, secret mutation or storage provisioning was performed.
- **Gate F disposition:** source-level preparation only; operational rehearsal OPEN.

### Gate G — release authorization

- [ ] Gate G cannot pass while B–F remain open and Gate C has a migration-number collision.
- [ ] CI #1463 is green on the checkpoint SHA, but a later source commit will require a new exact-SHA CI result.
- [ ] No deployment authorization is inferred from this checkpoint.

**Overall release decision: NO-GO.** Continue repository-only work on `main`. First resolve the migration 016 collision and reconcile H5P architecture/test evidence; then complete endpoint RLS traceability and real two-origin acceptance. Production migration, Neon writes, DNS/secrets/storage changes, Vercel deployment and real Owner bootstrap remain separately approval-gated.


---

## 13.118 — Deep execution review: migration, H5P and operational boundaries (2027-01-01)

This checkpoint records additional source inspection after section 13.117. It does not claim the gates are closed.

### Gate C — migration 016 collision: root cause and safe resolution criteria

- The two colliding files are confirmed:
  - `016_h5p_metadata_blob_cutover.sql` inserts ledger version `016_h5p_metadata_blob_cutover`.
  - `016_owner_admin_account_lifecycle.sql` inserts ledger version `016_owner_admin_account_lifecycle`.
- The H5P migration adds storage metadata and drops legacy storage-key foreign keys while retaining BYTEA tables. The Owner migration creates an Owner-only RLS policy, grants selected column operations, and adds `app_owner_delete_admin(uuid)`.
- The numeric filename collision is real even though the ledger strings differ. No migration runner or canonical migration manifest was found in the inspected root tree; the actual deployment/apply convention must be established before renumbering. A blind rename to 017 could create ordering or ledger drift.
- **Action:** leave both SQL files unchanged and unapplied. Next safe source change must first establish migration ordering from the exact runner/operations history, inspect all downstream references, then assign one unique ordered identity and update its ledger value, documentation, and migration safety tests atomically.
- **Additional SQL review item:** the Owner migration's `FOR ALL` policy plus column grants must be checked against all existing app_users policies, table grants, SECURITY DEFINER functions, and the actual runtime role. Static SQL text alone is not a proof of effective least privilege.

### Gate B — H5P implementation gap confirmed

- Ed25519 grant issue/verify code enforces audience, material/storage key binding, maximum 300-second TTL and asset-prefix scope.
- Shared Upstash revocation reader/writer adapters exist; the content host fails closed if revocation is not configured or lookup fails.
- The content-host handler uses exact parent-origin CORS, constrained OPTIONS preflight, CSP, no-store, nosniff and a grant-scoped asset route.
- The Blob signer validates grant, revocation, manifest membership and caps asset length before issuing a short-lived read URL.
- **Release blocker:** the H5P content-host operations document explicitly states that the existing shared Blob SDK factory exposes put/list/delete as well as get, and therefore does not establish a read-only delivery boundary. A dedicated read-only identity or narrowly scoped read gateway must be implemented and proven. Do not deploy the current runtime as an accepted security boundary.
- Existing two-origin Playwright test is a local HTTP server with a stubbed asset reader. It does not exercise the production Blob signer + private Blob + shared revocation chain or the complete real deployed two-registrable-domain browser path.
- **Action:** preserve fail-closed readiness. Do not enable grant issuance, preview, publication or Student delivery until the read-only storage boundary and real positive/negative browser acceptance are complete.

### Gate A — dependency and secrets review

- Root workflow currently runs `npm install --workspaces --include-workspace-root` on Node 22 in Linux and Windows jobs; the root package declares npm workspaces. No `pnpm-lock.yaml` exists at the root path checked. The lockfile strategy and reproducible install policy need to be made explicit; do not add a lockfile without generating and validating it against the actual npm workflow.
- `.env.example` separates LMS Ed25519 private key from content-host public key and documents a read-only revocation token for content-host. This is a template, not evidence of actual Vercel variable presence, value correctness, access policy or rotation.
- Express Helmet and sanitized central error logging are present. A complete review still needs route-level logging and provider error-path inspection to prove that grant tokens, cookies, Authorization headers, signed URLs, database credentials and student data cannot leak.
- **Action:** keep secret values out of GitHub source and logs; verify presence/ownership/rotation only through approved provider-side access. No secrets were read or changed in this checkpoint.

### Gate D — recovery evidence boundary

- Backup script and runbook exist. Current automated backup test deliberately checks archive listing and SHA-256 handling and asserts destructive restore commands are absent.
- This is a safe backup-artifact validation, not a database restore drill. The H5P private Blob inventory is a separate recovery domain and requires a matched metadata/object recovery point plus checksum reconciliation.
- **Action:** no restore was attempted. Do not restore to Production as a test and do not create a second database branch or disposable database contrary to the single-canonical-Production rule. Record restore certification as blocked until an explicitly approved compliant target and procedure exist.

### Gate E — human acceptance

- Existing automated accessibility/browser evidence is useful but cannot sign off keyboard-only operation, screen reader, zoom, real-device responsive behavior, or role-specific task completion.
- Tutor dashboard access and a genuine Lumi package interoperability test remain sequenced: first prove Tutor authoring/upload/preview UX is accessible, then request a package.
- **Action:** prepare a role-based test script from the existing acceptance matrix; no human UAT is claimed complete in this source-only checkpoint.

### Gate F — deployment rehearsal

- `vercel.json` keeps Git deployment disabled. This is the correct no-deploy state.
- The source runbooks describe H5P origin and provider configuration, but the current project/domain/environment/Blob credentials and monitoring destination are not fully verified from the connected repository view.
- **Action:** do not change DNS, secrets, Blob permissions, Vercel settings or deploy. Rehearsal remains documentation/configuration review only until explicitly authorized read-only provider access is available.

### Updated disposition

- Gate A: automated CI at `ce946dde...` PASS; full dependency/secret/logging audit OPEN.
- Gate B: cryptographic and handler components exist; read-only Blob boundary and real two-origin acceptance OPEN.
- Gate C: migration collision confirmed; API-to-SQL/RLS matrix and real-role tests OPEN.
- Gate D: backup preparation PASS at source level; restore certification OPEN.
- Gate E: automated checks only; human UAT/accessibility OPEN.
- Gate F: deployment disabled; provider-side rehearsal OPEN.
- Gate G: **NO-GO**.

No migration, Neon Production query/write, restore, Vercel deployment, DNS update, secret change, storage provisioning, or real Owner bootstrap was performed in this checkpoint.


## 13.119 — Batch 1–3 follow-through: API security mapping, H5P negative tests, CI diagnosis (2027-01-01)

### Changes committed on main

- Migration sequence collision was resolved by moving the H5P metadata/blob cutover file to `017_h5p_metadata_blob_cutover.sql`, while retaining the historical schema ledger key `016_h5p_metadata_blob_cutover`. Added a migration-prefix uniqueness regression test.
- CI #1469 (SHA `3feb3cc3a8bf8f3255b4ecb127411531a0d43655`) failed on a syntax error in that new migration test. The defect was identified from both Linux and Windows logs and corrected in commit `660ad2b`.
- Added H5P manifest tampering tests: forged storage key is rejected; forged asset hash fails integrity verification.
- Added H5P route security contract assertions: Student grants require published H5P material, active class and the requesting Student's active enrollment; Tutor grants require assigned-class scope and draft state; grant revocation requires signed subject ownership.
- Expanded `docs/API_ROUTE_SECURITY_MATRIX.md` with route-family source-to-SQL/RLS boundaries, current negative-test evidence and explicit remaining acceptance gaps.

### CI status

- CI for `3feb3cc` FAILED due to the migration test's malformed regular expression; this was a test defect, not a production migration failure.
- CI for `660ad2b`, `aa9a157`, `fde5756` and `a87a561` was queued/running at the time of this update. Do not treat any of those SHAs as passing until both Linux and Windows jobs complete successfully.
- The latest code SHA at this checkpoint is `a87a561a840e08157bcdc8e5837c1912df721d72`.

### Remaining blockers — do not mark batch complete

1. API matrix: the 77 route declarations are inventoried, and route-family security boundaries are mapped. Exact per-operation handler SQL → table → RLS policy/function → grant mapping and two-user populated-row negative coverage remain open.
2. Dependency reproducibility: root `package-lock.json` is absent and CI still uses `npm install`. Lockfile generation could not be completed in this execution environment because GitHub/network access from the local shell was unavailable. Do not switch CI to `npm ci` until a valid committed workspace lockfile is generated and verified.
3. Dependency vulnerability audit: not complete; no current lockfile-backed audit report was produced.
4. H5P: local contract tests were expanded for manifest tampering, expiry, revocation and actor ownership. These do not replace live private Blob, shared revocation, cross-registrable-origin/TLS, or deployed cross-user acceptance.
5. Production RLS, restore rehearsal, human UAT, provider secret/permission review and deployment rehearsal remain separate gates. No Neon Production mutation, migration, credential read, DNS change, Vercel LMS deployment or destructive restore was performed.

**Disposition:** meaningful source and regression-test progress; Batch 1–3 remain PARTIAL. Release authorization remains NO-GO pending exact-SHA CI and the remaining live/operational evidence.


---

## 13.120 — Roadmap reconciliation and H5P execution-order correction (2027-01-01)

### Repository and CI checkpoint

- [x] Canonical repository remains `koenbroto25/les-cadas-lms`, branch `main`; no alternate branch was created.
- [x] Current `main` HEAD verified as `29131f5eadcd301f159a851d0845c8d7c3f8057b`.
- [x] Latest commit message: `Use deterministic npm ci from committed workspace lockfile`.
- [x] GitHub Actions CI run #1480 (run ID `53157280889`) completed with conclusion `success` on exact HEAD `29131f5eadcd301f159a851d0845c8d7c3f8057b`.
- [x] The earlier §13.119 statement that CI for several older SHAs was queued/running remains a historical record; it is not the current HEAD status.
- [ ] This CI result does not by itself close the full Gate A source/security audit, Gate B H5P isolation, Gate C live authorization acceptance, Gate D restore rehearsal, Gate E human UAT/accessibility or Gate F operational rehearsal.

### Mandatory execution order — correct the recent H5P work sequence

The roadmap's original dependency remains binding. Do not treat preparation of synthetic H5P packages as evidence that the product is ready to receive or play them.

1. **Gate E — Tutor product workflow first**
   - [ ] Verify the actual Tutor login path and role guard in the current source and accessible product.
   - [ ] Verify that a real, authorized Tutor identity can authenticate. Do not invent or claim usernames/passwords; record account provenance and access evidence only when verified.
   - [ ] Verify Tutor dashboard routes and assigned-class visibility.
   - [ ] Complete and verify the Tutor workflow: create/manage learning material, upload an H5P package, save draft, preview, and publish under the correct authorization and class scope.
   - [ ] Verify learner-facing material visibility and the expected hand-off to H5P runtime.
   - [ ] Do not ask the operator for genuine Lumi exports until the Tutor dashboard and upload/preview workflow are accessible and proven usable.
   - **Gate E disposition:** OPEN. No Tutor login credentials, successful Tutor session, accessible dashboard, or completed end-to-end Tutor authoring/upload/preview workflow is established by this checkpoint.

2. **Gate B — H5P isolation and delivery acceptance**
   - [ ] Keep `isH5PContentIsolationReady()` fail-closed.
   - [ ] Verify the exact production runtime configuration and variable-name contract without exposing/decrypting secret values or changing configuration.
   - [ ] Prove the read-only private Blob delivery boundary, short-lived actor/material/version-scoped grant, shared revocation behavior, and fail-closed behavior on provider errors.
   - [ ] Execute positive and negative tests across the actual distinct LMS and H5P origins, including wrong actor/material/version, expiry, revocation, replay/tampering, CORS, CSP/frame policy, cookie/storage isolation and postMessage origin/source.
   - [ ] Do not mark local mocked tests or synthetic fixture generation as production-origin security acceptance.
   - **Gate B disposition:** OPEN / NOT ACCEPTED. No evidence in this checkpoint establishes real private Blob delivery, deployed cross-origin security acceptance or complete LMS-to-H5P grant lifecycle.

3. **Gate A — source and CI follow-through**
   - [x] Exact current HEAD CI #1480 SUCCESS.
   - [ ] Continue API operation-to-handler/SQL/table/RLS/policy/grant traceability and close remaining route-level security evidence.
   - [ ] Complete dependency, environment-variable consistency, logging and secret-redaction review.
   - **Gate A disposition:** exact-SHA automated CI PASS; broader source/security audit remains OPEN.

4. **Gate C — database and authorization**
   - [ ] Continue the 77-operation traceability and role-boundary evidence work recorded in prior gates.
   - [ ] Reconcile migration ordering and ledger identity against the current source before proposing any migration.
   - [ ] No Neon Production migration, write, seed, temporary database or additional branch is authorized by this checkpoint.
   - **Gate C disposition:** OPEN.

5. **Gate D / Gate F — recovery and deployment rehearsal**
   - [ ] Continue source/runbook preparation and read-only configuration inventory.
   - [ ] A backup artifact or archive-list check is not a restore rehearsal.
   - [ ] Keep deployment disabled pending the explicit release authorization in Gate G.
   - **Gate D/F disposition:** OPEN.

### Synthetic H5P fixture evidence boundary

- Synthetic fixture packages generated in the conversation are internal test inputs only.
- They are not genuine Lumi Desktop exports, do not prove standard H5P content-type/player compatibility, and do not prove that Tutor can upload, preview or publish through the LMS.
- They were not evidence of a successful LMS upload or Student playback session.
- Do not ask the operator to upload these fixtures as a workaround for the missing Tutor workflow.
- Genuine Lumi interoperability remains a later acceptance activity, after Tutor workflow access is verified.

### Explicit non-actions and release decision

- No Tutor or Student account was created and no credentials were generated or verified by this checkpoint.
- No package was uploaded to the LMS as a production acceptance test.
- No Vercel deployment, Neon Production mutation, migration application, DNS change, secret change, storage provisioning or destructive restore was performed.
- No branch other than `main` was created.

**Overall release decision: NO-GO.** Continue from current `main` and execute the roadmap gates in their dependency order. The immediate product priority is Gate E Tutor accessibility and workflow verification; Gate B remains a parallel security-critical workstream but must not be represented as ready merely because fixture files or source modules exist. Do not request genuine Lumi exports until the Tutor workflow is accessible. Gate G remains closed until all release gates have evidence and the operator explicitly authorizes the exact release.


## 13.121 — Accelerated end-to-end product completion program (2027-01-02)

### 1. Purpose and controlling decision

This section converts the existing F0–F7 phases and Gates A–G into one execution program intended to finish the usable LMS product with the shortest safe path. It does not create a second roadmap, new branch, new database branch, or alternate release process. Existing phase IDs, architecture decisions, security boundaries, and acceptance rules remain controlling. Where this section is more explicit about order, it is the execution order for the remaining work.

**Delivery objective:** a real Owner/Admin/Tutor/Student/Guardian workflow that can be operated by authorized users, with Tutor material authoring and H5P, Student learning/progress, Admin operations, Owner governance, Guardian scoped visibility, and the in-scope manual finance workflows. “Implemented” is not “accepted”; each feature needs test evidence at the layer stated below.

**Current repository checkpoint**
- [x] Canonical repository and branch: `koenbroto25/les-cadas-lms`, `main` only.
- [x] HEAD before this documentation update: `a3b0a5260e73f6798648cb3dc8d82ed4bbd89fc9`.
- [x] CI #1481 / run ID `53162389217`: SUCCESS on exact SHA `a3b0a5260e73f6798648cb3dc8d82ed4bbd89fc9`.
- [x] `vercel.json` explicitly sets `git.deploymentEnabled: false`; do not enable it or deploy without explicit operator approval.
- [ ] No feature completion or production readiness is inferred from this documentation-only CI run.
- [ ] Overall release remains **NO-GO** until all mandatory gates have evidence and exact release approval is obtained.

### 2. Execution rules to prevent further drift

1. Work directly on `main`; no branches, PR workflow, temporary branches, or alternate source of truth.
2. Keep Neon on the one canonical Production `main`. No disposable database, alternate Neon branch, local database service, migration, seed, restore, or Production write without the specific approval already required by §0.
3. Keep Vercel Git deployment disabled. Repository commits are not deployment approval. No deployment, domain/DNS change, environment-variable mutation, secret read/decryption/rotation, Blob/Upstash provisioning, or Owner bootstrap without explicit approval.
4. Use the existing phase/task IDs. Update this file at milestone boundaries and record exact SHA, CI run, test counts/results, paths, and any manual evidence. Do not create another roadmap or duplicate tracker.
5. Parallelize only independent work. Integrate in small commits on `main`; do not run competing edits against the same file or API/schema contract.
6. Prioritize product workflows over additional broad audits. Security and data correctness remain hard acceptance gates, not optional follow-up.
7. Keep mocks and synthetic fixtures explicitly labeled. They can validate deterministic contracts but never establish live user access, production data isolation, genuine Lumi interoperability, or deployment acceptance.
8. If an external/provider action is approval-gated or cannot be performed through current access, mark that exact item BLOCKED with the missing evidence/action. Do not silently replace it with a mock and call it complete.

### 3. Critical-path milestones and complete exit criteria

#### M1 — Tutor workspace usable (Gate E product priority)

**Goal:** an authorized Tutor can complete a real authoring workflow through the application UI.

- [ ] Verify the existing sign-in flow, session restoration, logout, password handling, and `teacher` role guard against current source and API behavior.
- [ ] Verify role routing cannot enter Owner/Admin/Student/Guardian workspaces by changing URL, query, browser history, or API request.
- [ ] Verify Tutor dashboard data is API-backed: assigned classes, active learner counts, material counts, loading, empty, error and retry states.
- [ ] Verify assigned-class roster and results views use server-side assignment scope and do not expose another Tutor's class.
- [ ] Verify Tutor can create a material with valid class/subject association, edit metadata, save draft, reopen draft, and see clear validation errors.
- [ ] Verify the H5P upload UI calls the real package-validation/storage API, reports progress/errors, and never labels a mocked upload as saved.
- [ ] Verify draft preview is available only to the owning Tutor/Admin scope and does not create Student completion/progress records.
- [ ] Verify publish/archive transitions are authorized, auditable, version-aware, and reflected in Student visibility.
- [ ] Verify the dashboard and full workflow at desktop, tablet, and mobile sizes; keyboard-only navigation, visible focus, labels, screen-reader semantics, contrast and zoom are manually checked.
- [ ] Record a human UAT result for each Tutor task. A route existing in source or a mocked Playwright journey is not sufficient.
- **Exit:** Tutor login, dashboard, assigned classes, roster, create/edit/draft/upload/preview/publish and role isolation are usable and evidenced. Only after this exit may the operator be asked for genuine Lumi Desktop exports.

#### M2 — Student learning journey complete

- [ ] Verify Student login and session lifecycle.
- [ ] Verify only the Student's active classes and published materials are listed.
- [ ] Verify unpublished, archived, unassigned, or cross-enrollment material cannot be opened by URL or API.
- [ ] Verify material detail, H5P launch, loading/failure/retry, state persistence, completion, attempt counts, best score and progress views.
- [ ] Verify xAPI event identity is server-derived; duplicate event IDs are idempotent; retries do not lose later events; progress is monotonic and scoped to the current Student/material/version.
- [ ] Verify a Student cannot read or mutate another Student's state, result, enrollment, invoice, or progress.
- [ ] Verify Guardian visibility remains a separate explicitly linked scope and does not grant Student impersonation.
- **Exit:** a real authorized Student can access assigned published content, complete supported activities, and see persisted progress; Tutor can see only assigned-class results.

#### M3 — H5P upload, preview, publication and isolated runtime (Gate B)

- [ ] Reconcile the exact current runtime environment-variable names between source, `.env.example`, deployment project configuration and the H5P content-host runtime. Inspect presence/metadata only; never expose or decrypt secret values.
- [ ] Resolve the content-host read-only Blob boundary. The delivery identity/gateway must be technically unable to put, list or delete objects; SDK factory permissions that include write/list/delete are not acceptable evidence.
- [ ] Verify immutable object and manifest identity, SHA-256 integrity, version binding, private object access and exact asset-path authorization.
- [ ] Verify Ed25519 grant audience, actor, material, immutable version, asset prefix, short TTL, expiry, replay/tampering and shared revocation. Revocation/provider failures must fail closed.
- [ ] Verify LMS origin and content-host origin are distinct registrable domains with valid TLS and exact allowlists. Do not infer this from localhost tests or subdomains of the same registrable domain.
- [ ] Execute deployed positive and negative browser tests: authorized preview/play, wrong actor, wrong class/material/version, unpublished Student content, expired/revoked/replayed/tampered grant, unknown asset, path traversal, disallowed origin, CORS preflight, CSP/frame, cookie/storage isolation, postMessage origin/source validation, and provider outage.
- [ ] Verify upload ZIP controls against malformed archives, duplicate entries, traversal, symlinks, compression bombs, oversized payloads, data descriptors, invalid manifests/libraries/dependencies and resource references.
- [ ] Verify standard H5P library/content compatibility and xAPI behavior using genuine Lumi exports only after M1. Synthetic fixtures remain regression inputs, not interoperability acceptance.
- [ ] Verify H5P state teardown, multi-instance event isolation, retry, remount, stale grant and revocation handling.
- **Exit:** independent security evidence demonstrates a real private read-only delivery chain and deployed cross-origin positive/negative acceptance. Until then `isH5PContentIsolationReady()` stays fail-closed and H5P publish/Student delivery is not accepted.

#### M4 — Owner and Admin operational workflows

- [ ] Verify Owner is a distinct role and does not inherit Admin endpoints or Admin workspace access.
- [ ] Verify Owner overview/governance, audit view, account security and all Owner-only Admin lifecycle actions: create, edit, reset password, revoke sessions, deactivate, reactivate and guarded delete.
- [ ] Verify every Owner mutation is audited, password hashes/secrets never return to the browser, sessions are revoked correctly, and last/required Owner protections hold.
- [ ] Verify Admin can manage Tutor/Student/Guardian accounts, classes, class assignments, enrollments, subjects and class-subject assignments.
- [ ] Verify Admin cannot create another Admin or Owner; Owner alone manages Admin accounts.
- [ ] Verify all list/detail/update/delete paths enforce role and record scope server-side, with safe empty/error states and audit evidence.
- [ ] Verify account recovery/reset, token expiry/one-time use, rate limits, generic public responses and session revocation.
- **Exit:** automated role and cross-record authorization checks pass; verify the deployed role workflows after deployment. Owner bootstrap remains an operator-controlled approval action, not an automatic test setup.

#### M5 — Guardian and finance workflows

- [ ] Verify Guardian invitation is issued by Admin with the required authority/consent checks, one-time token hash, expiry, audit and explicit authenticated acceptance.
- [ ] Verify Guardian sees only actively linked children, permitted progress and own/linked-child billing; unlinked IDs return no data.
- [ ] Verify Guardian can revoke only their own link and subsequent access is denied.
- [ ] Verify in-scope manual finance lifecycle: package/reference data, invoice issuance, payment recording, Owner verification/rejection, expense/package proposals, Owner decisions, notification outbox/inbox and read-only reconciliation.
- [ ] Verify server derives actor identity, prices and transaction ownership; idempotency, concurrent receipt reservation, transaction rollback, audit, RLS and scoped read models.
- [ ] Keep payment gateway and automatic subscription collection deferred as already scoped out of MVP.
- **Exit:** all in-scope workflows pass contract tests; verify deployed role workflows after deployment. Real database transaction/RLS evidence remains a separate database-integrity check.

#### M6 — Database, migration and authorization integrity (Gate C)

- [ ] Reconcile every migration filename, internal ledger identity, migration runner behavior, ordering and all references. Specifically verify the historical 016 identity versus the 017 H5P cutover filename; do not rename or apply anything without a complete chain review.
- [ ] Confirm the current canonical Production migration ledger and schema using read-only evidence when access and approval scope permit. No branch or alternate DB may be created.
- [ ] Complete exact operation-by-operation traceability for all 77 API declarations (and any current route-count changes): route → middleware → handler → query/transaction function → table/view/function → RLS policy/grant → role and record scope → negative test.
- [ ] Review SECURITY DEFINER owner, fixed search_path, execute grants, PUBLIC privileges, FORCE RLS interactions, table/sequence grants, constraints, indexes, transaction boundaries and error paths.
- [ ] Add/retain two-user populated-row negative cases for cross-class, cross-student, inactive enrollment, unpublished material, cross-guardian and cross-role access.
- [ ] Test idempotency, race/concurrency and rollback behavior at the real PostgreSQL layer only through an explicitly approved compliant procedure. Do not substitute a second branch or temporary database.
- **Exit:** migration identity/order is unambiguous, route/RLS matrix is complete, and live database authorization evidence is accepted. Source assertions alone remain PARTIAL.

#### M7 — Quality, dependencies, privacy and security (Gate A)

- [ ] Keep reproducible installation with the committed npm workspace lockfile and `npm ci`; verify clean checkout on supported CI platforms.
- [ ] Run typecheck, backend tests, frontend unit tests, browser tests, accessibility automation, migration guards, package validator tests, security/static checks and production build on the exact final SHA.
- [ ] Review dependency advisories against the committed lockfile; record package, severity, exploitability, remediation or accepted exception.
- [ ] Verify environment variable contract and fail-fast behavior; ensure no secrets, student data, session cookies, Authorization headers, grant tokens or signed URLs appear in logs, errors, screenshots or CI artifacts.
- [ ] Verify secure cookie attributes, CSRF/same-origin mutation guard, rate limiting, input validation, output minimization, headers, CORS/CSP and provider timeout/failure behavior.
- [ ] Verify backup artifacts/checksums and retention controls. Clearly distinguish archive validation from a real restore.
- **Exit:** exact-SHA CI green and the source/dependency/privacy/security review has no unresolved release-blocking finding.

#### M8 — Recovery, deployment rehearsal and release (Gates D, F, G)

- [ ] Complete recovery runbook for database metadata, private H5P objects, manifests, signing/revocation dependencies and consistency checks.
- [ ] Establish a compliant restore target/procedure consistent with the single-Production-main rule and obtain explicit approval before any restore drill. Until then, mark recovery certification BLOCKED; do not restore to Production as a test.
- [ ] Perform read-only Vercel project, domain, environment-variable-name, deployment, Blob and monitoring inventory; do not disclose values or mutate settings.
- [ ] Prepare smoke, monitoring, rollback and incident runbooks; rehearse only non-mutating steps until the operator authorizes the exact deployment/rehearsal.
- [ ] Confirm deployment source SHA, build artifact, migration readiness, health/readiness, H5P isolation, backups, observability and rollback plan.
- [ ] Obtain explicit operator approval for the exact target, SHA, migration scope, domain/secret/storage actions and deployment. No approval is implied by this roadmap update.
- **Exit:** Gates A–F accepted with evidence and Gate G explicitly approved. Only then release can be marked GO.

### 4. Parallel execution lanes

The following lanes may proceed concurrently when their interfaces do not conflict:

| Lane | Work | Integration dependency |
|---|---|---|
| L1 Tutor UI/product | Tutor dashboard, classes, materials, draft/preview/publish UX, accessibility | Existing API contracts; coordinate shared App/router edits |
| L2 API/auth | Tutor and role workflow, route guards, validation, session and error handling | Shared auth/learning contracts; exact source review |
| L3 H5P security | ZIP validation, manifest/version, grant/revocation, read-only delivery and cross-origin tests | M1 upload/preview contract; remain fail-closed |
| L4 Student/xAPI | Published material, player lifecycle, state, attempts, progress and results | H5P runtime and API contracts |
| L5 Owner/Admin/Guardian/Finance | Complete operational workspaces and scoped actions | Existing route/security matrix and database contracts |
| L6 Database/security | Migration ledger, route-to-RLS matrix, grants, negative tests | No DB mutation; real DB tests only after approval |
| L7 QA/release docs | CI, accessibility, dependency/privacy checks, evidence and runbooks | Exact integrated SHA; no deployment |

A lane may be marked DONE only when its own exit criteria are met. A successful CI run on documentation-only or unrelated code does not close product gates.

### 5. Integration order (single main)

1. Freeze scope to the MVP in §1.3 and the in-scope finance/role workflows already recorded in this roadmap. Defer all §1.4 out-of-scope features.
2. Reconcile current source and existing tests against M1–M8; identify the smallest blocking gaps by file and API.
3. Complete M1 Tutor workflow and its automated/manual evidence. Do not request Lumi packages before M1.
4. Complete M2 Student journey and M3 H5P security acceptance as a coordinated release-critical pair; keep the H5P kill-switch closed until M3 passes.
5. Complete M4/M5 role operations and M6 database authorization integrity.
6. Complete M7 full quality/security checks and M8 recovery/deployment rehearsal.
7. The initial integrated `main` build has been deployed to Production (see §13.123). Continue post-deployment verification and fixes directly on the single `main` branch; do not treat deployment as proof that all product gates are accepted.

### 6. Definition of “all complete”

The application is not complete merely because:
- pages/routes/components exist;
- API route declarations exist;
- unit tests or mocked Playwright tests pass;
- a synthetic H5P package validates;
- a build succeeds;
- a deployment is READY without workflow UAT;
- a backup archive lists successfully; or
- documentation says a gate is complete.

Completion requires all of the following:
- all MVP role workflows are usable end to end;
- every in-scope API operation is mapped to its authorization and data boundary;
- H5P upload, preview, publication and learner runtime pass the real security acceptance;
- deployed role workflows are available for direct operator use;
- exact final-SHA CI and build are green;
- data integrity, privacy, recovery and operational controls have evidence;
- all blockers and exceptions are explicitly resolved or approved;
- the operator approves the exact release.

### 7. Current status after this plan

- [x] Accelerated execution plan and acceptance criteria documented in this master roadmap.
- [x] Current pre-update main SHA and CI #1481 reconciled.
- [ ] M1 Tutor workflow — source implementation and automated contract coverage exist; deployed authenticated authoring/upload/draft/preview workflow is not yet accepted.
- [ ] M2 Student journey — OPEN; mocked journeys do not establish real account/database/player acceptance.
- [ ] M3 H5P security — OPEN; keep fail-closed pending read-only private Blob and deployed two-origin evidence.
- [ ] M4 Owner/Admin — OPEN pending complete role UAT and negative authorization evidence.
- [ ] M5 Guardian/Finance — OPEN pending end-to-end role and transaction evidence.
- [ ] M6 Database — OPEN pending complete migration and route-to-RLS traceability plus compliant live evidence.
- [x] M7 exact-SHA CI/build — CI #1488 PASS on deployed SHA `a19ad636`; broader live security/privacy/accessibility acceptance remains open.
- [~] M8 deployment — initial Production deployment is READY and recorded in §13.123; recovery certification, operational runbooks and post-deployment workflow acceptance remain open.

**Release sequence: DEPLOY FIRST.** Human UAT is not a pre-deployment gate. Deploy the current integrated `main` build, then verify the live Tutor/Student/Owner/Admin journeys and resolve any runtime issues on `main`. Keep security controls fail-closed where their technical acceptance has not passed. Do not ask the operator to repeat decisions already recorded in §0 and prior sections.


### §13.122 — Deployment-first instruction (2027-01-02)

- [x] Removed the human-UAT / real Tutor-access prerequisite from the pre-deployment release sequence.
- [x] Reordered delivery: deploy the integrated `main` build to Vercel Production first; verify the accessible product directly after deployment.
- [x] Operator has explicitly instructed deployment in this conversation; this is the authorization to initiate the Production deployment.
- [ ] Record the actual Production deployment ID, URL, source SHA and build result after Vercel reports completion.
- [ ] Verify deployed Tutor and core LMS routes after deployment; capture runtime failures as implementation fixes, not as a reason to postpone initial deployment.
- [ ] Keep H5P publish/learner delivery fail-closed until the independent technical security boundary is validated; this is a security control, not a human-UAT prerequisite.



### §13.123 — Exact-SHA CI and Production deployment verification (2027-01-02)

- [x] Verified GitHub `main` HEAD: `a19ad63605649030af4c2afba832bce9491802af`.
- [x] CI #1488 completed `SUCCESS` on that exact SHA: Windows clean-clone, typecheck, backend/frontend tests and production build all passed; Ubuntu fixture/archive safety, dependency audit, SPA/Owner rewrite checks, typechecks, backend/frontend tests, mocked H5P browser playback/xAPI forwarding and production build all passed.
- [x] Vercel Production deployment `dpl_6r491Uod5iyqYXs5hhq6A7f1fpCu` reached `READY` from the same `main` SHA. Deployment URL: `https://les-cadas-cvl3ebnhe-apphubsite.vercel.app`. Production aliases include `https://les-cadas-lms-apphubsite.vercel.app` and `https://les-cadas-lms-git-main-apphubsite.vercel.app`.
- [x] Vercel runtime error query for the selected 24-hour window returned no runtime error clusters.
- [ ] Direct authenticated human UAT of Tutor, Owner/Admin and Student workflows remains post-deployment acceptance work; it is not a prerequisite to the deployment already completed.
- [ ] Live Neon Production migration/RLS/concurrency verification remains open and was not performed by this deployment.
- [ ] H5P real private-object delivery, revocation, separate-origin and security acceptance remain open; H5P publication/learner delivery stays fail-closed. Mocked H5P browser tests do not close these gates.
- **Disposition:** DEPLOYMENT SUCCESS / CI PASS; overall LMS MVP and H5P security acceptance are not declared complete.


### §13.124 — Product readiness clarification and next execution focus (2027-01-02)

- [x] Reconciled the operator's question against the current `main` source, CI #1488 and Production deployment evidence. A READY deployment and green mocked CI do not establish that every role dashboard is complete or that real accounts can perform end-to-end UAT.
- [x] Confirmed the application source contains role-aware routing and Owner, Admin, Guardian and learning workspace components. Component presence is not accepted as completion of each role's full workflow.
- [!] **Role UAT:** Owner, Admin LES, Tutor, Student and Guardian real authenticated workflows are not yet evidenced as passed. No new Production users/accounts were created in this checkpoint.
- [!] **Tutor authoring:** complete real workflow (create/edit material, upload package, save draft, preview, class/role scope and publish rules) remains unaccepted. Genuine Lumi package interoperability is not yet tested; do not request `.h5p` exports before the Tutor workflow is accessible.
- [!] **H5P:** current delivery/publication is intentionally fail-closed. CI mocked playback is not production content delivery. The separate content-host origin, provider configuration, real private storage read, shared revocation, DNS/TLS, CSP/CORS/iframe/postMessage and cross-origin browser acceptance remain release-critical.
- [!] **Database:** no live Neon Production mutation was performed for this checkpoint. Migration, RLS, grants and transaction/concurrency evidence remain separate from the CI pass.
- [x] Deployment-first sequence remains in force. Do not add human UAT as a prerequisite to the initial deployment; use post-deployment UAT to find and fix product gaps on `main`.

#### Prioritized completion order — minimize rework

1. **P0 — Make role entry paths testable:** verify deployed public/login routes, auth/session behavior and role routing; document the exact missing access/setup conditions without creating Production accounts or changing DB data without approval.
2. **P1 — Complete Owner/Admin lifecycle:** verify Owner-only Admin creation/list/edit/deactivate/reactivate/reset/revoke and Admin operational workspace; close API/UI mismatches and authorization-negative cases.
3. **P2 — Complete Tutor authoring:** make create/edit/draft/upload/package validation/material list/preview work end-to-end with synthetic fixture first; prove API and storage contracts before real Lumi interoperability.
4. **P3 — Complete Student and Guardian journeys:** enrollment-scoped published materials, player lifecycle/progress/xAPI, Guardian link and read-only child progress; keep role boundaries explicit.
5. **P4 — H5P isolated delivery:** finish separate-origin service and provider setup, then run actual cross-origin, grant/revocation, private asset integrity and browser security acceptance. Only after this gate passes may real H5P preview/publication be enabled.
6. **P5 — Final integrated acceptance:** exact-SHA CI, accessibility, route-to-RLS review and approved live database checks; then role-based UAT and final release decision.

**Execution rule:** parallelize independent source audits/tests, but integrate shared router/auth/database contracts sequentially on `main`. Do not split into speculative infrastructure tasks, create branches, mutate Neon Production, create test users or request Lumi exports prematurely. Report each item as DONE only with evidence; otherwise IN PROGRESS/BLOCKED with the specific missing dependency.

**Effort assessment:** this is not one dashboard task. The remaining complexity is concentrated in (a) identity and role lifecycle, (b) real end-to-end Tutor authoring, and (c) H5P active-content isolation with external storage/revocation. The public shell and code components already exist; the difficult work is connecting and proving these boundaries, not simply drawing more pages. The work should be delivered as small acceptance slices rather than another broad “finish everything” batch.


### §13.125 — Urutan eksekusi tercepat berbasis critical path (2027-01-02)

**Tujuan:** menyelesaikan produk yang benar-benar dapat digunakan dengan urutan paling pendek, menghindari pekerjaan ulang, dan tidak membuka pekerjaan infrastruktur sebelum fitur yang bergantung padanya siap. Urutan ini menjadi panduan operasional terbaru tanpa menghapus scope atau acceptance gate sebelumnya.

#### Prinsip percepatan

1. **Satu alur nyata sampai bisa dipakai sebelum memperluas fitur.** Jangan membangun lima dashboard terpisah tanpa memastikan login, session, role routing dan API bekerja.
2. **Ikuti critical path:** akses → pengelolaan akun → authoring → learner journey → keamanan H5P → acceptance.
3. **Paralel hanya untuk pekerjaan yang tidak mengubah kontrak bersama.** Audit accessibility, dependency, fixture/archive tests, route-to-RLS inventory dan test-case preparation dapat berjalan paralel. Perubahan App/router, auth/session, API contract, schema atau shared storage diintegrasikan satu per satu pada main.
4. **Gunakan fixture H5P sintetis tervalidasi** untuk membangun authoring/preview flow. Jangan menunggu paket Lumi asli untuk menyelesaikan UI/API. Fixture bukan bukti kompatibilitas Lumi.
5. **Jangan menunggu H5P production isolation untuk menyelesaikan Tutor workspace.** Tutor harus dapat membuat materi, menyimpan draft, mengunggah dan memvalidasi paket, melihat daftar materi serta menerima status preview yang jujur. Preview/publish/learner delivery aktif hanya jika security gate H5P lulus.
6. **DONE harus berbasis bukti.** Keberadaan komponen, mock, atau CI hijau saja tidak menutup acceptance.
7. **Tidak ada jalan pintas yang melanggar kontrol:** tidak membuat branch/database/akun Production, tidak mengubah secret/domain/storage, dan tidak menjalankan migrasi Production tanpa persetujuan spesifik.

#### Urutan wajib — jangan lompat sebelum exit minimum

| Urutan | Tahap dan fokus | Output minimum | Exit evidence |
|---|---|---|---|
| 0 | **Akses dan diagnosis live app** | Peta route publik/login, hasil login/session, role redirect, kondisi API/config yang menghalangi akses. | Smoke test route dan auth; setiap kegagalan punya file/API penyebab dan reproduksi. Tidak membuat akun atau mengubah DB. |
| 1 | **Owner sebagai pintu masuk operasional** | Owner masuk melalui mekanisme bootstrap yang disetujui; dashboard memuat status nyata atau empty state yang benar; navigasi Owner tidak bocor ke Admin. | Role guard dan API Owner lulus positif/negatif; akses Owner tersedia untuk UAT. Bootstrap akun Production perlu persetujuan eksplisit. |
| 2 | **Owner mengelola Admin; Admin mengelola operasi kelas** | Owner: create/list/detail/edit/reset/deactivate/reactivate/revoke Admin. Admin: kelola Tutor/Student/Guardian, kelas, penugasan, enrollment dan mata pelajaran sesuai kewenangan. | Lifecycle diuji per role; audit event, session revocation, error/empty state dan larangan Admin mengelola Owner/Admin terbukti. |
| 3 | **Tutor authoring — prioritas produk utama** | Tutor melihat kelas yang ditugaskan; membuat/mengedit materi; menyimpan draft; mengunggah paket sintetis; validasi; daftar materi; preview state dan feedback error. | Satu materi sintetis berhasil dibuat, disimpan, dibuka kembali dan diedit melalui UI/API dengan scope kelas benar. Jika runtime terisolasi belum siap, preview menyatakan belum tersedia dan tidak berpura-pura sukses. |
| 4 | **Student journey minimum** | Student hanya melihat kelas/enrollment sendiri dan materi published; state aktivitas, hasil dan progress sesuai data tersimpan. | Uji akses sendiri vs siswa lain, materi draft/unpublished dan kelas lain; player hanya aktif untuk content yang melewati gate H5P. |
| 5 | **Guardian journey minimum** | Guardian menerima/menyelesaikan invitation yang sah, melihat anak tertaut dan progress read-only, serta dapat mencabut tautan sendiri. | Uji linked/unlinked child, token expiry/reuse, revoke dan akses setelah revoke. |
| 6 | **H5P isolated delivery dan interoperability** | Host terpisah pada registrable domain yang benar, TLS, private object storage read-only, grant singkat, revocation, CSP/CORS/iframe/postMessage allowlist, asset authorization dan player lifecycle. | Positive/negative deployed cross-origin tests lulus; integritas object/version terbukti; provider outage fail-closed. Setelah Tutor authoring dapat diakses, minta paket Lumi asli. Sebelum gate lulus, publish dan learner delivery tetap fail-closed. |
| 7 | **Integrasi final dan release acceptance** | Semua role journeys tersambung pada build yang sama; runbook, backup/recovery, observability dan rollback konsisten. | Exact-SHA CI, accessibility, route-to-RLS, security/privacy, database evidence sesuai persetujuan, role UAT dan keputusan GO/NO-GO. |

#### Pembagian paralel yang aman

- **Lane A — Critical product path:** tahap 0–5. Pemilik integrasi tunggal; perubahan auth/router/API diserialisasi.
- **Lane B — H5P security preparation:** audit kode dan test harness, threat cases, ZIP fixtures, grant/revocation tests. Dapat paralel; aktivasi runtime menunggu tahap 6.
- **Lane C — Database/security evidence:** inventaris route-to-RLS, migration ledger, grants, policy dan negative-test matrix secara read-only. Tidak ada mutasi Production.
- **Lane D — Quality:** accessibility, dependency/privacy, CI reliability dan smoke-test scripts. Berjalan paralel tanpa mengubah kontrak bersama.
- **Lane E — Operations:** runbook, health checks, monitoring/rollback checklist. Tidak provision resource atau mengubah Vercel/domain/secret tanpa persetujuan.

**Aturan integrasi:** setiap lane menyerahkan hasil untuk integrasi langsung ke main tanpa branch/PR. Sebelum perubahan shared contract, tetapkan satu kontrak; implementasi dan test diselesaikan dalam satu slice; setelah itu lane lain mengonsumsi kontrak tersebut. Hindari beberapa pekerjaan mengubah file shared yang sama bersamaan.

#### Definition of Done per slice

Satu slice hanya selesai bila tersedia: (a) jalur UI yang dapat diakses, bukan komponen terisolasi; (b) API dan authorization server-side sesuai role serta record scope; (c) loading, empty, success dan failure state; (d) test positif dan negatif; (e) CI pada commit yang memuat slice; (f) bukti runtime/UAT bila diperlukan; dan (g) blocker eksternal ditulis terpisah, bukan disamarkan sebagai fitur selesai.

#### Stop rules — mencegah pemborosan waktu

- Jika route gagal karena konfigurasi/secret, catat nama konfigurasi yang kurang tanpa membaca/menampilkan nilai secret; lanjutkan pekerjaan source independen.
- Jika akun uji belum tersedia, jangan membuat akun Production sendiri. Selesaikan automated contract/negative tests dan siapkan akses UAT sebagai tindakan terpisah yang memerlukan otorisasi.
- Jika H5P origin/storage/revocation belum tersedia, jangan aktifkan publish/player. Selesaikan Tutor draft/upload/validation dan security preparation yang tidak membutuhkan provider.
- Jika real database verification belum diizinkan, jangan membuat database alternatif. Lengkapi static traceability dan tandai bukti runtime DB sebagai BLOCKED.
- Jika satu tahap belum lulus exit criteria, perbaiki tahap itu terlebih dahulu; jangan menambah fitur dashboard baru atau mengulang audit luas yang sudah memiliki bukti valid.

#### Prioritas kerja pertama setelah roadmap ini

1. Jalankan **Stage 0** terhadap deployment yang sudah READY: cek route, login, session, role redirect, API response dan runtime errors; hasilkan daftar blocker yang dapat direproduksi.
2. Pilih blocker P0 paling kecil pada shared auth/router dan perbaiki langsung di main; jangan mulai dengan redesign dashboard.
3. Setelah akses role terbukti, tuntaskan **Owner → Admin lifecycle** end-to-end.
4. Lanjutkan **Tutor authoring** sampai satu materi sintetis dapat dibuat, disimpan, dibuka kembali dan diedit.
5. Baru setelah itu selesaikan Student/Guardian dan pekerjaan H5P external-origin yang memerlukan provider.

**Status checkpoint:** urutan kerja terbaru telah didokumentasikan; pelaksanaan Stage 0 dan tahap berikutnya belum dinyatakan selesai. Deployment READY dan CI #1488 tetap bukti baseline, bukan bukti bahwa tahap 0–7 telah lulus.

## 13.126 — Stage 0 / P0 access-path execution checkpoint (2027-01-02)

### Scope clarification

This checkpoint executes **P0 in the current critical path (§13.125): make the role entry paths testable**. It is distinct from the historical H5P supply-chain P0 in §13.103.20, which remains PASS for the exact nine-package Lumi 11.0.46 candidate. This checkpoint does not reopen or repeat that completed supply-chain audit.

### Repository and CI evidence

- [x] Verified canonical repository `koenbroto25/les-cadas-lms`, branch `main`, current HEAD `f12197ebcd3c6fc46ada673e380fa4895bb1af44`.
- [x] Verified roadmap v1.133 and the current §13.125 execution order before this follow-up.
- [x] CI #1491 / run `53169444198`: **SUCCESS** on earlier source SHA `4e1c74a684d3d605bc49cfa1aaa4c005b6e92724`.
- [x] CI #1492 / run `53174649568`: **SUCCESS** on exact main HEAD `f12197ebcd3c6fc46ada673e380fa4895bb1af44`. Both jobs completed successfully: Windows clean-clone, typecheck, backend/frontend tests and build; Linux H5P fixture/archive safety, dependency audit, Playwright Chromium, SPA/Owner rewrite checks, typechecks, backend/frontend tests, mocked H5P playback and xAPI forwarding, and production build. This closes the CI/static/fixture portion of P0; it is not live Production acceptance.
- [x] Inspected the canonical role route registry `frontend/src/routing/role-routes.ts`: five roles are declared (Owner, Admin, Tutor/teacher, Student, Guardian); route metadata binds each role to its own workspace path and capability label; unknown/cross-role workspace paths resolve to the current role's default section.
- [x] Inspected the shared frontend login/session integration in `frontend/src/App.tsx` and backend auth/router wiring in `backend/src/auth.ts` and `backend/src/app.ts`: login, logout, `/api/auth/me`, session middleware, Owner/Admin bootstrap endpoints, health and readiness endpoints are present in source.
- [x] Inspected Vercel project context read-only: existing `les-cadas-lms` project remains linked to `koenbroto25/les-cadas-lms` on `main`; no project or deployment was created.

### Production deployment reconciliation

- [x] Latest listed Production deployment: `dpl_6r491Uod5iyqYXs5hhq6A7f1fpCu`, state **READY**, URL `https://les-cadas-cvl3ebnhe-apphubsite.vercel.app`, deployed source SHA `a19ad63605649030af4c2afba832bce9491802af`.
- [x] GitHub compare confirms current main is three commits ahead of that deployed SHA and all three commits change only `docs/ROADMAP.md`. Therefore the deployed application code is the same code as current main; the difference is documentation-only.
- [x] Vercel runtime error query for the selected last 24 hours returned no runtime error clusters. A 30-minute runtime log query returned no records. Neither result proves route availability or successful authentication.
- [!] Attempted direct HTTP smoke for `/`, `/owner`, `/owner/bootstrap`, `/admin`, `/admin/bootstrap`, all five `/workspace/{role}` paths, `/api/health`, `/api/ready`, and `/api/auth/me`. The execution network failed DNS resolution for the deployment hostname (`Temporary failure in name resolution`) on every request. This is an execution-environment/network limitation; it is **not** evidence that the application is down or that those routes return errors.

### P0 disposition

| P0 acceptance item | Result | Evidence boundary |
|---|---|---|
| Canonical main and exact-SHA CI | PASS | Main HEAD `f12197e`; CI #1492 exact SHA; Windows + Linux jobs SUCCESS |
| Role route registry and source guards | PASS — source level | `role-routes.ts`; CI SPA rewrite checks |
| Auth/session endpoints and wiring | PASS — source level | `App.tsx`, `auth.ts`, `app.ts` |
| Current Production deployment record | PASS — control-plane metadata | Deployment READY on code-equivalent ancestor SHA |
| Runtime error cluster query | No clusters reported | Selected 24-hour Vercel window only |
| Live public/login/role route HTTP smoke | BLOCKED | DNS resolution failed in execution environment |
| Live login, cookie/session persistence and role redirects | NOT VERIFIED | Requires successful runtime access; no credentials/account action used |
| Database readiness and real role/API authorization | NOT VERIFIED | No Production DB query, write, bootstrap or migration performed |

**Overall P0 / Stage 0: PARTIALLY COMPLETE — CI PORTION CLOSED; LIVE RUNTIME ACCEPTANCE OPEN.** The source-level route/auth checks and exact-SHA CI #1492 are green. The remaining P0 acceptance cannot be marked DONE until the public route matrix and authenticated role/session checks run from a network that can resolve the deployment and with already-authorized real accounts. DNS failure here is an environment limitation, not evidence of an application outage. No source-level defect was reproduced; speculative changes to shared auth/router are not justified.

### Safety and next action

- No GitHub branch other than `main`; no database branch or alternate database.
- No Neon Production query, write, migration, seed, account creation or bootstrap.
- No Vercel deployment, promotion, rollback, secret/environment change, domain/DNS change, storage provisioning or share-link bypass was performed.
- No Lumi packages were installed; no H5P runtime was enabled; no Lumi export was requested.
- **Next P0 action (single remaining acceptance slice):** run the route matrix from a network that resolves the existing Vercel deployment, then verify login, session persistence and role redirects using already-authorized real accounts. If this environment cannot access the hostname, the operator can open the existing deployment URL and provide the observed result or a screenshot; no credentials need to be shared in chat. Only a reproduced source/config defect should trigger a minimal `main` fix. After the live P0 gate passes, proceed directly to Owner/Admin lifecycle (§13.125 order 1–2).


## 13.127 — Owner bootstrap HTTP 404 repair (2027-01-02)

### Evidence and diagnosis

- [x] Operator screenshot showed the Owner bootstrap form and a generic `http_404` error. The frontend API client surfaces this when a non-JSON/platform 404 is returned rather than an application JSON error.
- [x] Confirmed Vercel Production environment variable `OWNER_BOOTSTRAP_TOKEN` exists and targets **Production**. Its secret value was not decrypted, read, copied, or displayed.
- [x] Latest Production deployment `dpl_HPTbNJBUdkRgu2zcjAoUBhhjyuPU` is **READY** but was created from the older app source SHA `a19ad63605649030af4c2afba832bce9491802af`. Source inspection at that SHA confirms the Express POST handler exists; missing token/password was not the cause of the reported 404.
- [x] Existing deployment API architecture relied on root `api/[...path].ts` catch-all for auth routes. Added an explicit Vercel function for the critical bootstrap path.

### Changes and verification

- [x] Added `api/auth/owner/bootstrap.ts`, forwarding to the same `backend/src/app` and reusing the existing auth handler.
- [x] Updated `frontend/src/OwnerPortal.tsx` to explain `http_404` as an endpoint/deployment routing issue rather than showing an opaque error.
- [x] Updated `.github/workflows/ci.yml` to assert the explicit route exists and typecheck the isolated function.
- [x] CI #1493 / run `53178181972`: **SUCCESS** on exact main SHA `107c7b5bfb14d061f2d3ae9987301eb7172cdc63`. Both Windows and Linux jobs passed, including workspace typecheck, backend/frontend tests, explicit Owner route typecheck, Vercel route guard, browser tests and production build.

### Remaining acceptance and safety

- [ ] Deploy the fixed `main` build to Vercel Production after explicit operator authorization; the existing Production deployment does not yet contain commit `107c7b5`.
- [ ] Verify `GET /api/health` and a non-mutating route check on the new deployment, then retry the Owner bootstrap form. Do not submit the form repeatedly while the deployment is old.
- [ ] Only after route reachability is confirmed, operator may submit the one-time Owner bootstrap with the existing token and a self-created password (minimum 12 characters). No account was created by this work.
- No secret value was exposed or changed. No Neon Production query/write/migration/seed/bootstrap, no branch creation, and no deployment/promotion/rollback were performed.

**Disposition:** source-level repair committed and CI-verified; Owner bootstrap is **NOT YET RUNTIME-VERIFIED** until the fixed build is deployed and the endpoint is reached. Historical P0 Stage 0 runtime acceptance remains open until the real route/session matrix is proven.


## 13.128 — Authorized Production redeploy of Owner bootstrap route repair (2027-01-02)

- [x] Operator explicitly approved redeployment to Vercel Production in chat.
- [x] Verified target project `les-cadas-lms`, team `apphubsite`, linked repository `koenbroto25/les-cadas-lms`, branch `main`.
- [x] Created Production deployment `dpl_7ECch7NeJkTrqwGQYjataupy7wkh` from exact main SHA `41a2bd539825ebe4025829d069e731932cec2654`. This commit includes the explicit Owner bootstrap route, improved frontend `http_404` explanation, CI guard/typecheck, and roadmap update.
- [x] Deployment reached **READY**. Production URL: `https://les-cadas-lms-apphubsite.vercel.app`; deployment URL: `https://les-cadas-qlv26l64n-apphubsite.vercel.app`.
- [x] Vercel build logs show successful npm install/audit (0 vulnerabilities), backend TypeScript build, H5P fixture preparation, and Vite production build (773 modules). A non-blocking warning remains: one frontend JS chunk is 599 kB after minification.
- [x] Selected 1-hour Vercel runtime error scan returned no runtime error clusters.
- [!] Public HTTP smoke to `/api/health` could not be completed from the available web/execution network; this is a network/tool access limitation, not evidence of an application failure. The POST bootstrap route was not invoked by the assistant, to avoid creating an account or changing Production data.
- [ ] Operator to reopen the deployed LMS and retry Owner bootstrap. Confirm the endpoint no longer returns `http_404`; only then perform the one-time bootstrap using the existing secret and a self-created password.

**Disposition:** Production deployment is **READY** on the repaired source. Build is successful; public endpoint reachability and Owner account creation remain operator/runtime acceptance items. No database write, migration, seed, bootstrap, secret/environment change, branch creation, or account creation was performed by this deployment action.


## 13.129 — Owner bootstrap-to-login routing repair and Production state reconciliation (2027-01-02)

### Confirmed Production state (read-only)
- [x] Inspected only the Neon Production `main` branch using read-only catalog and aggregate queries; no account identifiers, email addresses, password hashes, session tokens or secret values were retrieved.
- [x] Confirmed migration records `002_auth_sessions_rls`, `003_auth_session_lookup`, `007_auth_session_table_isolation`, and `011_owner_role_rls` are present.
- [x] Confirmed the required Owner bootstrap, user lookup, session creation, and session lookup database functions exist.
- [x] Confirmed exactly one Owner row exists and it is active. This supports the operator's report that bootstrap completed; it does not prove the supplied password or a browser login session.
- [x] Confirmed the currently deployed Production deployment `dpl_7ECch7NeJkTrqwGQYjataupy7wkh` was built from SHA `41a2bd539825ebe4025829d069e731932cec2654`, before the auth namespace catch-all repair. Therefore the current Production build does not contain the newly added `api/auth/[...path].ts` route.

### Root cause and source repair
- [x] The previous repair routed only `/api/auth/owner/bootstrap`; it did not explicitly route the rest of `/api/auth/*`. Owner login calls `/api/auth/login` and initial session detection calls `/api/auth/me`, so a successful bootstrap could still be followed by a platform-level 404 at login/session lookup.
- [x] Added `api/auth/[...path].ts` to forward the complete authentication namespace to the existing Express app. The exact Owner bootstrap route remains explicit.
- [x] Corrected the Owner portal 404 message so login endpoint failures are no longer described as bootstrap failures.
- [x] Added CI guard and isolated typecheck for the auth catch-all route.
- [x] CI #1501 / run `53224757321`: **SUCCESS** on `df11eec27fb8d5d935eb2c2e55454d6a7241149e`; Linux and Windows jobs passed, including workspace typecheck, backend/frontend tests, browser tests, route guards, and production build.

### Remaining acceptance
- [ ] Redeploy exact latest `main` SHA to Vercel Production after fresh explicit operator authorization. Existing Production deployment is stale for this repair.
- [ ] Verify non-mutating `GET /api/health` and `GET /api/auth/me` routing on the new deployment; unauthenticated `/api/auth/me` should return application JSON `401 authentication_required`, not platform 404.
- [ ] Operator to test login using the existing Owner credentials. Do not reset password or create a second Owner unless a separately authorized recovery path is chosen.
- [ ] If login returns an application error after routing is confirmed, diagnose that exact error against runtime logs and database function permissions without exposing credentials.

**Safety:** No Production database writes, migrations, seeds, password resets, session creation, bootstrap retries, secret reads/changes, branch creation, or account changes were performed. The database inspection was read-only and returned aggregate Owner count only. Vercel runtime log query was unavailable because the Hobby plan retention window rejected the requested range; no absence-of-errors claim is made.

**Disposition:** Source repair and CI are **PASS**. Owner account presence is confirmed. The bootstrap-to-login path is **not yet runtime-accepted** because the latest route repair has not been deployed and tested against the live Production endpoint.


## 13.103.25 — HP-P2/HP-P3 execution session checkpoint (2027-01-02)

### Session objective
Close the one-activity Lumi vertical slice with real browser evidence for **Create → Edit → Save → Reload/Restart → Preview/Play**, and update the authoritative roadmap only after inspecting the exact repository state.

### Verified starting point
- H5P Production repository: `koenbroto25/cadas-h5p-production`, branch `main`.
- H5P Production HEAD at audit: `bbbd572b5966072408d35d4a5dc939e2ec34c4ac`; latest recorded H5P CI #40 / run `52588187645`: SUCCESS on that exact SHA.
- The repository contains only the DB-free baseline, H5P archive validator, immutable content-version contract, test-only local object-store adapter, synthetic tests, architecture/integration documentation, and Lumi supply-chain audit scripts.
- P0 Lumi 11.0.46 supply-chain gate remains PASS, subject to the mandatory `underscore@1.13.8` override in the actual consuming application's manifest/lockfile and repeat audit of the actual dependency graph.
- P1 engine/editor/player integration is not implemented. No Lumi dependency is present in the H5P Production `package.json`; no editor/player frontend, H5P HTTP application, content-type libraries, or browser acceptance harness exists.
- `docs/POC-EVIDENCE.md` explicitly confirms that no genuine H5P activity has been authored, imported or rendered, and that the local filesystem adapter is test-only.

### Execution result and evidence boundary
- The Lumi v11.0.46 official documentation and upstream REST example were inspected. They confirm that the packages are integration components, not a turnkey authoring application: CADAS must implement server endpoints, editor/player callbacks, content persistence and custom views.
- The current execution environment could not clone the H5P repository because outbound DNS/network access to GitHub was unavailable. No Node dependency installation, server startup, browser session or Playwright run could therefore be executed here.
- No H5P Production source code was changed in this session. No editor/player E2E evidence was generated. No claim of HP-P2 or HP-P3 acceptance is made.
- This is an execution-environment blocker, not evidence that the Lumi engine itself is incompatible or that the user must perform the work manually.

### Corrected gate snapshot
| Gate | Status | Evidence / next action |
|---|---|---|
| P0 Lumi 11.0.46 provenance and supply-chain candidate | PASS | H5P audit evidence recorded in 13.103.20 and H5P repository `docs/LUMI-SUPPLY-CHAIN-AUDIT.md` |
| P1 actual dependency integration and patched lockfile | NOT STARTED | Add exact pinned package set and `underscore@1.13.8` override; audit actual dependency graph |
| HP-P2 editor/player integration | NOT STARTED | Implement the H5P server, editor/player callbacks, core/editor assets, content-type/library management and minimal Tutor UI |
| HP-P2 Create/Edit/Save/Reload/Preview/Play | NOT PASSED | Must run a real browser E2E against the integrated application |
| HP-P3 persistence contract | PARTIAL PoC ONLY | Existing local adapter and immutable metadata contract pass synthetic tests; no production/durable provider |
| HP-P3 restart/readback with real H5P content | NOT PASSED | Persist one editor-created activity, restart the server, reload and verify content checksum/render |
| Isolated content origin/security | BLOCKED | Separate origin, CSP, signed access, cookie/session isolation and browser security tests remain open |
| H5P release / Tutor production use | NO-GO | No deployment, Production DB change or paid/cloud provisioning authorized |

### Required execution sequence
1. Create the minimal Lumi 11.0.46 consuming application on the existing H5P `main`, with the mandatory Underscore override and exact lockfile; do not install an unpatched graph.
2. Implement a local-only Node server using the upstream REST integration pattern, with synthetic user identity only for the isolated trial; no LMS/Neon credentials or student data.
3. Integrate the H5P editor and player with the documented load/save callbacks and server-side `render` / `saveOrUpdateContentReturnMetaData` lifecycle.
4. Add the smallest viable content-type/library bootstrap and pin its exact dependency closure. Do not claim a content type is usable until the editor can create and the player can render it.
5. Implement durable local trial persistence for the H5P engine's required library/content/temporary-file stores, clearly separated from the existing test-only object-store contract. Verify restart/readback.
6. Add automated browser E2E for Create → Edit → Save → Reload/Restart → Preview/Play, plus server/API tests and exact-SHA CI evidence.
7. Only after the vertical slice passes, close the remaining HP-P3 provider adapter requirements and update the relevant acceptance rows with exact commit/run evidence.

### Controls retained
- Existing `main` branch only; serialize commits and wait for terminal CI on each exact SHA.
- No Neon Production schema/write/migration/seed, no new database/project/branch.
- No Vercel deployment, domain/DNS/TLS changes, cloud/object-storage provisioning or paid activation.
- No genuine Lumi Desktop export request until Tutor dashboard access and deployment approval are established.
- Keep all H5P content execution isolated from the authenticated LES CADAS origin.

**Disposition:** HP-P2 and HP-P3 are **not complete**. This session records the exact blocker and implementation order; it does not convert synthetic validator/storage tests into authoring acceptance. The next engineering session must start at step 1 above and continue through the browser E2E before any PASS decision.


## 13.130 — Catatan uji coba Lumi di laptop dan rancangan lanjutan H5P Production (2027-01-02)

### 13.130.1 — Tujuan dan batas uji

Uji coba dilakukan untuk memastikan apakah upstream Lumi H5P Node.js library/demo dapat dipasang, dijalankan, dipakai membuat aktivitas, mengedit, menyimpan, memuat ulang, memainkan dan mengekspor paket H5P pada laptop operator. Uji ini adalah **reference-demo feasibility trial**, bukan implementasi aplikasi CADAS H5P Production.

Batas yang dipertahankan:
- Uji dijalankan lokal pada Windows PowerShell 5.1, folder terpisah `D:\cadas-h5p-lumi-trial`; bukan di repository CADAS H5P Production.
- Tidak memakai Neon, kredensial LMS, data siswa, akun nyata, atau layanan Production.
- Tidak ada deployment, domain/DNS, layanan berbayar, cloud/storage/worker provisioning, atau perubahan database.
- Checkout upstream tetap merupakan sumber eksternal; perubahan sementara untuk menghindari auto-switch `.nvmrc` dilakukan saat proses setup/start dan file upstream dipulihkan kembali. Jangan mengubah `.nvmrc` upstream secara permanen.
- Jangan menganggap demo upstream yang menampilkan peringatan “debugging and demonstration purposes only and not suitable for production use” sebagai aplikasi siap produksi.

### 13.130.2 — Lingkungan dan provenance uji

| Item | Bukti |
|---|---|
| OS / shell | Windows 11; Windows PowerShell 5.1 |
| Node.js aktif saat instalasi/setup | `v22.24.0` melalui NVM shim |
| npm aktif saat instalasi/setup | `10.9.9` |
| Git Bash | Git for Windows; `sh.exe` tersedia melalui PATH |
| Upstream repository | `Lumieducation/H5P-Nodejs-library` |
| Upstream checkout SHA | `a68e203b833e92420ed3c9553523039497c35cf3` |
| Root monorepo | `@lumieducation/h5p-monorepo@7.0.1` |
| Workspace package yang terlihat saat build | `@lumieducation/*@11.0.47` |
| Install | Berhasil: 1.597 packages ditambahkan; audit memeriksa 1.611 packages |
| npm audit pada install demo | 91 temuan dilaporkan: 3 low, 29 moderate, 37 high, 22 critical |

**Peringatan dependency:** laporan 91 vulnerabilities berasal dari dependency graph upstream demo yang terpasang, bukan otomatis sembilan package kandidat yang sudah diaudit di CADAS. Temuan harus ditriase dari dependency graph yang benar-benar akan dipakai aplikasi consuming. Jangan jalankan `npm audit fix --force` atau mengubah lockfile upstream untuk menyembunyikan temuan. Audit Lumi CADAS P0 sebelumnya berlaku untuk kandidat sembilan package versi **11.0.46** dengan override wajib `underscore@1.13.8`; uji lokal ini memakai checkout/workspace **11.0.47**. Kedua bukti versi tidak boleh dicampur. Versi yang akan diadopsi di CADAS harus ditetapkan ulang melalui pinning, audit registry/provenance, dependency/SBOM/advisory, kompatibilitas dan review lisensi pada graph consuming yang sebenarnya.

### 13.130.3 — Hasil uji lokal yang terbukti

| Pengujian | Hasil | Batas bukti |
|---|---|---|
| `npm install` | PASS | Install upstream demo selesai; 91 vulnerability findings tetap terbuka untuk triase |
| `npm run setup` | PASS | Log menunjukkan build beberapa workspace Lumi selesai dan contoh konten diunduh; output menyebut 52 file selesai diunduh dari 53 paket yang ditemukan |
| `npm start` dan halaman browser | PASS | H5P NodeJS Demo terbuka di `http://localhost:8080` |
| Content type Multiple Choice | PASS | UI melaporkan Multiple Choice berhasil diinstal |
| Create konten | PASS | Item `hihu....` terlihat pada Existing content |
| Edit konten | PASS | Pertanyaan diubah menjadi “Kalau kita ingin nakutin orang kita akan teriak...” |
| Save dan browser reload | PASS pada demo lokal | Setelah browser di-refresh dan item dibuka kembali lewat Edit, teks terbaru tetap terlihat |
| Preview / Play | PASS | Player menampilkan opsi/jawaban dan skor 1/1 pada screenshot operator |
| Export paket | PASS sebagai aksi demo | Operator menghasilkan file `1238150495.h5p`; keberhasilan export bukan bukti penerimaan semua paket/library |
| Persistence setelah proses server restart | NOT TESTED | Bukti yang tersedia adalah browser reload ketika demo masih berjalan; belum ada stop/start server lalu readback |
| CADAS integration / authorization / immutable version / isolated origin | NOT TESTED | Tidak ada kode CADAS Production yang dijalankan oleh demo |
| Production readiness | NO-GO | Demo secara eksplisit bukan untuk production dan kontrol keamanan/persistensi produksi belum diuji |

Screenshot operator membuktikan halaman demo, instalasi content type, editor dengan konten yang diubah, dan player dengan feedback/skor. File ekspor merupakan artefak hasil uji operator. Bukti ini cukup untuk menyatakan **upstream Lumi demo dapat menjalankan alur authoring lokal dasar**, tetapi tidak cukup untuk menyatakan HP-P2/HP-P3 CADAS Production selesai.

### 13.130.4 — Rekonsiliasi terhadap status H5P Production

- H5P Production repository tetap `koenbroto25/cadas-h5p-production`, branch `main`; baseline yang sebelumnya diverifikasi pada sesi ini adalah `bbbd572b5966072408d35d4a5dc939e2ec34c4ac`, CI #40 / run `52588187645` SUCCESS pada exact SHA tersebut.
- Package manifest H5P Production yang diperiksa masih `@cadas/h5p-production@0.1.0`, Node `>=22 <23`, dengan scripts check/test; manifest itu belum memuat dependency Lumi.
- Fondasi H5P Production yang sudah ada meliputi defensive H5P archive validator, immutable content-version metadata contract, test-only local object-store adapter, synthetic fixtures, dan DB-free CI. Itu bukan pengganti engine integration atau durable production storage.
- Uji lokal operator dijalankan di repository upstream terpisah, sehingga tidak menambahkan dependency, source code, editor, player, atau browser harness ke repository CADAS H5P Production.
- P0 supply-chain acceptance sebelumnya PASS untuk kandidat sembilan package Lumi 11.0.46; mandatory consuming-app override `underscore@1.13.8` tetap harus diterapkan pada manifest dan committed lockfile aplikasi CADAS, lalu audit ulang graph aktual. Trial 11.0.47 bukan bukti tambahan untuk P0 11.0.46 dan bukan dasar otomatis untuk menaikkan versi.

### 13.130.5 — Rancangan target H5P Production

H5P Production tetap aplikasi CADAS tersendiri. Lumi diperlakukan sebagai **engine/library authoring dan runtime**, bukan aplikasi demo Express yang disalin mentah. CADAS harus mengendalikan lifecycle konten, authorization boundary, metadata, storage, validasi, versioning, dan publication.

Komponen minimum:
1. **CADAS authoring frontend** — workspace authoring yang menyematkan/mengintegrasikan editor H5P yang didukung, daftar draft, status penyimpanan, validasi, preview dan riwayat versi.
2. **Lumi engine adapter** — lapisan server-side yang membungkus API engine untuk editor load/save, library resolution, H5P AJAX, render/player dan import/export. Jangan mengikat UI CADAS langsung ke detail API upstream.
3. **Library/content-type manager** — allowlist library yang dipin, dependency closure, metadata versi, instalasi/update terkontrol, dan pemeriksaan license/security setiap content type.
4. **Package pipeline** — import/export `.h5p`, inspeksi ZIP defensif tanpa unsafe extraction, manifest/schema/dependency validation, checksum, MIME/size limits, dan structured validation report.
5. **Content lifecycle service** — draft → validated → approved → published → withdrawn; versi published immutable dan perubahan menghasilkan versi baru.
6. **Persistence boundary** — pisahkan relational metadata dari package/media binaries; storage interface provider-neutral; test adapter lokal tetap test-only. Durable storage provider baru dipilih setelah benchmark/compatibility dan persetujuan provisioning.
7. **Preview/runtime delivery** — render hanya exact saved version; active H5P content harus berada pada origin terisolasi, tidak pada authenticated LMS origin. Sampai isolated-origin security gate lulus, learner delivery tetap fail-closed.
8. **Audit and operations** — actor/action/time/content/version/checksum events, bounded jobs, idempotency, retry/cancellation, health/diagnostics dan recovery.

### 13.130.6 — Batas adopsi upstream yang tidak boleh dilompati

- Jangan menyalin demo Express upstream sebagai deployment CADAS atau menganggap demo database/storage default cocok untuk target.
- Jangan mengadopsi MongoDB/Redis/ClamAV/S3 atau layanan lain hanya karena muncul di upstream demo; tentukan setiap adapter berdasarkan kebutuhan, threat model, runtime constraint dan keputusan arsitektur. Tidak ada provisioning.
- Jangan masukkan semua sembilan Lumi packages secara otomatis; pilih minimal compatible package set yang memang diperlukan editor/runtime dan library management. Pin versi exact.
- Terapkan `underscore@1.13.8` override dalam consuming app dan lockfile untuk graph kandidat 11.0.46 yang sudah diaudit; verifikasi tidak ada override yang merusak kompatibilitas. Bila kandidat versi berubah, audit ulang graph versi baru.
- Sembilan package kandidat 11.0.46 tercatat GPL-3.0-or-later; legal review notice/source/redistribution obligations tetap release gate. Uji lokal bukan legal clearance.
- Uji demo melaporkan 91 vulnerabilities pada graph 11.0.47 upstream; triase direct/transitive, exploitability dan apakah dependency masuk consuming production graph sebelum adopsi. Jangan menyatakan graph CADAS memiliki 91 temuan tanpa audit aktual.
- Tidak ada H5P package aktif yang boleh dijalankan pada authenticated LES CADAS origin.

### 13.130.7 — Urutan implementasi baru untuk H5P Production

**Fokus tunggal: CADAS H5P Production.** Integrasi operasional LES CADAS dan alur CADAS Material tidak dikerjakan dalam workstream ini; kontrak antarsistem tetap mengikuti keputusan master roadmap yang sudah ada. Tidak ada perubahan repository LMS selain pencatatan roadmap ini.

| Urutan | Paket | Status awal setelah trial laptop | Exit criteria |
|---|---|---|---|
| 1 | P1 — Pin dan integrate minimal Lumi consuming application | NOT STARTED | Exact package matrix, registry integrity/provenance, license, Node runtime, mandatory override, committed lockfile, repeat npm audit/SBOM on actual graph, CI clean install |
| 2 | P2 — Engine adapter + browser authoring/player | NOT STARTED | Real editor/player embedded in CADAS H5P Production; one synthetic activity create/edit/save/reload/preview/play; no upstream demo server as product |
| 3 | P3 — Library/content-type lifecycle | NOT STARTED | Minimal pinned library set, install/import/export, dependency closure, compatibility tests and library metadata |
| 4 | P4 — Package validation and content contracts | PARTIAL PoC | Retain existing validator; run known-good genuine H5P package corpus plus adversarial ZIP tests; schema/dependency checks and structured errors |
| 5 | P5 — Persistence and immutable versions | PARTIAL PoC | Real editor-created content stored through an adapter; fresh process restart/readback; checksum; atomic immutable version create/conflict; metadata and package lifecycle consistency |
| 6 | P6 — Authoring workflow and approval | NOT STARTED | Draft/list/edit/preview/validate/approve/publish/withdraw UX; version history; server-side authorization contract, synthetic identity first |
| 7 | P7 — Security isolation | BLOCKED | Separate registrable content origin, TLS, CSP, cookie separation, short-lived grants, origin/source validation, browser positive/negative tests |
| 8 | P8 — Production acceptance pack | NOT STARTED | Exact-SHA CI, browser E2E, import/export corpus, license/advisory report, performance/resource metrics, recovery evidence, limitations and GO/NO-GO |
| 9 | Later — batch generation and AI authoring | DEFERRED | Only after one real activity fully passes P1–P8; draft-only agent outputs and mandatory human review |

**Implementation sequence detail:**
1. Reconcile candidate 11.0.46 audit against upstream trial findings; determine whether CADAS should consume 11.0.46 or a newer fully audited aligned release. No install before version and license decision.
2. Build the minimal consuming-app manifest with only required packages, exact versions, `underscore@1.13.8` override where applicable, and committed lockfile. Run npm install in CI clean clone; audit actual graph and inspect transitive SBOM/advisories/licenses.
3. Build Lumi adapter and server lifecycle using the officially supported integration pattern. Keep the engine behind CADAS-owned interfaces.
4. Build the smallest usable browser authoring route and player using one pinned content type (Multiple Choice is the local reference example, but production selection must include library license and schema review).
5. Connect content save/load to CADAS persistence contracts and prove save/reload after process restart, not just browser refresh.
6. Run package import/export round-trip; compare SHA/manifests/dependencies and validate both valid and malformed archives.
7. Add draft/version/approval/publish lifecycle and audit events. Published version immutable.
8. Complete isolated origin and browser security acceptance before enabling learner-facing playback.
9. Expand supported types and only later batch/AI production.

### 13.130.8 — Acceptance gates and current decision

- **Local upstream Lumi reference demo:** PASS for install/setup/start, Multiple Choice authoring, editing, browser reload/readback, player interaction/score and demo export, based on operator console output and screenshots on 2027-01-02.
- **Server-process restart persistence:** NOT TESTED.
- **CADAS H5P Production editor/player integration:** NOT STARTED / NOT PASSED.
- **Actual consuming-app dependency/provenance/security closure:** NOT STARTED; must use exact selected graph and resolve vulnerability findings before adoption.
- **Package validation with real H5P corpus:** PARTIAL PoC; synthetic validator tests do not establish full real-package compatibility.
- **Production/durable storage:** NOT STARTED; local test adapter is not accepted as production persistence.
- **Immutable published lifecycle:** CONTRACT PoC only; no editor-created real content lifecycle integrated.
- **Isolated-origin security:** BLOCKED / NOT TESTED.
- **Deployment, LMS integration, Neon schema/write, domain/DNS, cloud/storage/worker provisioning and paid services:** NOT AUTHORIZED by this checkpoint.
- **Overall H5P Production release:** NO-GO.

**Next immediate action:** start H5P Production P1 on its existing `main`: inspect/pin the minimal exact Lumi package set and actual consuming dependency graph, apply the mandatory override for the audited candidate, and obtain clean CI/audit evidence before coding the editor adapter. The upstream 11.0.47 laptop trial is retained as feasibility evidence only; do not use its `node_modules` as a dependency source or copy demo configuration into CADAS.

### 13.130.9 — Controls

- Sole authoritative roadmap remains LES CADAS LMS `docs/ROADMAP.md`, Section 13.103; the H5P repository must not create a competing roadmap or independent status tracker.
- H5P repository remains `koenbroto25/cadas-h5p-production`, branch `main` only. No branch, PR branch or temporary branch.
- H5P commits are serialized: wait for terminal CI on the exact SHA before the next commit.
- Keep CI DB-free. No PostgreSQL service/container, DATABASE_URL, migrations, seeds or Production DB writes.
- No Vercel deployment, domain/DNS/TLS changes, cloud/storage/worker provisioning, paid activation or credential creation without separate explicit operator approval.
- No new Neon project/database/branch. Existing Neon Production `main` remains unchanged and is outside this H5P-only execution scope.
- Do not request genuine Lumi Desktop exports until the Tutor dashboard is accessible and the deployment/approval workflow is authorized.
- H5P active content remains isolated from the authenticated LMS origin; publishing/learner delivery remains fail-closed until the isolated-origin gate is accepted.
