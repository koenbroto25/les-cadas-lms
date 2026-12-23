# LES CADAS LMS — Master Roadmap & Delivery Control

**Dokumen acuan utama proyek dari Fase 0 hingga MVP final.** Semua implementasi, pengujian, audit, perubahan scope, dan laporan progres wajib merujuk dokumen ini.

- Versi: 1.1
- Baseline: 23 Desember 2026
- Status sesi terakhir: F0 baseline selesai secara CI; F1/F2/F3 sedang berjalan paralel; MVP belum siap produksi.
- Prinsip utama: Basic-first, biaya rendah, paralel, cepat running.

## 0. Aturan pengelolaan

### 0.0 ATURAN MUTLAK BRANCH DAN PRODUCTION — WAJIB DIBACA SETIAP SESI
- **GitHub hanya menggunakan branch `main`. DILARANG membuat branch baru dalam kondisi/alasan apa pun.** Tidak ada feature, development, staging, preview, hotfix, backup, atau branch sementara; tidak menggunakan PR sebagai alur kerja.
- Semua commit langsung ke `main`. Sebelum menulis, verifikasi HEAD `main`; sesudah menulis, verifikasi commit dan CI pada SHA yang sama.
- **NeonDB hanya menggunakan project/database production dengan default branch `main`. DILARANG membuat branch NeonDB baru dalam kondisi/alasan apa pun**, termasuk development, preview, migration, testing, query tuning, atau temporary branch.
- Jangan memakai fitur/tool Neon yang otomatis membuat temporary branch (termasuk prepare migration/query tuning). Validasi SQL dilakukan dengan review statis, transaksi aman, backup/recovery yang tersedia, dan pengujian read-only; perubahan production hanya melalui persetujuan eksplisit dan prosedur terkontrol.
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
- Payment gateway/subscription automation.
- Parent portal dan laporan lanjutan.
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
- [ ] F1.1.1 Warna, typography, spacing, radius, elevation.
- [ ] F1.1.2 Komponen button, input, select, modal, table, card, badge.
- [ ] F1.1.3 Loading, empty, error, success states.
- [ ] F1.1.4 Accessibility dasar: keyboard, focus, label, contrast.

### F1.2 App shell
- [ ] F1.2.1 Layout responsive dan navigasi.
- [ ] F1.2.2 Role-aware menu admin/guru/siswa.
- [ ] F1.2.3 Header, profil, logout state.
- [ ] F1.2.4 Routing dan not-found page.

### F1.3 Dashboard
- [ ] F1.3.1 Dashboard siswa.
- [ ] F1.3.2 Dashboard guru.
- [ ] F1.3.3 Dashboard admin.
- [ ] F1.3.4 Tampilan kelas, materi, tugas, dan ringkasan.
- [ ] F1.3.5 Mock data ditandai dan mudah diganti API.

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
- [x] F2.2.5 Uji koneksi read-only ke Neon production `main`. Evidence: PostgreSQL 17.12, database `les_cadas_lms`, role `les_cadas_app`; catalog tables kosong.
- [ ] F2.2.6 Dokumentasikan backup/export/restore.

### F2.3 Migration and seed
- [x] F2.3.1 Migration 001 initial LMS schema berhasil diterapkan pada Neon production main; registry migration terverifikasi.
- [ ] F2.3.2 Migration 002 roles/permissions.
- [ ] F2.3.3 Migration 003 classes/enrollments.
- [ ] F2.3.4 Migration 004 subjects/courses/materials.
- [ ] F2.3.5 Migration 005 H5P activities/attempts/progress.
- [ ] F2.3.6 Seed data development tanpa data pribadi nyata.
- [ ] F2.3.7 Rollback/recovery strategy terdokumentasi.
- [ ] F2.3.8 Uji migration pada database kosong dan database berisi seed.

**Exit gate F2:** schema terdokumentasi, migration dapat diulang, backend dapat membaca/menulis data development.

## F3 — Backend core, authentication, authorization
**Tujuan:** API aman dan login/role berfungsi.

### F3.1 Backend foundation
- [~] F3.1.1 Express foundation tersedia; config validation belum lengkap.
- [ ] F3.1.2 Centralized error handling.
- [ ] F3.1.3 Request validation dan response format.
- [x] F3.1.4 Health/readiness endpoints tersedia; readiness menguji DB bila DATABASE_URL dikonfigurasi.
- [ ] F3.1.5 Logging tanpa membocorkan secret/data sensitif.
- [ ] F3.1.6 CORS, Helmet, rate limit, payload limits.

### F3.2 Authentication
- [ ] F3.2.1 Pilih dan dokumentasikan mekanisme auth.
- [ ] F3.2.2 Login/logout.
- [ ] F3.2.3 Password hashing dan reset policy.
- [ ] F3.2.4 Session/token lifecycle.
- [ ] F3.2.5 Secure cookie/CSRF strategy jika menggunakan cookie.
- [ ] F3.2.6 Rate limit percobaan login.

### F3.3 Authorization
- [ ] F3.3.1 Admin permissions.
- [ ] F3.3.2 Teacher permissions.
- [ ] F3.3.3 Student permissions.
- [ ] F3.3.4 Class ownership/enrollment checks di server.
- [ ] F3.3.5 Negative tests lintas role/kelas.
- [ ] F3.3.6 Audit trail perubahan penting.

