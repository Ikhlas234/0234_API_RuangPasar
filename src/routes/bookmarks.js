// Rute /api/bookmarks (SRS Tabel 4.2). Semua rute wajib access token (USER dan ADMIN).
const express = require('express');
const { body } = require('express-validator');
const bookmarks = require('../controllers/bookmarksController');
const { verifyJWT } = require('../middleware/auth');
const { teksQuery, cekIdAlamat, cekValidasi } = require('../middleware/validasi');
const { gagal, tangani } = require('../utils/respon');

const router = express.Router();
router.use(verifyJWT);

// id konten harus bilangan bulat positif bertipe angka (bukan teks atau array).
const angkaId = (v) => Number.isSafeInteger(v) && v > 0;

// REQ-39 (paging 20 item, Tabel 4.2: ?q&type&page)
const aturanDaftar = [
  teksQuery('q').trim(),
  teksQuery('type').isIn(['news', 'journal']).withMessage('type harus news atau journal'),
  teksQuery('page').isInt({ min: 1, max: 2147483647 }).withMessage('page harus bilangan bulat mulai 1'),
];

// REQ-36 dan REQ-41: catatan opsional 0–2000 karakter.
function cekCatatan(wajib) {
  const rantai = body('personal_note');
  return (wajib ? rantai.exists().withMessage('personal_note wajib dikirim').bail() : rantai.optional())
    .custom((v) => v === null || typeof v === 'string')
    .withMessage('Catatan harus berupa teks')
    .bail()
    .custom((v) => v === null || v.length <= 2000)
    .withMessage('Catatan maksimal 2000 karakter');
}

// REQ-37: tepat satu dari news_id atau journal_id.
const aturanSimpan = [
  body('news_id').optional({ values: 'null' }).custom(angkaId).withMessage('news_id harus bilangan bulat positif'),
  body('journal_id').optional({ values: 'null' }).custom(angkaId).withMessage('journal_id harus bilangan bulat positif'),
  cekCatatan(false),
];

function cekTepatSatu(req, res, next) {
  const adaBerita = req.body.news_id !== undefined && req.body.news_id !== null;
  const adaJurnal = req.body.journal_id !== undefined && req.body.journal_id !== null;
  if (adaBerita === adaJurnal) {
    return gagal(res, 400, 'Data yang dikirim tidak valid', [
      { field: 'news_id', message: 'Isi tepat satu: news_id atau journal_id' },
    ]);
  }
  return next();
}

const cekId = cekIdAlamat('Koleksi tidak ditemukan');

router.get('/', aturanDaftar, cekValidasi, tangani(bookmarks.daftar));
router.get('/:id', cekId, tangani(bookmarks.detail));
router.post('/', aturanSimpan, cekValidasi, cekTepatSatu, tangani(bookmarks.simpan));
router.put('/:id', cekId, [cekCatatan(true)], cekValidasi, tangani(bookmarks.ubahCatatan));
router.delete('/:id', cekId, tangani(bookmarks.hapus));

module.exports = router;
