# LES CADAS LMS — Learning Engine Recommendation

- **Status:** DRAFT — diajukan untuk review pemilik; belum menjadi spesifikasi implementasi yang disetujui.
- **Versi:** 1.0
- **Tanggal:** 2 Januari 2027
- **Repository:** `koenbroto25/les-cadas-lms`, branch `main`
- **Tujuan:** menerjemahkan standar blueprint pembelajaran Les Cadas menjadi kebutuhan produk, arsitektur, data, orkestrasi, dan acceptance criteria pada LMS.
- **Batas:** dokumen rekomendasi sistem. Bukan blueprint materi, bukan izin produksi konten, bukan persetujuan migrasi database, bukan otorisasi deployment, dan bukan klaim bahwa fitur telah tersedia.

---

## 1. Ringkasan keputusan

LMS perlu memiliki **Cadas Learning Engine** sebagai lapisan orkestrasi pembelajaran yang terpisah dari tampilan HTML/H5P dan dari isi materi. Learning Engine bertanggung jawab atas identitas siswa, penugasan, prasyarat, routing, unlock, attempt, evidence, mastery, remediasi, resume, completion, dan laporan.

Prinsip arsitektur:

1. **Blueprint mengatur desain pedagogis; LMS menjalankan aturan operasionalnya.**
2. **Konten tidak menetapkan mastery final.** HTML/H5P menghasilkan respons dan evidence; Learning Engine memvalidasi, menyimpan, dan menerapkan aturan mastery versi tertentu.
3. **Sumber kebenaran progres dan mastery berada di LMS**, bukan di browser, HTML, H5P, atau local storage.
4. **Routing berbasis evidence per Skill ID**, bukan hanya skor total.
5. **Completion, skor aktivitas, mastery skill, dan completion bab adalah status berbeda.**
6. **Setiap keputusan dapat ditelusuri** ke versi blueprint/manifest, aturan mastery, item, attempt, dan evidence.
7. **Engine bersifat reusable lintas mata pelajaran**, sementara urutan sesi, konstruk, rubric, dan aturan mastery berasal dari blueprint domain/bab.
8. **Jangan mengunci fitur generik dengan asumsi khusus Matematika.** S02-A/S02-B dan Three-Step hanya diterapkan pada materi Matematika yang menetapkannya; prinsip presisi-sebelum-kecepatan berlaku lintas domain hanya bila target performa berbatas waktu memang relevan.

## 2. Dokumen acuan dan hierarki

Dokumen ini harus dibaca bersama standar yang telah disetujui pemilik:

