// Middleware otorisasi sesuai REQ-13 dan SRS 5.3.
const { periksaToken } = require('../utils/token');
const { gagal } = require('../utils/respon');

// Memeriksa header Authorization: Bearer <access_token>. Tanpa token valid dibalas 401.
function verifyJWT(req, res, next) {
  const [skema, token] = (req.headers.authorization || '').split(' ');
  if (skema !== 'Bearer' || !token) {
    return gagal(res, 401, 'Token akses tidak ditemukan');
  }
  try {
    const isi = periksaToken(token, 'access');
    req.user = { id_user: Number(isi.sub), role: isi.role };
    return next();
  } catch (err) {
    return gagal(res, 401, 'Token akses tidak valid atau sudah kedaluwarsa');
  }
}

// Dipasang setelah verifyJWT. Peran yang tidak sesuai dibalas 403.
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return gagal(res, 403, 'Anda tidak memiliki akses ke fitur ini');
    }
    return next();
  };
}

module.exports = { verifyJWT, requireRole };
