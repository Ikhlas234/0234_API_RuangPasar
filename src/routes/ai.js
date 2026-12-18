// Rute /api/ai/discussions (SRS Tabel 4.2). Semua rute wajib access token (USER dan ADMIN).
const express = require('express');
const { body } = require('express-validator');
const { rateLimit } = require('express-rate-limit');
const ai = require('../controllers/aiController');
const { verifyJWT } = require('../middleware/auth');
const { teks, teksQuery, cekIdAlamat, cekValidasi } = require('../middleware/validasi');
const { gagal, tangani } = require('../utils/respon');

const router = express.Router();
router.use(verifyJWT);

// REQ-49: maksimal 20 permintaan Alya AI per pengguna per jam, lebih dari itu dibalas 429.
// Dihitung per id pengguna dari token (bukan per IP), hanya untuk permintaan yang akan diteruskan ke Claude.
const batasAlya = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => `pengguna-${req.user.id_user}`,
  handler: (req, res) => gagal(res, 429, 'Batas 20 pertanyaan ke Alya AI per jam sudah tercapai. Coba lagi nanti.'),
});

const angkaId = (v) => Number.isSafeInteger(v) && v > 0;

// REQ-46 dan REQ-47: user_prompt 5–500 karakter, mode TANYA|RINGKAS, style RINGKAS|DETAIL,
// konteks opsional berupa salah satu dari news_id atau journal_id.
const aturanTanya = [
  body('news_id').optional({ values: 'null' }).custom(angkaId).withMessage('news_id harus bilangan bulat positif'),
  body('journal_id').optional({ values: 'null' }).custom(angkaId).withMessage('journal_id harus bilangan bulat positif'),
  teks('mode', 'mode').isIn(['TANYA', 'RINGKAS']).withMessage('mode harus TANYA atau RINGKAS'),
  teks('style', 'style').isIn(['RINGKAS', 'DETAIL']).withMessage('style harus RINGKAS atau DETAIL'),
  teks('user_prompt', 'Pertanyaan').trim().isLength({ min: 5, max: 500 }).withMessage('Pertanyaan harus 5–500 karakter'),
];

function cekSatuKonteks(req, res, next) {
  const adaBerita = req.body.news_id !== undefined && req.body.news_id !== null;
  const adaJurnal = req.body.journal_id !== undefined && req.body.journal_id !== null;
  if (adaBerita && adaJurnal) {
    return gagal(res, 400, 'Data yang dikirim tidak valid', [
      { field: 'news_id', message: 'Pilih salah satu konteks: news_id atau journal_id' },
    ]);
  }
  return next();
}

// REQ-51
const aturanDaftar = [
  teksQuery('q').trim(),
  teksQuery('page').isInt({ min: 1, max: 2147483647 }).withMessage('page harus bilangan bulat mulai 1'),
  teksQuery('limit').isInt({ min: 1, max: 2147483647 }).withMessage('limit harus bilangan bulat mulai 1'),
];

// REQ-53: title 3–120 karakter, personal_note 0–2000 karakter.
const aturanUbah = [
  teks('title', 'Judul').trim().isLength({ min: 3, max: 120 }).withMessage('Judul harus 3–120 karakter'),
  body('personal_note')
    .exists()
    .withMessage('personal_note wajib dikirim')
    .bail()
    .custom((v) => v === null || typeof v === 'string')
    .withMessage('Catatan harus berupa teks')
    .bail()
    .custom((v) => v === null || v.length <= 2000)
    .withMessage('Catatan maksimal 2000 karakter'),
];

const cekId = cekIdAlamat('Riwayat Alya AI tidak ditemukan');

router.post('/discussions', aturanTanya, cekValidasi, cekSatuKonteks, tangani(ai.muatKonteks), batasAlya, tangani(ai.tanya));
router.get('/discussions', aturanDaftar, cekValidasi, tangani(ai.daftar));
router.get('/discussions/:id', cekId, tangani(ai.detail));
router.put('/discussions/:id', cekId, aturanUbah, cekValidasi, tangani(ai.ubah));
router.delete('/discussions/:id', cekId, tangani(ai.hapus));

module.exports = router;
