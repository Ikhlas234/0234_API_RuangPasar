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

## Progress Mingguan

### Minggu 1 (30 November – 6 Desember 2026)

| Pekerjaan | Commit |
|---|---|
| Menambahkan README berisi deskripsi proyek dan status fitur | [e5d304d](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/e5d304d) |

### Minggu 2 (7 – 13 Desember 2026)

| Pekerjaan | Commit |
|---|---|
| Tambah skema database dan data awal (schema.sql dan seed.sql) | [e6815e4](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/e6815e4) |
| Tambah kerangka backend Express dan koneksi database PostgreSQL cloud | [205509b](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/205509b) |
| Tambah autentikasi JWT (register, login, login Google, refresh, logout) dan otorisasi peran | [39a625b](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/39a625b) |

### Minggu 3 (14 – 20 Desember 2026)

| Pekerjaan | Commit |
|---|---|
| Tambah endpoint profil pengguna /users/me (lihat, ubah profil, ubah kata sandi, hapus akun) | [e3fe696](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/e3fe696) |
| Tambah endpoint berita pasar /news (daftar, pencarian, filter, detail, tulis/ubah/hapus khusus ADMIN) | [f48cde1](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/f48cde1) |
| Tambah endpoint jurnal analisis /journals (daftar, pencarian, filter, detail, tulis/ubah/hapus khusus ADMIN) | [9f452c4](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/9f452c4) |
| Tambah endpoint koleksi bookmark /bookmarks (daftar, pencarian, detail, simpan, ubah catatan, hapus milik sendiri) | [bcce494](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/bcce494) |
| Tambah endpoint dashboard /dashboard (jumlah berita dan jurnal hari ini, 5 berita terbaru) | [9ceb83c](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/9ceb83c) |
| Tambah endpoint Alya AI dan riwayat /ai/discussions (tanya, ringkas, daftar, detail, ubah, hapus) | [97c124c](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/97c124c) |
| Tambah pembaruan konten real-time lewat WebSocket /ws | [6b3ae2d](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/6b3ae2d) |
| Tambah koleksi Postman di folder docs | [19a4f2f](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/19a4f2f) |

### Minggu 4 (21 – 27 Desember 2026)

| Pekerjaan | Commit |
|---|---|
| Batasi data per halaman (limit) maksimal 50 di /news, /journals, dan /ai/discussions sesuai SRS 4.4 | [f82afa5](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/f82afa5) |
| Lengkapi gambar 21 berita dan 10 jurnal pada data awal (seed.sql) | [58eb5d2](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/58eb5d2) |
| Perbaiki pembaruan token saat jaringan terputus, dan server tetap menyala saat koneksi database putus | [dd66051](https://github.com/Ikhlas234/0234_API_RuangPasar/commit/dd66051) |
