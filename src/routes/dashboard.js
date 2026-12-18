// Rute /api/dashboard (Tabel 4.2): USER dan ADMIN, wajib access token.
const express = require('express');
const dashboard = require('../controllers/dashboardController');
const { verifyJWT } = require('../middleware/auth');
const { tangani } = require('../utils/respon');

const router = express.Router();

router.get('/', verifyJWT, tangani(dashboard.ringkasan));

module.exports = router;