### F3.4 API contract
- [ ] F3.4.1 Auth API.
- [ ] F3.4.2 User API.
- [ ] F3.4.3 Class/enrollment API.
- [ ] F3.4.4 Subject/course/material API.
- [ ] F3.4.5 Learning activity/result API.
- [ ] F3.4.6 OpenAPI atau dokumentasi endpoint.

**Exit gate F3:** auth dan authorization diuji; tidak ada akses di luar hak pengguna.

## F4 — LMS workflows: admin, guru, siswa
**Tujuan:** alur manajemen pembelajaran dasar berjalan dengan data NeonDB.

### F4.1 Admin
- [ ] F4.1.1 Buat/edit/nonaktifkan akun guru.
- [ ] F4.1.2 Buat/edit/nonaktifkan akun siswa.
- [ ] F4.1.3 Buat dan kelola kelas.
- [ ] F4.1.4 Tetapkan guru ke kelas.
- [ ] F4.1.5 Daftarkan siswa ke kelas.
- [ ] F4.1.6 Kelola mata pelajaran.

### F4.2 Guru
- [ ] F4.2.1 Lihat kelas yang ditugaskan.
- [ ] F4.2.2 Lihat daftar siswa kelas.
- [ ] F4.2.3 Buat/edit materi.
- [ ] F4.2.4 Atur publikasi/visibilitas materi.
- [ ] F4.2.5 Lihat ringkasan aktivitas siswa.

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
- [ ] F5.1.2 Buat paket uji .h5p.
- [ ] F5.1.3 Tetapkan penamaan, metadata, versi konten.
- [ ] F5.1.4 Tetapkan review sebelum publikasi.
- [ ] F5.1.5 Catat library/content type yang dipakai.

### F5.2 H5P runtime spike
- [ ] F5.2.1 Evaluasi H5P Player/standalone yang layak.
- [ ] F5.2.2 Verifikasi kompatibilitas paket Lumi.
- [ ] F5.2.3 Uji minimal satu quiz.
- [ ] F5.2.4 Uji minimal satu content type kedua.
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
- [ ] F5.4.1 Render H5P Player pada halaman materi.
- [ ] F5.4.2 Tangkap event hasil/attempt yang didukung.
- [ ] F5.4.3 Validasi payload di backend.
- [ ] F5.4.4 Simpan attempt, score, completion, timestamp.
- [ ] F5.4.5 Tangani retry dan duplicate event.
- [ ] F5.4.6 Tampilkan progres siswa.
- [ ] F5.4.7 Tampilkan ringkasan hasil pada guru.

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
| EV-001 | F0 | CI run | [#5](https://github.com/koenbroto25/les-cadas-lms/actions/runs/51345022810) — SHA `bfb9b45572046d2c937a89369fa6367e9483ea3b` | PASS |
| EV-101 | F1 | UI screenshots desktop/mobile | TBD | TODO |
| EV-201 | F2 | [ERD](ERD.md), migration 001 applied; 12 tables verified | `database/migrations/001_initial_lms_schema.sql`; Neon project `orange-sea-38609437` / `main` | DONE |
| EV-301 | F3 | Auth/API test report | TBD | TODO |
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
| Frontend | IN PROGRESS | React/Vite scaffold dan dashboard placeholder; role screens dan UX validation belum selesai |
| Backend | IN PROGRESS | Express, health/readiness, pg pool, dan test awal; auth/API bisnis belum selesai |
| NeonDB | SCHEMA BASELINE APPLIED | Project `orange-sea-38609437`; satu branch `main`; 12 tabel; belum ada data pengguna; RLS belum aktif |
| Lumi/H5P | NOT STARTED | Mulai dari compatibility spike kecil |
| CI | PASS | CI #5 pada SHA bfb9b45572046d2c937a89369fa6367e9483ea3b: install, typecheck, tests, build PASS |
| Production hosting | DEFERRED | Pilih setelah MVP siap |
| Domain | DEFERRED | Hubungkan saat production release |

Status ini adalah baseline rencana, bukan klaim implementasi. Perbarui setelah memeriksa repository dan hasil CI aktual.

---

## 9. Session update log

Tambahkan entri terbaru di bagian atas setiap sesi.

| Tanggal | Fase/task | Perubahan | Commit SHA | CI/evidence | Status |
|---|---|---|---|---|---|
| 2026-12-23 | F0–F3 baseline | Main-only policy ditegaskan; React/Vite + Express/TS scaffold; GitHub Actions CI; ERD dan migration 001; Neon project khusus hanya branch main; runtime DB role dibuat | `b659b1438ef48b53724c90ce68111f156a4135ac` | CI #4 PASS; 12 tables; zero user data; RLS belum aktif | IN PROGRESS |
| 2026-12-23 | F0.1.1 / Baseline | Repository diverifikasi; Master Roadmap F0–F9 dan README acuan dibuat | 4afa75c (roadmap awal); fcd19ec (README) | File diverifikasi melalui GitHub fetch | DONE |

## 10. Change log

| Versi | Tanggal | Perubahan |
|---|---|---|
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
