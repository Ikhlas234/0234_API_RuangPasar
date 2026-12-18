// GET /api/dashboard (Tabel 4.2, REQ-14, REQ-16): ringkasan untuk kartu sambutan Beranda.
const { pool } = require('../config/db');
const { sukses } = require('../utils/respon');
const { formatKartu } = require('./newsController');

// "Hari ini" dihitung mulai pukul 00:00 WIB, karena waktu ditampilkan dalam WIB (SRS 4.4).
// Waktu di database tetap TIMESTAMPTZ (UTC), hanya batas harinya yang mengikuti Asia/Jakarta.
const AWAL_HARI_WIB = "(date_trunc('day', now() AT TIME ZONE 'Asia/Jakarta') AT TIME ZONE 'Asia/Jakarta')";

async function ringkasan(req, res) {
  const jumlah = await pool.query(
    `SELECT (SELECT count(*) FROM news_articles WHERE created_at >= ${AWAL_HARI_WIB})::int AS news_today,
            (SELECT count(*) FROM analysis_journals WHERE created_at >= ${AWAL_HARI_WIB})::int AS journals_today`
  );

  // REQ-16: 5 berita terbaru untuk "Katalis & Berita Terkini", dengan status bookmark milik pengguna (REQ-17).
  const terbaru = await pool.query(
    `SELECT n.id_news, n.title, n.category, n.tag_label, n.summary, n.image_url, n.read_minutes,
            n.is_featured, n.created_at, n.updated_at, b.id_bookmark AS bookmark_id
       FROM news_articles n
       LEFT JOIN bookmarks b ON b.news_id = n.id_news AND b.user_id = $1
      ORDER BY n.created_at DESC, n.id_news DESC
      LIMIT 5`,
    [req.user.id_user]
  );

  return sukses(res, 200, 'Ringkasan berhasil dimuat', {
    news_today: jumlah.rows[0].news_today,
    journals_today: jumlah.rows[0].journals_today,
    latest_news: terbaru.rows.map(formatKartu),
  });
}

module.exports = { ringkasan };
