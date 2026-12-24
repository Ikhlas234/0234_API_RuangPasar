// Aturan validasi yang dipakai bersama, dan pengumpul hasilnya menjadi errors: [{ field, message }] (SRS 4.4).
const { body, query, validationResult } = require('express-validator');
const { gagal } = require('../utils/respon');
const { KATEGORI_MINAT } = require('../config/kategori');

// Kolom teks wajib bertipe string. Tanpa ini, array seperti ["a@b.com"] lolos validasi
// karena express-validator memeriksa setiap isi array satu per satu.
function teks(field, label) {
  return body(field)
    .custom((v) => typeof v === 'string')
    .withMessage(`${label} harus berupa teks`)
    .bail();
}

// REQ-2 dan REQ-65: nama lengkap 3–100 karakter.
function cekNama() {
  return teks('nama_lengkap', 'Nama lengkap')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Nama lengkap harus 3–100 karakter');
}

// REQ-2: kata sandi minimal 8 karakter berisi huruf dan angka.
// REQ-66 meminta aturan yang sama untuk kata sandi baru, jadi dipakai juga di ubah kata sandi.
function cekKataSandi(field, label) {
  return teks(field, label)
    .isLength({ min: 8 })
    .withMessage(`${label} minimal 8 karakter`)
    .matches(/[A-Za-z]/)
    .withMessage(`${label} harus berisi huruf`)
    .matches(/[0-9]/)
    .withMessage(`${label} harus berisi angka`);
}

// REQ-3 dan REQ-65: minimal satu kategori minat yang valid (Tabel B.3).
function cekMinat() {
  return [
    body('interests').isArray({ min: 1 }).withMessage('Pilih minimal satu kategori minat'),
    body('interests.*').isIn(KATEGORI_MINAT).withMessage('Kategori minat tidak dikenal'),
  ];
}

// Parameter alamat (?q=...) wajib satu teks. ?q=a&q=b (menjadi array) ditolak.
function teksQuery(field) {
  return query(field)
    .optional()
    .custom((v) => typeof v === 'string')
    .withMessage(`${field} harus berupa satu nilai teks`)
    .bail();
}

// Kolom body opsional: tidak dikirim, null, atau teks kosong dianggap kosong.
function teksOpsional(field, label) {
  return body(field)
    .optional({ values: 'falsy' })
    .custom((v) => typeof v === 'string')
    .withMessage(`${label} harus berupa teks`)
    .bail()
    .trim();
}

// SRS 4.4: limit bawaan 20, maksimal 50 item per halaman.
const LIMIT_MAKS = 50;

function cekLimit() {
  return teksQuery('limit')
    .isInt({ min: 1, max: LIMIT_MAKS })
    .withMessage(`limit harus bilangan bulat 1 sampai ${LIMIT_MAKS}`);
}

// Parameter daftar yang sama untuk /news dan /journals (REQ-15, REQ-18, REQ-19, REQ-29, REQ-30).
// Batas atas 2147483647 (INTEGER PostgreSQL) hanya supaya angka raksasa tidak membuat query error.
function aturanDaftarKonten(kategori, pilihanSort) {
  return [
    teksQuery('q').trim(),
    teksQuery('category').isIn(kategori).withMessage('Kategori tidak dikenal'),
    teksQuery('sort').isIn(pilihanSort).withMessage('sort harus terbaru, terlama, atau tersingkat'),
    teksQuery('since').isISO8601({ strict: true }).withMessage('since harus berupa waktu ISO 8601'),
    teksQuery('page').isInt({ min: 1, max: 2147483647 }).withMessage('page harus bilangan bulat mulai 1'),
    cekLimit(),
  ];
}

// id di alamat (misalnya /news/:id) harus bilangan bulat positif. Selain itu dianggap tidak ada (404),
// supaya teks atau angka yang terlalu besar tidak sampai ke database.
function cekIdAlamat(pesan404) {
  return (req, res, next) => {
    if (!/^[1-9][0-9]{0,17}$/.test(req.params.id)) {
      return gagal(res, 404, pesan404);
    }
    return next();
  };
}

function cekValidasi(req, res, next) {
  const hasil = validationResult(req);
  if (hasil.isEmpty()) return next();
  const errors = hasil
    .array({ onlyFirstError: true })
    .map((e) => ({ field: e.path, message: e.msg }));
  return gagal(res, 400, 'Data yang dikirim tidak valid', errors);
}

module.exports = {
  teks,
  teksQuery,
  teksOpsional,
  cekNama,
  cekKataSandi,
  cekMinat,
  cekLimit,
  aturanDaftarKonten,
  cekIdAlamat,
  cekValidasi,
};
