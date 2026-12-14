// Logika 4 endpoint profil (SRS 3.7, Tabel 4.2). Semuanya hanya untuk akun pemilik token,
// karena id pengguna diambil dari JWT, bukan dari data yang dikirim aplikasi (SRS 5.3).
const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const { formatUser, SALT_ROUNDS } = require('./authController');
const { buatPasanganToken } = require('../utils/token');
const { sukses, gagal } = require('../utils/respon');

// Token masih berlaku, tetapi akunnya sudah tidak ada (misalnya baru dihapus).
const AKUN_TIDAK_ADA = 'Akun tidak ditemukan, silakan masuk kembali';

// Profil (Tabel 4.2): tanpa password_hash dan token.
// auth_provider dipakai aplikasi untuk menyembunyikan Ubah Kata Sandi pada akun Google (REQ-66),
// avatar_url untuk foto Google di kartu profil (REQ-64).
function formatProfil(u) {
  return { ...formatUser(u), auth_provider: u.auth_provider, avatar_url: u.avatar_url };
}

async function ambilUser(id) {
  const { rows } = await pool.query('SELECT * FROM users WHERE id_user = $1', [id]);
  return rows[0];
}

// GET /api/users/me (REQ-64)
async function lihatProfil(req, res) {
  const user = await ambilUser(req.user.id_user);
  if (!user) return gagal(res, 401, AKUN_TIDAK_ADA);
  return sukses(res, 200, 'Profil berhasil dimuat', formatProfil(user));
}

// PUT /api/users/me (REQ-65): hanya nama dan minat yang diubah. Email bersifat hanya-baca,
// dan kolom lain yang ikut dikirim (email, role, dan sebagainya) diabaikan.
async function ubahProfil(req, res) {
  const interests = [...new Set(req.body.interests)].join(',');
  const { rows } = await pool.query(
    'UPDATE users SET nama_lengkap = $1, interests = $2 WHERE id_user = $3 RETURNING *',
    [req.body.nama_lengkap, interests, req.user.id_user]
  );
  if (!rows[0]) return gagal(res, 401, AKUN_TIDAK_ADA);
  return sukses(res, 200, 'Profil berhasil diperbarui', formatProfil(rows[0]));
}

// PUT /api/users/me/password (REQ-66)
async function ubahKataSandi(req, res) {
  const user = await ambilUser(req.user.id_user);
  if (!user) return gagal(res, 401, AKUN_TIDAK_ADA);
  if (!user.password_hash) {
    return gagal(res, 400, 'Akun Google tidak memiliki kata sandi');
  }

  const cocok = await bcrypt.compare(req.body.old_password, user.password_hash);
  if (!cocok) return gagal(res, 401, 'Kata sandi lama salah');

  // Hash kata sandi baru dan refresh token baru disimpan bersamaan. Refresh token lama
  // (misalnya di perangkat lain) tidak bisa dipakai lagi, dan aplikasi memakai pasangan token baru ini.
  const hashBaru = await bcrypt.hash(req.body.new_password, SALT_ROUNDS);
  const { access_token, refresh_token, refresh_token_hash } = buatPasanganToken(user);
  await pool.query(
    'UPDATE users SET password_hash = $1, refresh_token_hash = $2 WHERE id_user = $3',
    [hashBaru, refresh_token_hash, user.id_user]
  );
  return sukses(res, 200, 'Kata sandi berhasil diubah', { access_token, refresh_token });
}

// DELETE /api/users/me (REQ-73)
async function hapusAkun(req, res) {
  const user = await ambilUser(req.user.id_user);
  if (!user) return gagal(res, 401, AKUN_TIDAK_ADA);
  if (user.role === 'ADMIN') {
    return gagal(res, 403, 'Akun ADMIN tidak dapat dihapus dari aplikasi');
  }

  // Akun email wajib memasukkan kata sandi. Akun Google tidak punya kata sandi.
  if (user.password_hash) {
    const password = req.body && req.body.password;
    if (!password) {
      return gagal(res, 400, 'Data yang dikirim tidak valid', [
        { field: 'password', message: 'Kata sandi wajib diisi' },
      ]);
    }
    const cocok = await bcrypt.compare(password, user.password_hash);
    if (!cocok) return gagal(res, 401, 'Kata sandi salah');
  }

  // bookmarks dan ai_discussions ikut terhapus lewat ON DELETE CASCADE (Tabel B.2).
  await pool.query('DELETE FROM users WHERE id_user = $1', [user.id_user]);
  return sukses(res, 200, 'Akun berhasil dihapus');
}

module.exports = { lihatProfil, ubahProfil, ubahKataSandi, hapusAkun };
