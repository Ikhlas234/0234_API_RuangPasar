// Rute /api/auth (SRS Tabel 4.2): validasi input lalu diteruskan ke authController.
const express = require('express');
const { body } = require('express-validator');
const { rateLimit } = require('express-rate-limit');
const auth = require('../controllers/authController');
const { verifyJWT } = require('../middleware/auth');
const { cekValidasi } = require('../middleware/validasi');
const { gagal, tangani } = require('../utils/respon');
const { KATEGORI_MINAT } = require('../config/kategori');

const router = express.Router();

// REQ-6: maksimal 5 percobaan login per menit per alamat IP, lebih dari itu dibalas 429.
const batasLogin = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res) => gagal(res, 429, 'Terlalu banyak percobaan login, coba lagi dalam 1 menit'),
});

// Kolom teks wajib bertipe string. Tanpa ini, array seperti ["a@b.com"] lolos validasi
// karena express-validator memeriksa setiap isi array satu per satu.
function teks(field, label) {
  return body(field)
    .custom((v) => typeof v === 'string')
    .withMessage(`${label} harus berupa teks`)
    .bail();
}

const cekEmail = teks('email', 'Email')
  .trim()
  .isEmail()
  .withMessage('Format email tidak valid')
  .isLength({ max: 150 })
  .withMessage('Email maksimal 150 karakter')
  .toLowerCase();

// REQ-2 dan REQ-3
const aturanRegister = [
  teks('nama_lengkap', 'Nama lengkap')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Nama lengkap harus 3–100 karakter'),
  cekEmail,
  teks('password', 'Kata sandi')
    .isLength({ min: 8 })
    .withMessage('Kata sandi minimal 8 karakter')
    .matches(/[A-Za-z]/)
    .withMessage('Kata sandi harus berisi huruf')
    .matches(/[0-9]/)
    .withMessage('Kata sandi harus berisi angka'),
  body('interests')
    .isArray({ min: 1 })
    .withMessage('Pilih minimal satu kategori minat'),
  body('interests.*')
    .isIn(KATEGORI_MINAT)
    .withMessage('Kategori minat tidak dikenal'),
];

const aturanLogin = [
  cekEmail,
  teks('password', 'Kata sandi').notEmpty().withMessage('Kata sandi wajib diisi'),
];

const aturanGoogle = [teks('id_token', 'id_token').notEmpty().withMessage('id_token wajib diisi')];

const aturanRefresh = [
  teks('refresh_token', 'refresh_token').notEmpty().withMessage('refresh_token wajib diisi'),
];

router.post('/register', aturanRegister, cekValidasi, tangani(auth.register));
router.post('/login', batasLogin, aturanLogin, cekValidasi, tangani(auth.login));
router.post('/google', aturanGoogle, cekValidasi, tangani(auth.google));
router.post('/refresh', aturanRefresh, cekValidasi, tangani(auth.refresh));
router.post('/logout', verifyJWT, tangani(auth.logout));

module.exports = router;
