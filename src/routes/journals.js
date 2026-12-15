// Rute /api/journals (SRS Tabel 4.2). Membaca untuk USER dan ADMIN; menulis khusus ADMIN (REQ-32, REQ-33).
const express = require('express');
const { body } = require('express-validator');
const journals = require('../controllers/journalsController');
const { verifyJWT, requireRole } = require('../middleware/auth');
const { teks, teksOpsional, aturanDaftarKonten, cekIdAlamat, cekValidasi } = require('../middleware/validasi');
const { tangani } = require('../utils/respon');
const { PILIHAN_SORT } = require('../utils/konten');
const { KATEGORI_JURNAL, EDISI_JURNAL } = require('../config/kategori');

const router = express.Router();
router.use(verifyJWT);

// Tabel 4.2: parameter sama dengan /news, tanpa for_you.
const aturanDaftar = aturanDaftarKonten(KATEGORI_JURNAL, PILIHAN_SORT);

// REQ-32 (batas 500 karakter URL sampul mengikuti kolom VARCHAR(500) di Tabel B.1)
const aturanForm = [
  teks('title', 'Judul').trim().isLength({ min: 10, max: 200 }).withMessage('Judul harus 10–200 karakter'),
  teks('category', 'Kategori').isIn(KATEGORI_JURNAL).withMessage('Kategori tidak dikenal'),
  teks('edition', 'Edisi').isIn(EDISI_JURNAL).withMessage('Edisi harus PAGI, SIANG, atau SORE'),
  teks('summary', 'Ringkasan').trim().isLength({ min: 20, max: 300 }).withMessage('Ringkasan harus 20–300 karakter'),
  teks('content', 'Isi jurnal').trim().isLength({ min: 200 }).withMessage('Isi jurnal minimal 200 karakter'),
  teksOpsional('cover_image_url', 'URL sampul')
    .isLength({ max: 500 })
    .withMessage('URL sampul maksimal 500 karakter')
    .isURL({ require_protocol: true })
    .withMessage('URL sampul harus berformat URL'),
  body('is_featured')
    .optional()
    .custom((v) => typeof v === 'boolean')
    .withMessage('is_featured harus bernilai true atau false'),
];

const cekId = cekIdAlamat('Jurnal tidak ditemukan');
const khususAdmin = requireRole('ADMIN');

router.get('/', aturanDaftar, cekValidasi, tangani(journals.daftar));
router.get('/:id', cekId, tangani(journals.detail));
router.post('/', khususAdmin, aturanForm, cekValidasi, tangani(journals.buat));
router.put('/:id', khususAdmin, cekId, aturanForm, cekValidasi, tangani(journals.ubah));
router.delete('/:id', khususAdmin, cekId, tangani(journals.hapus));

module.exports = router;
