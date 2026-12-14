// Rute /api/users/me (SRS Tabel 4.2). Semua rute wajib access token (USER dan ADMIN).
const express = require('express');
const { body } = require('express-validator');
const users = require('../controllers/usersController');
const { verifyJWT } = require('../middleware/auth');
const { teks, cekNama, cekKataSandi, cekMinat, cekValidasi } = require('../middleware/validasi');
const { tangani } = require('../utils/respon');

const router = express.Router();
router.use(verifyJWT);

// REQ-65
const aturanUbahProfil = [cekNama(), ...cekMinat()];

// REQ-66: kata sandi baru memakai aturan yang sama dengan registrasi.
const aturanUbahKataSandi = [
  teks('old_password', 'Kata sandi lama').notEmpty().withMessage('Kata sandi lama wajib diisi'),
  cekKataSandi('new_password', 'Kata sandi baru'),
];

// REQ-73: password boleh tidak dikirim (akun Google), tetapi kalau dikirim harus berupa teks.
const aturanHapusAkun = [
  body('password')
    .optional()
    .custom((v) => typeof v === 'string')
    .withMessage('Kata sandi harus berupa teks'),
];

router.get('/me', tangani(users.lihatProfil));
router.put('/me', aturanUbahProfil, cekValidasi, tangani(users.ubahProfil));
router.put('/me/password', aturanUbahKataSandi, cekValidasi, tangani(users.ubahKataSandi));
router.delete('/me', aturanHapusAkun, cekValidasi, tangani(users.hapusAkun));

module.exports = router;
