# RuangPasar API

API Repository Project Akhir PAM 2026, NIM 0234.

Backend REST API Express.js dengan basis data PostgreSQL untuk aplikasi Android RuangPasar. RuangPasar adalah aplikasi mobile Android bertema Keuangan yang berfokus pada literasi pasar modal dan aset digital bagi mahasiswa dan investor pemula di Indonesia.

- Mobile Repository (aplikasi Android): https://github.com/Ikhlas234/0234_RuangPasar
- Dokumen SRS: https://github.com/Ikhlas234/0234_RuangPasar/blob/main/docs/RuangPasar_SRS_0234.pdf (versi 0.2)

## Cara Menjalankan

Kebutuhan: Node.js 20 dan database PostgreSQL 16 cloud (misalnya Neon).

1. Jalankan `schema.sql`, lalu `seed.sql`, di SQL editor database (cukup sekali). Isinya akun demo, 21 berita, dan 10 jurnal bergambar dari [Unsplash](https://unsplash.com/license).
2. Pasang library:
   ```
   npm install
   ```
3. Salin `.env.example` menjadi `.env`, lalu isi nilainya: `DATABASE_URL` (connection string database), `JWT_SECRET` (teks acak minimal 32 karakter), `GOOGLE_CLIENT_ID` (Web Client ID Google), dan `ANTHROPIC_API_KEY` (kunci Claude API untuk Alya AI). File `.env` tidak ikut di-push.
4. Jalankan server:
   ```
   npm start
   ```
   REST API berjalan di `http://localhost:3000/api` dan WebSocket di `ws://localhost:3000/ws`.

## Dokumentasi API

- Daftar endpoint: SRS Subbab 4.3 (Tabel 4.2).
- Koleksi Postman: [docs/RuangPasar_API.postman_collection.json](docs/RuangPasar_API.postman_collection.json), berisi 30 endpoint dengan tes otomatis.
  1. Import file tersebut ke Postman, lalu jalankan backend.
  2. Jalankan folder berurutan dari atas (Collection Runner). Token login tersimpan otomatis di variabel koleksi.
  3. Folder Profil memakai akun uji baru yang didaftarkan di folder Autentikasi, sehingga akun demo tidak berubah.
  4. Login Google butuh Google ID token dari aplikasi Android (isi variabel `googleIdToken`), dan Alya AI butuh `ANTHROPIC_API_KEY` di server.
- WebSocket (SRS 3.8): di Postman pilih New > WebSocket, alamat `ws://localhost:3000/ws`, header `Authorization: Bearer <access_token>`. Server mengirim event `{event, data, at}` setiap kali ADMIN menulis, mengubah, atau menghapus berita dan jurnal.

## Status Fitur

| No | Fitur (SRS) | Status |
|---|---|---|
| 3.1 | Autentikasi JWT, Google Sign-In & Otorisasi Peran | Backend selesai (5 endpoint /api/auth, verifyJWT, requireRole); login Google sudah diuji dengan akun Google asli dari aplikasi Android |
| 3.2 | Manajemen Berita Pasar (Beranda & Jelajahi) | Backend selesai (5 endpoint /api/news: daftar, cari, filter, detail, tulis/ubah/hapus khusus ADMIN) dan GET /api/dashboard untuk Beranda |
| 3.3 | Manajemen Jurnal Analisis & Intel Pasar | Backend selesai (5 endpoint /api/journals: daftar, cari, filter, detail, tulis/ubah/hapus khusus ADMIN, edisi Pagi/Siang/Sore) |
| 3.4 | Koleksi Bookmark & Catatan Belajar | Backend selesai (5 endpoint /api/bookmarks: daftar, cari, detail, simpan, ubah catatan, hapus; data milik orang lain ditolak 403) |
| 3.5 | Asisten Alya AI & Riwayat Analisis | Backend selesai (5 endpoint /api/ai/discussions: tanya, daftar, detail, ubah judul dan catatan, hapus); sudah diuji dengan Claude asli |
| 3.6 | Ringkasan File Lokal (.pdf / .txt) | Tidak di backend (penyimpanan lokal perangkat, dikerjakan di Mobile Repository) |
| 3.7 | Profil Pengguna, Keamanan & Preferensi | Backend selesai (4 endpoint /api/users/me: lihat profil, ubah profil, ubah kata sandi, hapus akun); preferensi disimpan di perangkat (Mobile Repository) |
| 3.8 | Pembaruan Konten Real-Time (WebSocket) | Backend selesai (kanal /ws dengan token, siaran event berita dan jurnal, ping 30 detik) |

## Progress Mingguan (Weekly Progress)

Berikut linimasa pengembangan RuangPasar berdasarkan riwayat commit repository ini. Progres pasangannya ada di [0234_RuangPasar](https://github.com/Ikhlas234/0234_RuangPasar#progress-mingguan-weekly-progress).

### 📅 Pertemuan 9 – 11 (sebelum 30 November 2026)

- **Penyusunan SRS**: SRS RuangPasar versi 0.1 diajukan untuk direviu pada 27 November 2026, tercatat di Revision History [dokumen SRS](https://github.com/Ikhlas234/0234_RuangPasar/blob/main/docs/RuangPasar_SRS_0234.pdf). Belum ada commit karena repository dibuat pada 4 Desember 2026.

### 📅 Minggu 1 / Pertemuan 12 (30 November – 6 Desember 2026)

- **Inisialisasi Repository** ([`e5d304d`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/e5d304d)): README berisi deskripsi proyek dan status fitur.
- **Pembaruan README** ([`56ef467`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/56ef467)): progres minggu 1.

### 📅 Minggu 2 / Pertemuan 13 (7 – 13 Desember 2026)

- **Skema Database** ([`e6815e4`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/e6815e4)): pembuatan tabel PostgreSQL di `schema.sql` dan data awal di `seed.sql`.
- **Kerangka Backend** ([`205509b`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/205509b)): server Express, contoh konfigurasi `.env.example`, dan koneksi ke database cloud.
- **Autentikasi & Otorisasi** ([`39a625b`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/39a625b)): register, login, login Google, refresh token, logout, serta pembatasan peran USER dan ADMIN dengan JWT.
- **Pembaruan README** ([`365fad6`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/365fad6), [`860ff17`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/860ff17), [`03631f6`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/03631f6)): cara menjalankan backend, status fitur, dan progres minggu 2.

### 📅 Minggu 3 / Pertemuan 14 (14 – 20 Desember 2026)

- **Profil Pengguna** ([`e3fe696`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/e3fe696)): endpoint `/users/me` untuk melihat profil, mengubah profil, mengubah kata sandi, dan menghapus akun.
- **Berita Pasar** ([`f48cde1`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/f48cde1)): endpoint `/news` untuk daftar, pencarian, filter, dan detail, serta tulis, ubah, dan hapus khusus ADMIN.
- **Jurnal Analisis** ([`9f452c4`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/9f452c4)): endpoint `/journals` untuk daftar, pencarian, filter, dan detail, serta tulis, ubah, dan hapus khusus ADMIN.
- **Koleksi Bookmark** ([`bcce494`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/bcce494)): endpoint `/bookmarks` untuk menyimpan konten, mencari, mengubah catatan, dan menghapus milik sendiri.
- **Dashboard** ([`9ceb83c`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/9ceb83c)): endpoint `/dashboard` berisi jumlah berita dan jurnal hari ini serta 5 berita terbaru.
- **Alya AI & Riwayat** ([`97c124c`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/97c124c)): endpoint `/ai/discussions` untuk bertanya, meringkas, melihat, mengubah, dan menghapus riwayat.
- **Pembaruan Real-Time** ([`6b3ae2d`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/6b3ae2d)): kanal WebSocket `/ws` yang menyiarkan perubahan berita dan jurnal.
- **Koleksi Postman** ([`19a4f2f`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/19a4f2f)): dokumentasi dan pengujian API di folder `docs`.
- **Pembaruan README** ([`4292912`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/4292912), [`843b614`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/843b614), [`06665e2`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/06665e2), [`3747a1c`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/3747a1c), [`5eaef64`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/5eaef64), [`b892d92`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/b892d92)): status fitur, dokumentasi API, dan progres minggu 3.

### 📅 Minggu 4 / Pertemuan 15 (21 – 27 Desember 2026)

- **Batas Data per Halaman** ([`f82afa5`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/f82afa5)): parameter `limit` paling banyak 50 di `/news`, `/journals`, dan `/ai/discussions` sesuai SRS 4.4.
- **Gambar Data Awal** ([`58eb5d2`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/58eb5d2)): gambar untuk 21 berita dan 10 jurnal di `seed.sql`.
- **Perbaikan Koneksi** ([`dd66051`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/dd66051)): pembaruan token tetap aman saat jaringan terputus, dan server tetap menyala saat koneksi database putus.
- **Pembaruan README** ([`5275109`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/5275109), [`0cc3f1d`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/0cc3f1d), [`ff7c56e`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/ff7c56e), [`d765bdf`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/d765bdf), [`30b12b8`](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/30b12b8)): status Alya AI setelah diuji dengan Claude API, sumber gambar, dan progres minggu 4.
