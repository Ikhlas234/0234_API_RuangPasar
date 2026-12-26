// Logika 5 endpoint autentikasi (SRS 3.1, Tabel 4.2).
const bcrypt = require('bcrypt');
const { OAuth2Client } = require('google-auth-library');
const { pool } = require('../config/db');
const { buatPasanganToken, periksaToken, hashToken } = require('../utils/token');
const { sukses, gagal } = require('../utils/respon');

const SALT_ROUNDS = 10; // REQ-4: bcrypt 10 salt rounds
const googleClient = new OAuth2Client();

// Dipakai saat email tidak ditemukan, supaya waktu balasan login tetap sama
// dan tidak bisa dipakai menebak email mana yang terdaftar.
const HASH_PENGGANTI = bcrypt.hashSync('hash-pengganti-tidak-dipakai', SALT_ROUNDS);

// Objek user di respons (REQ-5): tanpa password_hash dan token.
function formatUser(u) {
  return {
    id_user: Number(u.id_user),
    nama_lengkap: u.nama_lengkap,
    email: u.email,
    role: u.role,
    interests: u.interests ? u.interests.split(',') : [],
  };
}

// Menerbitkan pasangan token baru dan menyimpan hash refresh token-nya.
async function terbitkanSesi(user) {
  const { access_token, refresh_token, refresh_token_hash } = buatPasanganToken(user);
  await pool.query('UPDATE users SET refresh_token_hash = $1 WHERE id_user = $2', [
    refresh_token_hash,
    user.id_user,
  ]);
  return { access_token, refresh_token };
}

// POST /api/auth/register (REQ-4)
async function register(req, res) {
  const { nama_lengkap, email, password } = req.body;
  const interests = [...new Set(req.body.interests)].join(',');

  const ada = await pool.query('SELECT 1 FROM users WHERE email = $1', [email]);
  if (ada.rowCount > 0) {
    return gagal(res, 409, 'Email sudah terdaftar');
  }

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    const { rows } = await pool.query(
      `INSERT INTO users (nama_lengkap, email, password_hash, auth_provider, role, interests)
       VALUES ($1, $2, $3, 'EMAIL', 'USER', $4)
       RETURNING *`,
      [nama_lengkap, email, password_hash, interests]
    );
    return sukses(res, 201, 'Registrasi berhasil, silakan masuk', formatUser(rows[0]));
  } catch (err) {
    // 23505 = melanggar UNIQUE, misalnya dua pendaftaran email yang sama di waktu bersamaan.
    if (err.code === '23505') return gagal(res, 409, 'Email sudah terdaftar');
    throw err;
  }
}

// POST /api/auth/login (REQ-5)
async function login(req, res) {
  const { email, password } = req.body;
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  const user = rows[0];

  // Akun Google tidak punya kata sandi, jadi diperlakukan sama dengan kata sandi salah.
  const cocok = await bcrypt.compare(password, (user && user.password_hash) || HASH_PENGGANTI);
  if (!user || !user.password_hash || !cocok) {
    return gagal(res, 401, 'Email atau kata sandi salah');
  }

  const token = await terbitkanSesi(user);
  return sukses(res, 200, 'Login berhasil', { ...token, user: formatUser(user) });
}

// POST /api/auth/google (REQ-8)
async function google(req, res) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new Error('GOOGLE_CLIENT_ID belum diisi di file .env');
  }

  let data;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: req.body.id_token, audience: clientId });
    data = ticket.getPayload();
  } catch (err) {
    return gagal(res, 401, 'Token Google tidak valid');
  }
  if (!data || !data.email || !data.email_verified) {
    return gagal(res, 401, 'Token Google tidak valid');
  }

  const email = data.email.toLowerCase();
  const { rows } = await pool.query(
    // Akun yang google_sub-nya cocok didahulukan, baru akun dengan email yang sama.
    'SELECT * FROM users WHERE google_sub = $1 OR email = $2 ORDER BY (google_sub = $1) DESC NULLS LAST LIMIT 1',
    [data.sub, email]
  );
  let user = rows[0];
  let is_new = false;

  if (user && user.role === 'ADMIN') {
    return gagal(res, 403, 'Akun ADMIN hanya dapat masuk dengan email dan kata sandi');
  }
  if (user && user.google_sub && user.google_sub !== data.sub) {
    // Email ini sudah tertaut ke akun Google lain.
    return gagal(res, 401, 'Token Google tidak valid');
  }

  if (user && !user.google_sub) {
    // Email sudah terdaftar sebagai USER: tautkan akun Google-nya.
    const hasil = await pool.query('UPDATE users SET google_sub = $1 WHERE id_user = $2 RETURNING *', [
      data.sub,
      user.id_user,
    ]);
    user = hasil.rows[0];
  } else if (!user) {
    // Akun baru: minat dipilih pengguna di layar Pilih Minat setelah ini.
    const nama = (data.name || email.split('@')[0]).slice(0, 100);
    const hasil = await pool.query(
      `INSERT INTO users (nama_lengkap, email, password_hash, google_sub, auth_provider, role, interests, avatar_url)
       VALUES ($1, $2, NULL, $3, 'GOOGLE', 'USER', '', $4)
       RETURNING *`,
      [nama, email, data.sub, data.picture ? data.picture.slice(0, 500) : null]
    );
    user = hasil.rows[0];
    is_new = true;
  }

  const token = await terbitkanSesi(user);
  return sukses(res, 200, 'Login Google berhasil', { ...token, user: formatUser(user), is_new });
}

// POST /api/auth/refresh (REQ-7)
async function refresh(req, res) {
  const lama = req.body.refresh_token;
  let isi;
  try {
    isi = periksaToken(lama, 'refresh');
  } catch (err) {
    return gagal(res, 401, 'Refresh token tidak valid atau sudah kedaluwarsa');
  }

  // Rotasi: hash lama diganti hash baru dalam satu query. Kalau hash lama tidak cocok
  // (token sudah pernah dipakai atau sudah logout), tidak ada baris yang berubah dan dibalas 401.
  // Rotasi baru disimpan (COMMIT) bila aplikasi masih menunggu balasan. Kalau sambungannya sudah
  // putus karena jaringan lambat, rotasi dibatalkan supaya token lama masih berlaku dan pengguna
  // tidak dikeluarkan dari sesinya.
  const baru = buatPasanganToken({ id_user: isi.sub, role: isi.role });
  const klien = await pool.connect();
  let rowCount;
  try {
    await klien.query('BEGIN');
    ({ rowCount } = await klien.query(
      'UPDATE users SET refresh_token_hash = $1 WHERE id_user = $2 AND refresh_token_hash = $3',
      [baru.refresh_token_hash, isi.sub, hashToken(lama)]
    ));
    await klien.query(req.socket.destroyed ? 'ROLLBACK' : 'COMMIT');
    klien.release();
  } catch (err) {
    klien.release(err); // koneksi yang bermasalah dibuang, transaksinya otomatis batal
    throw err;
  }
  if (rowCount === 0) {
    return gagal(res, 401, 'Refresh token tidak valid atau sudah dipakai');
  }

  return sukses(res, 200, 'Token berhasil diperbarui', {
    access_token: baru.access_token,
    refresh_token: baru.refresh_token,
  });
}

// POST /api/auth/logout (REQ-12)
async function logout(req, res) {
  await pool.query('UPDATE users SET refresh_token_hash = NULL WHERE id_user = $1', [req.user.id_user]);
  return sukses(res, 200, 'Logout berhasil');
}

module.exports = { register, login, google, refresh, logout, formatUser, SALT_ROUNDS };
