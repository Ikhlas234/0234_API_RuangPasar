// Rute /api/news (SRS Tabel 4.2). Membaca untuk USER dan ADMIN; menulis khusus ADMIN (REQ-22, REQ-24).
const express = require('express');
const { body, query } = require('express-validator');
const news = require('../controllers/newsController');
const { verifyJWT, requireRole } = require('../middleware/auth');
const { teks, cekIdAlamat, cekValidasi } = require('../middleware/validasi');
const { tangani } = require('../utils/respon');
const { KATEGORI_BERITA } = require('../config/kategori');

const router = express.Router();
router.use(verifyJWT);

// Parameter alamat wajib satu teks. ?q=a&q=b (menjadi array) ditolak.
function teksQuery(field) {
  return query(field)
    .optional()
    .custom((v) => typeof v === 'string')
    .withMessage(`${field} harus berupa satu nilai teks`)
    .bail();
}

// REQ-15, REQ-16, REQ-18, REQ-19, REQ-68
const aturanDaftar = [
  teksQuery('q').trim(),
  teksQuery('category').isIn(KATEGORI_BERITA).withMessage('Kategori tidak dikenal'),
  teksQuery('sort').isIn(['terbaru', 'terlama', 'tersingkat']).withMessage('sort harus terbaru, terlama, atau tersingkat'),
  teksQuery('for_you').isIn(['true', 'false']).withMessage('for_you harus true atau false'),
  teksQuery('since').isISO8601({ strict: true }).withMessage('since harus berupa waktu ISO 8601'),
  // Batas atas 2147483647 (INTEGER PostgreSQL) hanya supaya angka raksasa tidak membuat query error.
  teksQuery('page').isInt({ min: 1, max: 2147483647 }).withMessage('page harus bilangan bulat mulai 1'),
  teksQuery('limit').isInt({ min: 1, max: 2147483647 }).withMessage('limit harus bilangan bulat mulai 1'),
];

// Kolom opsional: tidak dikirim, null, atau teks kosong dianggap kosong.
function teksOpsional(field, label) {
  return body(field)
    .optional({ values: 'falsy' })
    .custom((v) => typeof v === 'string')
    .withMessage(`${label} harus berupa teks`)
    .bail()
    .trim();
}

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
