# Akun Simulasi LES CADAS

> **Status: spesifikasi akun demo — belum aktif sebagai kredensial login.**
>
> Repository ini bersifat **public**. Semua password di bawah adalah password dummy untuk rancangan fixture, bukan rahasia dan bukan akun yang sudah dibuat. Jangan gunakan ulang password ini pada akun nyata. File ini tidak boleh dijadikan seed untuk Neon Production.

## Tujuan

Menyiapkan satu paket akun untuk meninjau navigasi dan dashboard lima role tanpa registrasi manual satu per satu. Akun simulasi hanya boleh digunakan pada lingkungan review lokal yang terisolasi dan tidak boleh membuat sesi, pengguna, transaksi, atau data sintetis pada Neon Production.

## Daftar identitas simulasi

| Role | Username (email) | Password fixture |
|---|---|---|
| Owner (review UI saja; bukan akun Owner autentikasi) | `owner.demo@les-cadas.local` | `Cadas!Owner27#Sim` |
| Admin | `admin.demo@les-cadas.local` | `Cadas!Admin27#Sim` |
| Tutor | `tutor.demo@les-cadas.local` | `Cadas!Tutor27#Sim` |
| Siswa | `student.demo@les-cadas.local` | `Cadas!Siswa27#Sim` |
| Wali Siswa | `guardian.demo@les-cadas.local` | `Cadas!Wali27#Sim` |

**Penting:** tabel ini mendokumentasikan kredensial fixture yang diusulkan. Login aplikasi saat ini menggunakan autentikasi database nyata. Menambahkan username/password ke dokumen ini tidak otomatis membuat akun atau mengaktifkan login.

## Cakupan review per role

- **Owner:** overview governance, manajemen Admin, Finance Owner, rekonsiliasi/notifikasi. Owner tetap role governance terpisah; identitas demo tidak boleh diprovisikan sebagai Owner nyata.
- **Admin:** dashboard operasional, pengguna, kelas, mata pelajaran, materi, Finance Admin.
- **Tutor:** dashboard tutor, kelas yang ditugaskan, daftar siswa, materi, hasil belajar.
- **Siswa:** dashboard belajar, kelas, materi, latihan, progres, tagihan.
- **Wali Siswa:** dashboard wali, anak terhubung, progres belajar, tagihan.

## Syarat aktivasi yang belum dipenuhi

1. Implementasikan mode review lokal yang eksplisit dan fail-closed (tidak aktif pada `NODE_ENV=production` dan tidak menerima request dari deployment).
2. Sediakan fixture data deterministik untuk lima role dan pemetaan route/dashboard yang benar.
3. Pastikan fixture tidak memakai Neon Production, tidak menulis ke database nyata, dan tidak dapat membuat session cookie aplikasi nyata.
4. Tambahkan tes otomatis untuk kelima role, akses lintas-role (harus ditolak), logout/reset fixture, dan guard bahwa demo mode tidak dapat aktif pada production build/runtime.
5. Sediakan satu perintah bootstrap/reset untuk seluruh paket; jangan mewajibkan registrasi manual.
6. Setelah CI lulus, lakukan review lokal pada kelima dashboard. Ini adalah UI/fixture review, bukan bukti penerimaan autentikasi atau transaksi backend nyata.

## Batasan yang berlaku

- Hanya branch GitHub `main`.
- Jangan menjalankan seed, bootstrap, migration, atau perubahan akun pada Neon Production.
- Jangan membuat akun Owner demo melalui endpoint Owner bootstrap.
- Jangan menyebut akun pada tabel ini aktif sebelum implementasi dan pengujian di atas selesai.
- Pengujian Finance, pembayaran, persetujuan, serta transaksi harus tetap menggunakan kontrak/fixture lokal yang terisolasi; tidak boleh membuat transaksi simulasi pada Production.

## Cara penggunaan saat sudah diaktifkan

Setelah mode review lokal tersedia, jalankan satu perintah bootstrap yang didokumentasikan oleh implementasinya, kemudian gunakan salah satu pasangan username/password di atas pada halaman login lokal. Sampai saat itu, login dengan pasangan ini akan gagal karena fixture belum dihubungkan ke alur autentikasi.
