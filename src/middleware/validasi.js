// Mengumpulkan hasil express-validator menjadi errors: [{ field, message }] (SRS 4.4).
const { validationResult } = require('express-validator');
const { gagal } = require('../utils/respon');

function cekValidasi(req, res, next) {
  const hasil = validationResult(req);
  if (hasil.isEmpty()) return next();
  const errors = hasil
    .array({ onlyFirstError: true })
    .map((e) => ({ field: e.path, message: e.msg }));
  return gagal(res, 400, 'Data yang dikirim tidak valid', errors);
}

module.exports = { cekValidasi };
