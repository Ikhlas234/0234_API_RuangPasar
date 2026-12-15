// Rute /api/news (SRS Tabel 4.2). Membaca untuk USER dan ADMIN; menulis khusus ADMIN (REQ-22, REQ-24).
const express = require('express');
const { body } = require('express-validator');
const news = require('../controllers/newsController');
const { verifyJWT, requireRole } = require('../middleware/auth');
const {
  teks,
  teksQuery,
  teksOpsional,
  aturanDaftarKonten,
  cekIdAlamat,
  cekValidasi,
} = require('../middleware/validasi');
const { tangani } = require('../utils/respon');
const { PILIHAN_SORT } = require('../utils/konten');
const { KATEGORI_BERITA } = require('../config/kategori');

const router = express.Router();
router.use(verifyJWT);

// REQ-15, REQ-16, REQ-18, REQ-19, REQ-68
const aturanDaftar = [
  ...aturanDaftarKonten(KATEGORI_BERITA, PILIHAN_SORT),
  teksQuery('for_you').isIn(['true', 'false']).withMessage('for_you harus true atau false'),
];

// REQ-22: URL harus http atau https.
function cekUrl(field, label) {
  return teksOpsional(field, label)
    .isLength({ max: 500 })
    .withMessage(`${label} maksimal 500 karakter`)
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage(`${label} harus berupa URL http atau https`);
}

// REQ-22 (batas 500 karakter URL mengikuti kolom VARCHAR(500) di Tabel B.1)
const aturanForm = [
  teks('title', 'Judul').trim().isLength({ min: 10, max: 200 }).withMessage('Judul harus 10–200 karakter'),
  teks('category', 'Kategori').isIn(KATEGORI_BERITA).withMessage('Kategori tidak dikenal'),
  teksOpsional('tag_label', 'Tag').isLength({ max: 50 }).withMessage('Tag maksimal 50 karakter'),
  teks('summary', 'Ringkasan').trim().isLength({ min: 20, max: 300 }).withMessage('Ringkasan harus 20–300 karakter'),
  teks('content', 'Isi berita').trim().isLength({ min: 100 }).withMessage('Isi berita minimal 100 karakter'),
  cekUrl('image_url', 'URL gambar'),
  cekUrl('source_url', 'URL sumber'),
  body('is_featured')
    .optional()
    .custom((v) => typeof v === 'boolean')
    .withMessage('is_featured harus bernilai true atau false'),
];

const cekId = cekIdAlamat('Berita tidak ditemukan');
const khususAdmin = requireRole('ADMIN');

router.get('/', aturanDaftar, cekValidasi, tangani(news.daftar));
router.get('/:id', cekId, tangani(news.detail));
router.post('/', khususAdmin, aturanForm, cekValidasi, tangani(news.buat));
router.put('/:id', khususAdmin, cekId, aturanForm, cekValidasi, tangani(news.ubah));
router.delete('/:id', khususAdmin, cekId, tangani(news.hapus));

module.exports = router;