| Dokumen | Fungsi |
|---|---|
| [Master Blueprint Universal](https://github.com/koenbroto25/materi-les-cadas/blob/main/master-blueprint.md) | Governance dan kontrak universal produksi pembelajaran digital |
| [Master Blueprint Matematika](https://github.com/koenbroto25/materi-les-cadas/blob/main/master-blueprint-mat.md) | Urutan pedagogis, sesi, evidence, mastery, dan S02-A/S02-B untuk Matematika |
| [AI Audit Reference Universal](https://github.com/koenbroto25/materi-les-cadas/blob/main/ai-audit-reference.md) | Standar audit lintas mata pelajaran |
| [AI Audit Reference Matematika](https://github.com/koenbroto25/materi-les-cadas/blob/main/ai-audit-reference-mat.md) | Gate audit Matematika, termasuk pemisahan presisi dan waktu |

Urutan otoritas konten:
1. Sumber kurikulum/TKA resmi yang diverifikasi.
2. Materi final Les Cadas yang disetujui.
3. Keputusan pemilik materi yang terdokumentasi.
4. Master Blueprint domain dan universal.
5. Blueprint khusus bab berstatus APPROVED.
6. Manifest/paket konten yang diturunkan dari blueprint.
7. Implementasi runtime LMS.

Jika manifest atau paket konten bertentangan dengan blueprint yang menjadi sumbernya, LMS harus menolak publikasi/aktivasi versi tersebut atau menandainya untuk review; jangan diam-diam mengubah aturan pedagogis.

## 3. Batas tanggung jawab

### 3.1 Repository materi / authoring

Repository materi bertanggung jawab atas:
- materi final dan blueprint bab;
- tujuan/Skill ID dan dependency prasyarat;
- peta sesi serta urutan pedagogis;
- item, stimulus, kunci, scoring, rubric, error code, feedback;
- evidence yang harus dihasilkan tiap aktivitas;
- kriteria mastery dan kondisi remediasi dari sisi konten;
- flowchart pedagogis dan acceptance konten.

### 3.2 LMS / Learning Engine

LMS bertanggung jawab atas:
- identitas, role, enrollment, assignment, dan akses;
- validasi manifest dan versi konten;
- orchestration dan routing antar sesi;
- unlock/lock dan prerequisite status;
- attempt lifecycle, persistence, resume, dan retry;
- penerimaan, validasi, dan penyimpanan evidence;
- evaluasi mastery berdasarkan rule version;
- remediation routing dan retest;
- completion dan learning report;
- audit trail, authorization, privacy, dan integritas data.

### 3.3 HTML/H5P/player

Artefak pembelajaran bertanggung jawab atas:
- menyajikan instruksi, video, visual, interaksi, item, dan feedback konten;
- menghasilkan respons serta evidence terstruktur sesuai kontrak;
- melaporkan aktivitas/kejadian yang benar-benar teramati;
- menjaga pengalaman sesi tetap utuh dan dapat digunakan.

Artefak tidak boleh:
- menentukan mastery final atau membuka sesi lain atas kewenangannya sendiri;
- menyimpan status resmi progres hanya di client;
- mengirim skor tanpa identitas versi item/rubric yang dapat diverifikasi;
- menganggap video view, klik, atau activity completion sebagai mastery;
- mengakses data siswa lain atau menulis status siswa secara langsung.

## 4. Model perjalanan belajar yang harus didukung

### 4.1 Orkestrasi universal

Learning Engine harus mendukung pola berikut, dengan sesi dan cabang aktual ditentukan blueprint bab:

```text
ASSIGNMENT / ENROLLMENT
        |
        v
LOAD APPROVED BLUEPRINT + CONTENT MANIFEST
        |
        v
S00 DIAGNOSTIC / READINESS
        |
        +-------------------------------+
        |                               |
        v                               v
PREREQUISITES READY              PREREQUISITE GAP
        |                               |
        |                         SELECT RELEVANT SUPPORT
        |                               |
        |                         SP / PREREQUISITE SESSION
        |                               |
        |                         NEW EVIDENCE + RE-EVALUATION
        |                               |
        +---------------<---------------+
        |
        v
CORE LEARNING SESSION(S)
        |
        v
GUIDED / INDEPENDENT PRACTICE
        |
        v
SKILL EVIDENCE + MASTERY EVALUATION
        |
        +-------------------------------+
        |                               |
        v                               v
MASTERY / FINAL GATE PASS         GAP / INSUFFICIENT EVIDENCE
        |                               |
        v                         TARGETED REMEDIATION
CHAPTER COMPLETION                       |
                                        v
                                  RETEST / RE-EVALUATION
                                        |
                                        +----> relevant learning node
```

Ketentuan:
- S00 adalah diagnosis kesiapan/prasyarat, bukan tes materi inti yang belum diajarkan.
- Bila semua prasyarat kritis terpenuhi, siswa melewati sesi prasyarat tetapi tetap wajib menyelesaikan sesi inti.
- Remediasi hanya menargetkan gap yang terkonfirmasi; prasyarat yang telah dikuasai tidak perlu diulang.
- Evidence tidak cukup, invalid, atau saling bertentangan menghasilkan NEEDS_REVIEW/probe sesuai kebijakan blueprint, bukan auto-pass atau auto-fail.
- Retest menggunakan item paralel yang sesuai, bukan pengulangan identik tanpa batas.
- Sesi wajib dan kondisional, urutan, serta aturan keluar harus dibaca dari blueprint/manifest versi yang disetujui.

### 4.2 Status readiness

Untuk blueprint Matematika, engine harus mendukung makna status berikut tanpa mengubahnya menjadi satu skor total:

| Status | Makna operasional |
|---|---|
| READY | Semua prasyarat kritis yang relevan memenuhi kriteria |
| HAMPIR SIAP | Satu gap prasyarat kritis terkonfirmasi dan terlokalisasi |
| PERLU PEMATANGAN | Dua atau lebih gap prasyarat kritis terkonfirmasi |
| NEEDS_REVIEW | Evidence tidak cukup/invalid/kontradiktif atau gap belum dapat dipetakan |

Nilai ambang, item, dan aturan klasifikasi berasal dari blueprint bab. Engine tidak boleh mengarang ambang global.

## 5. Kontrak konten dan manifest

Setiap paket/bab perlu menyediakan manifest mesin-baca yang tervalidasi. Format final (JSON atau format lain) ditentukan pada desain teknis berikutnya; rekomendasi minimum field:

### 5.1 Identitas dan provenance
- `content_id`, `chapter_id`, `subject_id`, `grade_level`;
- `content_version` dan status lifecycle;
- `blueprint_id`, `blueprint_version`, approval status/reference;
- sumber materi dan versi;
- checksum/hash artefak dan dependency;
- tanggal publikasi dan pihak yang mengesahkan.

### 5.2 Skill dan prerequisite
- `skill_id`, deskripsi/learning outcome;
- prerequisite IDs dan critical/supporting classification;
- readiness item IDs dan rubric version;
- mastery rule ID/version;
- remediation target dan parallel retest item IDs.

### 5.3 Session dan activity
- `session_id`, tipe, tujuan, wajib/kondisional;
- entry condition, prerequisite/unlock rule;
- urutan aktivitas dan artefak yang dibutuhkan;
- output/evidence schema;
- exit condition dan next route;
- estimated duration (bukan otomatis menjadi hard timeout);
- content package/version reference.

### 5.4 Item dan evidence
- item/activity ID dan versi;
- Skill ID yang diukur;
- format respons dan scoring method;
- key/rubric version, normalization rule, error code;
- evidence dimensions yang benar-benar terobservasi;
- apakah respons dapat dinilai otomatis secara deterministik;
- novelty/parallel-item relationship;
- status kalibrasi bila ada target waktu.

### 5.5 Validasi manifest

Sebelum konten dapat diaktifkan, LMS wajib memeriksa:
- referensi ID tidak duplikat dan semua dependency valid;
- semua sesi yang dirujuk memiliki artefak yang tersedia;
- semua gate memiliki rule, item, key/rubric, dan evidence schema;
- seluruh transisi memiliki target yang sah;
- versi konten dan blueprint konsisten;
- tidak ada gate mandiri yang hanya bergantung pada respons uraian bebas yang tidak dapat dinilai otomatis;
- tidak ada sesi S02-B Matematika yang dapat diakses sebelum syarat S02-A;
- tidak ada referensi ke item/asset yang hilang atau versi yang sudah ditarik.

Manifest invalid tidak boleh dipublikasikan sebagai paket aktif.

## 6. Evidence, attempt, dan mastery engine

### 6.1 Pemisahan konsep data

Jangan gabungkan hal-hal berikut menjadi satu kolom `completed` atau satu skor:

| Konsep | Arti |
|---|---|
| Activity completion | Aktivitas telah diselesaikan sesuai definisi aktivitas |
| Attempt | Satu proses pengerjaan dengan identitas dan lifecycle sendiri |
| Response | Respons yang dikirim siswa |
| Evidence | Hasil observasi yang relevan dengan konstruk/Skill ID |
| Skill mastery | Keputusan penguasaan skill berdasarkan rule dan evidence |
| Session completion | Kondisi selesai sesi terpenuhi |
| Chapter completion | Semua kewajiban bab terpenuhi |
| Review status | Keputusan masih memerlukan pemeriksaan/penanganan |

### 6.2 Evidence contract

Setiap evidence setidaknya memuat:
- learner, enrollment, chapter, session, activity, item, dan Skill ID;
- attempt ID dan sequence;
- content/item/rubric/mastery-rule version;
- response atau referensi respons yang aman;
- observed dimension (mis. answer correctness, selected process step, model choice);
- score/result dan error code bila berlaku;
- evidence sufficiency/validity;
- server-received timestamp;
- source/provenance (native HTML, H5P, diagnostic, teacher review);
- correlation/idempotency key;
- event schema version.

Server harus memvalidasi ownership, enrollment, akses sesi, versi item, bentuk payload, ukuran, tipe data, dan replay/idempotency. Client-supplied `mastery=true`, `passed=true`, atau role/learner identity tidak boleh dipercaya.

### 6.3 Deterministic auto-grading

Untuk pembelajaran mandiri:
- evidence wajib yang membuka gate/mastery harus dapat dinilai otomatis secara deterministik;
- dukung PG, PGK MCMA, PGK kategori, dan bentuk respons terstruktur lain yang definisi scoring-nya eksplisit;
- proses yang menjadi konstruk wajib harus diukur melalui respons teramati yang valid, misalnya memilih urutan langkah, mengidentifikasi langkah salah, memilih model, atau mengisi nilai antara dengan normalisasi per item;
- jangan menyimpulkan keseluruhan proses berpikir hanya dari jawaban akhir;
- uraian bebas boleh menjadi aktivitas yang dinilai guru saat pengajaran langsung, tetapi bukan satu-satunya bukti wajib untuk gate mandiri.

### 6.4 Mastery evaluation

Mastery evaluator harus:
1. memuat rule version yang berlaku untuk content version tersebut;
2. memilih evidence valid untuk Skill ID dan attempt context;
3. memeriksa kecukupan serta independensi evidence sesuai blueprint;
4. menerapkan scoring/normalization secara deterministik;
5. menghasilkan keputusan dan alasan yang dapat diaudit;
6. menyimpan rule version dan evidence references yang dipakai;
7. mempertahankan riwayat keputusan sebelumnya ketika rule/content berubah.

Jangan menganggap satu skor aktivitas atau satu percobaan otomatis cukup. Untuk skill kritis Matematika, blueprint menetapkan lantai bukti sekurang-kurangnya dua observasi independen kecuali ada justifikasi konstruk-spesifik yang disetujui.

## 7. Math Learning Path — kontrak khusus Matematika

Bagian ini hanya aktif untuk bab Matematika yang menerapkan Master Blueprint Matematika. Jangan memaksakan Three-Step, S02, atau nama fase ini ke mata pelajaran lain.

Urutan pedagogis yang harus dapat diorkestrasi:

**Pahami → Matangkan Prasyarat → Lulus Gerbang PASS → Terapkan Tiga Langkah Dasar → Kuasai Strategi Cepat → Transfer ke Soal Baru.**

Perbedaan dua gerbang:
- **Gerbang PASS:** readiness prasyarat kritis sebelum siswa menerapkan Three-Step.
- **Validasi penguasaan dasar setelah Three-Step:** membuktikan presisi teknik/proses dan presisi jawaban sebelum strategi cepat. Jangan menyebut validasi kedua ini sebagai Gerbang PASS.

### 7.1 S02-A — presisi teknik dan jawaban

Engine harus mendukung fase berikut sebagai unit routing/evidence yang dapat ditetapkan per Skill ID:
- A1 Diagnosis teknik dan pola kesalahan.
- A2 Latihan terbimbing Three-Step.
- A3 Latihan mandiri tanpa bantuan penuh.
- A4 Variasi dan transfer pada item/konteks/representasi baru.
- A5 Validasi presisi menggunakan item baru.

S02-A lulus hanya jika presisi teknik/proses **dan** presisi jawaban memenuhi kriteria secara bersamaan. Waktu bukan kriteria kelulusan S02-A. Jika gagal, arahkan ke fase remediasi yang relevan dan validasi ulang dengan item paralel.

### 7.2 S02-B — kecepatan dan manajemen waktu

S02-B hanya terbuka setelah S02-A lulus:
- B1 kelancaran tanpa tekanan timer ketat;
- B2 benchmark waktu yang status kalibrasinya jelas;
- B3 latihan campuran/simulasi paket untuk alokasi waktu, keputusan lanjut/tandai/lewati bila format memungkinkan, dan pemeriksaan ulang.

Simpan dan tampilkan metrik presisi teknik/proses, presisi jawaban, dan waktu secara terpisah. Presisi adalah guardrail; hasil lebih cepat dengan kesalahan bertambah bukan kemajuan.

### 7.3 Pengembalian dari S02-B

Jika presisi teknik/proses atau jawaban turun di bawah kriteria S02-A:
1. hentikan progresi timed;
2. identifikasi Skill ID/error code yang relevan;
3. route ke fase remediasi S02-A yang tepat;
4. kumpulkan evidence baru dan jalankan validasi ulang;
5. buka kembali S02-B hanya setelah syarat presisi terpenuhi.

Rata-rata aritmetis 150 detik per butir dari paket TKA 2026 bukan hard limit atau target wajib per item. Target waktu item hanya boleh digunakan sesuai status kalibrasi yang dinyatakan blueprint.

## 8. Resume, attempts, dan reliability

Learning Engine harus menyediakan:
- resume ke sesi/aktivitas yang benar setelah logout, refresh, atau perangkat terputus;
- pemulihan state dari server, bukan hanya client storage;
- pemisahan draft response, submitted response, graded evidence, dan final decision;
- retry yang aman dan idempotent;
- pencegahan double-submit dan duplikasi event;
- penanganan event datang terlambat atau tidak berurutan;
- batas attempt/retry sesuai blueprint dan kebijakan produk;
- state teknis interrupted/failed terpisah dari status pedagogis;
- riwayat attempt dan keputusan yang tidak tertimpa oleh attempt terbaru.

Kegagalan jaringan tidak boleh dicatat sebagai jawaban salah atau kegagalan mastery. Siswa harus dapat melanjutkan tanpa kehilangan evidence yang telah di-acknowledge server.

## 9. H5P dan xAPI integration

H5P merupakan salah satu runtime aktivitas, bukan Learning Engine dan bukan sumber kebenaran mastery.

Rekomendasi:
1. Pertahankan native HTML dan H5P sebagai content adapters di belakang satu evidence contract.
2. Petakan event xAPI yang benar-benar didukung tiap content type; jangan mengasumsikan semua content type menghasilkan event identik.
3. Validasi actor, registration, activity ID, content version, context, verb, result, dan ownership di server.
4. Konversi xAPI statements menjadi evidence internal yang tervalidasi; jangan langsung menganggap statement sebagai mastery.
5. Simpan referensi statement/raw event yang diperlukan untuk audit dengan minimisasi data.
6. Tangani duplicate, replay, out-of-order, malformed, dan unsupported statements.
7. Tutor preview dan Student delivery harus dipisahkan dari sisi authorization dan content access.
8. Learner delivery/publication tetap fail-closed sampai acceptance keamanan isolated content-origin lulus.
9. Jangan menyatakan genuine Lumi interoperability lulus hanya dari synthetic package atau demo upstream.

## 10. Arsitektur logis yang direkomendasikan

Gunakan domain boundaries berikut, mengikuti stack yang sudah dipilih (React/TypeScript, Express/TypeScript, PostgreSQL/Neon):

| Modul logis | Tanggung jawab |
|---|---|
| Content Registry | Manifest, content versions, provenance, approval/publication state |
| Enrollment & Assignment | Hak siswa mengikuti bab/paket dan scope kelas |
| Learning Orchestrator | Current node, routing, unlock, dependency evaluation |
| Diagnostic & Readiness | Prasyarat, readiness classification, retest routing |
| Attempt Service | Attempt lifecycle, response intake, retry/idempotency |
| Evidence Service | Validation, normalization, provenance, persistence |
| Mastery Evaluator | Rule versioning, evidence sufficiency, skill decisions |
| Remediation Router | Error/Skill ID → remedial node → retest |
| Progress & Resume | Server-side progress snapshot dan recovery |
| Activity Adapters | Native HTML, H5P, xAPI ingestion |
| Learning Reporting | Student/Tutor/Admin scoped progress and evidence views |
| Audit & Governance | Decision trace, content changes, privileged overrides |

Target layering:
- API/router: authentication, authorization, request parsing, response mapping;
- application services: use cases dan orchestration;
- domain modules: rules, state transitions, scoring contracts;
- repositories: parameterized SQL dan transaction boundaries;
- adapters: H5P/xAPI/content storage dan external interfaces.

Hindari menaruh seluruh routing/mastery logic di React components atau route handlers. Hindari membuat satu mega-service yang memegang semua state.

## 11. Logical data model

Ini adalah kebutuhan konseptual, bukan instruksi membuat migration atau tabel sekarang.

Entitas minimum yang perlu dipetakan ke schema yang sudah ada:
- ContentPackage / ContentVersion
- BlueprintReference / ApprovalReference
- SessionDefinition / ActivityDefinition
- SkillDefinition / SkillDependency
- ItemDefinition / RubricVersion / MasteryRuleVersion
- Enrollment / LearningAssignment
- LearningRun / SessionRun
- Attempt / Response
- Evidence
- SkillMasteryDecision
- RemediationTransition
- ProgressSnapshot
- XapiStatementReference
- AuditEvent

Setiap keputusan mastery harus dapat ditelusuri ke:
- learner dan enrollment;
- skill dan evidence references;
- content/item/rubric/rule versions;
- decision result, reason, dan timestamp;
- evaluator/version.

Sebelum perubahan schema:
1. audit schema dan migration chain yang sudah ada;
2. petakan reuse/extension terhadap tabel yang ada;
3. hindari duplikasi konsep atau penyimpanan paralel;
4. buat migration hanya bila gap terbukti;
5. minta persetujuan eksplisit pemilik sebelum Production migration atau write.

## 12. Role and access boundaries

| Role | Learning Engine capability |
|---|---|
| Owner | Governance/aggregate oversight dan audit sesuai scope; bukan akses default ke jawaban pribadi siswa secara luas |
| Admin LES | Mengelola katalog, kelas, enrollment, assignment, dan publikasi sesuai otorisasi |
| Tutor | Mengakses kelas yang ditugaskan, meninjau evidence/progress siswa dalam scope kelas, memberi penilaian manusia hanya pada aktivitas yang memang memerlukannya |
| Student | Mengakses assignment sendiri, menjalankan sesi, mengirim attempt, melihat progress/mastery sendiri |
| Guardian | Melihat ringkasan anak yang tertaut dan diizinkan; tidak mengubah evidence/mastery |

Semua read/write harus menegakkan server-side role dan relationship scope, termasuk RLS. Jangan mengandalkan menu yang disembunyikan di frontend. Privileged override (bila kelak diperlukan) harus memiliki alasan, authorization, audit event, dan tidak menghapus evidence asli.

## 13. Tutor workflow dan content lifecycle

Learning Engine membutuhkan alur konten yang terkontrol:

```text
DRAFT / UPLOAD
      |
      v
VALIDATE MANIFEST + ASSETS + VERSION
      |
      v
TUTOR PREVIEW (SCOPED)
      |
      v
REVIEW / APPROVAL AS REQUIRED
      |
      v
PUBLISH VERSION
      |
      v
ASSIGN / UNLOCK FOR STUDENTS
      |
      v
MONITOR EVIDENCE + RESULTS
```

Persyaratan:
- immutable published version; perubahan menghasilkan versi baru;
- draft dan preview tidak mengubah versi yang sedang dipakai siswa;
- rollback/depublication tidak menghapus attempt/evidence historis;
- siswa yang sedang belajar tetap terikat pada versi yang jelas, kecuali ada aturan migrasi versi eksplisit;
- Tutor hanya dapat mengelola materi sesuai assignment/permission;
- Admin publication permission dan Tutor authoring permission harus dibedakan menurut kebijakan produk;
- paket invalid, belum disetujui, atau tidak aman tidak dapat dipublikasikan.

Workflow ini harus diintegrasikan ke dashboard Tutor yang dapat diakses sebelum meminta operator menyediakan export Lumi asli untuk genuine interoperability testing.

## 14. Reporting dan observability

### Student
- sesi/aktivitas selesai;
- skill dikuasai/belum dikuasai/perlu review;
- gap dan rekomendasi langkah berikutnya;
- progress dan resume;
- waktu bila relevan, tanpa menyamakan waktu dengan mastery.

### Tutor
- progress per siswa dan Skill ID;
- error pattern dan evidence yang mendasari;
- siapa yang perlu remediasi/retest;
- hasil presisi dan waktu terpisah bila blueprint menargetkan timed performance;
- status evidence insufficient/needs review.

### Admin
- assignment, enrollment, completion, dan ringkasan kelas;
- status konten published/draft/blocked;
- agregat operasional yang sesuai kewenangan.

### Owner
- aggregate governance dan operational health;
- audit perubahan konten/rule dan privileged actions;
- tidak memperluas akses data pribadi siswa tanpa kebutuhan dan otorisasi yang sah.

Analytics harus membedakan:
- time-on-task dari active time (jika definisinya tersedia);
- activity completion dari mastery;
- raw score dari normalized score;
- presisi dari waktu;
- data observed dari inferred metrics.

## 15. Security, privacy, and integrity requirements

- Server authoritative untuk identity, enrollment, session access, scoring, mastery, and publication.
- Semua endpoint memeriksa role dan relationship scope.
- RLS dan transaction-local user context tetap wajib pada query scoped.
- Validasi payload ketat, body-size limit, rate limit, CSRF/same-origin protections sesuai endpoint.
- Idempotency dan duplicate-event protection untuk submission/xAPI.
- Jangan menyimpan credential/token rahasia di client atau repository.
- Minimalkan data pribadi dan simpan hanya data learning evidence yang diperlukan.
- Audit perubahan content/rule, publication, mastery override, dan akses sensitif.
- H5P active content dipisahkan dari LMS origin sampai threat model dan acceptance keamanan lulus.
- Kegagalan adapter, storage, atau network tidak boleh mengubah evidence menjadi hasil pedagogis negatif.

## 16. Acceptance criteria

Fitur Learning Engine hanya dapat dinyatakan diterima bila bukti tersedia pada level yang tepat. CI/source pass tidak sama dengan live runtime atau human UAT.

### A. Content contract
- [ ] Manifest valid dan versi/provenance lengkap.
- [ ] Blueprint reference berstatus APPROVED dan cocok dengan paket.
- [ ] Semua Session/Skill/Item/Rule references valid.
- [ ] Invalid manifest ditolak dengan error yang dapat ditindaklanjuti.
- [ ] Published content version immutable.

### B. Routing and readiness
- [ ] S00 menguji readiness/prasyarat, bukan materi inti yang belum diajarkan.
- [ ] Semua prasyarat siap → sesi prasyarat dilewati, sesi inti tetap wajib.
- [ ] Gap spesifik → hanya remediasi relevan yang ditampilkan.
- [ ] Evidence insufficient/invalid/contradictory → NEEDS_REVIEW, bukan auto-pass/fail.
- [ ] Retest memakai item paralel dan kembali ke node yang tepat.
- [ ] Refresh/back/forward/resume tidak merusak state atau melewati gate.

### C. Evidence and mastery
- [ ] Activity completion, attempt, evidence, skill mastery, session completion, dan chapter completion terpisah.
- [ ] Server menghitung mastery menggunakan rule version yang eksplisit.
- [ ] Client tidak dapat memalsukan learner, role, score, atau mastery decision.
- [ ] Evidence dapat ditelusuri ke Skill ID, item, rubric, content version, dan attempt.
- [ ] Gate mandiri hanya menggunakan bukti yang dapat dinilai deterministik.
- [ ] Bukti skill kritis memenuhi lantai bukti blueprint atau justifikasi pengecualian.

### D. Math-specific
- [ ] Gerbang PASS prasyarat dibedakan dari validasi penguasaan Three-Step.
- [ ] S02-A fase A1–A5 didukung dan mengukur presisi teknik/proses serta jawaban.
- [ ] S02-B terkunci sampai S02-A lulus.
- [ ] Metrik presisi dan waktu disimpan/ditampilkan terpisah.
- [ ] Penurunan presisi menghentikan timed progression dan mengembalikan siswa ke fase S02-A relevan.
- [ ] Validasi presisi ulang diwajibkan sebelum S02-B dibuka kembali.
- [ ] Tidak ada hard limit per item yang disimpulkan dari rata-rata waktu paket TKA.

### E. H5P and reliability
- [ ] Native HTML dan H5P menghasilkan evidence melalui kontrak tervalidasi yang sama.
- [ ] xAPI statement divalidasi dan tidak otomatis dianggap mastery.
- [ ] Duplicate/replay/out-of-order/malformed event ditangani.
- [ ] Tutor preview terpisah dari learner delivery.
- [ ] H5P learner delivery tetap fail-closed sampai isolated-origin acceptance lulus.
- [ ] Network interruption dan retry tidak menggandakan attempt/evidence.

### F. Security and role acceptance
- [ ] Positive dan negative authorization diuji untuk Owner, Admin, Tutor, Student, Guardian.
- [ ] Tutor tidak dapat membaca kelas di luar assignment.
- [ ] Student hanya dapat membaca/mengirim evidence miliknya.
- [ ] Guardian hanya melihat anak yang tertaut dan diizinkan.
- [ ] Owner/Admin governance tidak melampaui data scope yang disetujui.
- [ ] RLS dan API authorization konsisten pada populated relationship cases.

### G. Reporting and UAT
- [ ] Student, Tutor, Admin, dan Owner memperoleh tampilan sesuai role.
- [ ] Evidence insufficient, remediation, retest, dan mastery decision dapat ditelusuri.
- [ ] Resume dan learning history diuji pada runtime.
- [ ] Human UAT dilakukan untuk workflow nyata tiap role.
- [ ] Semua klaim diberi label DONE — SOURCE, PASS — AUTOMATED, PASS — LIVE, atau PASS — HUMAN UAT.

## 17. Rekomendasi urutan implementasi

Gunakan urutan bertahap berikut agar fitur inti tidak dibangun di atas kontrak yang belum stabil. Audit dan test independen dapat paralel; perubahan shared state/API diintegrasikan berurutan.

| Tahap | Fokus | Hasil yang harus dibuktikan |
|---|---|---|
| LE-0 | Discovery dan contract mapping | Audit schema/API/source; mapping existing tables/routes; gap list; no production mutation |
| LE-1 | Content manifest and registry | Versioned manifest, validation, provenance, approval/publication state |
| LE-2 | Core learning state | Enrollment/assignment context, session run, attempt, response, progress/resume |
| LE-3 | Evidence and mastery | Evidence schema, deterministic evaluator, rule version, audit trace |
| LE-4 | Orchestration and remediation | Readiness, dependency routing, unlock, targeted remediation, parallel retest |
| LE-5 | Native HTML adapter | One end-to-end chapter path with real persistence and deterministic grading |
| LE-6 | Math S02 adapter/rules | S02-A/S02-B unlock, separate metrics, precision regression return path |
| LE-7 | H5P/xAPI adapter | Validated xAPI-to-evidence mapping; isolated-origin security gate remains enforced |
| LE-8 | Role reporting and UAT | Student/Tutor/Admin/Guardian workflows; Owner governance; real-role acceptance |
| LE-9 | Release acceptance | Exact-SHA CI, live runtime, security, recovery, accessibility, and human UAT evidence |

Prioritas produk:
1. Buktikan satu vertical slice nyata: approved content → assigned student → S00 → routed learning → response → evidence → mastery → progress report.
2. Setelah vertical slice stabil, perluas ke remediasi/retest dan multi-session.
3. Baru integrasikan H5P learner delivery setelah security gate.
4. Jangan membangun analytics kompleks sebelum evidence/mastery contract stabil.

## 18. Hal yang tidak boleh disimpulkan

Dokumen ini **tidak** menyatakan bahwa:
- seluruh kebutuhan di atas telah diimplementasikan;
- seluruh dashboard/role telah lulus UAT;
- H5P authoring, Lumi interoperability, publication, atau learner playback telah siap produksi;
- schema database saat ini sudah mendukung seluruh entitas tanpa perubahan;
- migration, account provisioning, production data write, secret/environment change, atau deployment telah diizinkan;
- approval blueprint otomatis menjadi production authorization;
- skor H5P, video completion, atau waktu pengerjaan otomatis membuktikan mastery.

## 19. Change control

Perubahan pada urutan pedagogis, Skill ID, prerequisite, mastery criteria, scoring, evidence meaning, S02-A/S02-B, atau routing yang mengubah pengalaman belajar harus berasal dari blueprint/revisi yang disetujui. LMS tidak boleh membuat aturan pedagogis tandingan.

Perubahan teknis pada schema/API/state machine harus:
1. memiliki gap dan acceptance criteria yang jelas;
2. memeriksa kompatibilitas versi konten yang sudah aktif;
3. menjaga histori evidence/decision;
4. menjalani code review dan exact-SHA CI;
5. mematuhi kebijakan branch tunggal `main`;
6. memperoleh persetujuan eksplisit sebelum perubahan Production DB, deployment, secret, atau resource berbayar.

---

**Status akhir dokumen: DRAFT — menunggu review pemilik.** Tidak ada implementasi, migrasi, deployment, atau perubahan data Production yang dilakukan sebagai bagian dari pembuatan rekomendasi ini.
