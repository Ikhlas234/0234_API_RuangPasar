// Penerbitan dan pemeriksaan JWT sesuai SRS 5.3:
// HS256, secret minimal 32 karakter dari .env, access token 15 menit, refresh token 7 hari.
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET;
if (!SECRET || SECRET.length < 32) {
  throw new Error('JWT_SECRET di file .env wajib diisi minimal 32 karakter');
}

const ALGORITMA = 'HS256';

// Refresh token disimpan di database hanya sebagai hash SHA-256 (REQ-7).
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function buatPasanganToken(user) {
  const klaim = { sub: String(user.id_user), role: user.role };
  const access_token = jwt.sign({ ...klaim, typ: 'access' }, SECRET, {
    algorithm: ALGORITMA,
    expiresIn: '15m',
  });
  // jwtid acak supaya setiap refresh token selalu berbeda, walaupun dibuat di detik yang sama.
  const refresh_token = jwt.sign({ ...klaim, typ: 'refresh' }, SECRET, {
    algorithm: ALGORITMA,
    expiresIn: '7d',
    jwtid: crypto.randomUUID(),
  });
  return { access_token, refresh_token, refresh_token_hash: hashToken(refresh_token) };
}

// jenis = 'access' atau 'refresh'; refresh token tidak bisa dipakai sebagai access token, dan sebaliknya.
function periksaToken(token, jenis) {
  const isi = jwt.verify(token, SECRET, { algorithms: [ALGORITMA] });
  if (isi.typ !== jenis) {
    throw new Error('Jenis token tidak sesuai');
  }
  return isi;
}

module.exports = { buatPasanganToken, periksaToken, hashToken };
