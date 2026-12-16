// Logika 5 endpoint Koleksi (SRS 3.4, Tabel 4.2). Koleksi bersifat privat: user_id selalu
// diambil dari JWT, dan data milik pengguna lain ditolak 403 (REQ-43, anti-IDOR).
const { pool } = require('../config/db');
const { sukses, gagal } = require('../utils/respon');
const { polaCari, kosongJadiNull } = require('../utils/konten');

const TIDAK_ADA = 'Koleksi tidak ditemukan';
const BUKAN_MILIK = 'Anda tidak memiliki akses ke koleksi ini';
const PER_HALAMAN = 20;

// Bookmark digabung dengan konten asalnya: tepat satu dari berita atau jurnal (Tabel B.1).
const SUMBER = `bookmarks b
  LEFT JOIN news_articles n ON n.id_news = b.news_id
  LEFT JOIN analysis_journals j ON j.id_journal = b.journal_id`;

const KOLOM = `b.id_bookmark, b.user_id, b.news_id, b.journal_id, b.personal_note, b.created_at, b.updated_at,
  COALESCE(n.title, j.title) AS title, COALESCE(n.category, j.category) AS category,
  COALESCE(n.summary, j.summary) AS summary, COALESCE(n.image_url, j.cover_image_url) AS image_url,
  COALESCE(n.read_minutes, j.read_minutes) AS read_minutes, j.edition`;

// Kartu di tab Tersimpan (REQ-38): judul, jenis, kategori, catatan, tanggal disimpan.
function formatKartu(r) {
  return {
    id_bookmark: Number(r.id_bookmark),
    type: r.news_id !== null ? 'news' : 'journal',
    news_id: r.news_id === null ? null : Number(r.news_id),
    journal_id: r.journal_id === null ? null : Number(r.journal_id),
    title: r.title,
    category: r.category,
    personal_note: r.personal_note,
    created_at: r.created_at,
    updated_at: r.updated_at,
  };
}

// Detail (REQ-40): ditambah ringkasan konten asal untuk tombol 'Buka Konten Asal'.
function formatDetail(r) {
  return {
    ...formatKartu(r),
    summary: r.summary,
    image_url: r.image_url,
    read_minutes: r.read_minutes,
    edition: r.edition,
  };
}

async function ambilBaris(idBookmark) {
  const { rows } = await pool.query(`SELECT ${KOLOM} FROM ${SUMBER} WHERE b.id_bookmark = $1`, [idBookmark]);
  return rows[0];
}

// Pemeriksaan bersama untuk GET, PUT, DELETE /:id (REQ-43): 404 bila tidak ada, 403 bila milik orang lain.
async function ambilMilikSendiri(req, res) {
  const baris = await ambilBaris(req.params.id);
  if (!baris) {
    gagal(res, 404, TIDAK_ADA);
    return null;
  }
  if (Number(baris.user_id) !== req.user.id_user) {
    gagal(res, 403, BUKAN_MILIK);
    return null;
  }
  return baris;
}

// GET /api/bookmarks?q=&type=news|journal&page= (REQ-39)
async function daftar(req, res) {
  const { q, type } = req.query;
  const page = Number(req.query.page || 1);

  const nilai = [req.user.id_user];
  const syarat = ['b.user_id = $1'];
  if (type === 'news') syarat.push('b.news_id IS NOT NULL');
  if (type === 'journal') syarat.push('b.journal_id IS NOT NULL');
  if (q) {
    nilai.push(polaCari(q));
    const k = `$${nilai.length}`;
    syarat.push(`(COALESCE(n.title, j.title) ILIKE ${k} OR b.personal_note ILIKE ${k})`);
  }
  const where = `WHERE ${syarat.join(' AND ')}`;

  const jumlah = await pool.query(`SELECT count(*)::int AS total FROM ${SUMBER} ${where}`, nilai);
  nilai.push(PER_HALAMAN, (page - 1) * PER_HALAMAN);
  const { rows } = await pool.query(
    `SELECT ${KOLOM} FROM ${SUMBER} ${where}
      ORDER BY b.created_at DESC, b.id_bookmark DESC
      LIMIT $${nilai.length - 1} OFFSET $${nilai.length}`,
    nilai
  );

  return sukses(res, 200, 'Koleksi berhasil dimuat', rows.map(formatKartu), {
    page,
    limit: PER_HALAMAN,
    total: jumlah.rows[0].total,
  });
}

// GET /api/bookmarks/:id (REQ-40, REQ-43)
async function detail(req, res) {
  const baris = await ambilMilikSendiri(req, res);
  if (!baris) return undefined;
  return sukses(res, 200, 'Detail koleksi berhasil dimuat', formatDetail(baris));
}

// POST /api/bookmarks (REQ-37): tepat satu dari news_id atau journal_id, user_id dari JWT.
async function simpan(req, res) {
  const newsId = req.body.news_id ?? null;
  const journalId = req.body.journal_id ?? null;

  const ada = newsId !== null
    ? await pool.query('SELECT 1 FROM news_articles WHERE id_news = $1', [newsId])
    : await pool.query('SELECT 1 FROM analysis_journals WHERE id_journal = $1', [journalId]);
  if (ada.rowCount === 0) {
    return gagal(res, 404, newsId !== null ? 'Berita tidak ditemukan' : 'Jurnal tidak ditemukan');
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO bookmarks (user_id, news_id, journal_id, personal_note)
       VALUES ($1, $2, $3, $4) RETURNING id_bookmark`,
      [req.user.id_user, newsId, journalId, kosongJadiNull(req.body.personal_note)]
    );
    return sukses(res, 201, 'Berhasil disimpan ke Koleksi', formatDetail(await ambilBaris(rows[0].id_bookmark)));
  } catch (err) {
    // 23505: UNIQUE (user_id, news_id/journal_id) dilanggar, konten sudah disimpan (REQ-37: 409).
    if (err.code === '23505') return gagal(res, 409, 'Konten ini sudah ada di Koleksi Anda');
    // 23503: konten terhapus tepat sebelum disimpan.
    if (err.code === '23503') return gagal(res, 404, 'Konten tidak ditemukan');
    throw err;
  }
}

// PUT /api/bookmarks/:id (REQ-41): hanya personal_note yang diubah.
async function ubahCatatan(req, res) {
  const baris = await ambilMilikSendiri(req, res);
  if (!baris) return undefined;
  await pool.query('UPDATE bookmarks SET personal_note = $1 WHERE id_bookmark = $2', [
    kosongJadiNull(req.body.personal_note),
    baris.id_bookmark,
  ]);
  return sukses(res, 200, 'Catatan berhasil diperbarui', formatDetail(await ambilBaris(baris.id_bookmark)));
}

// DELETE /api/bookmarks/:id (REQ-42, REQ-43)
async function hapus(req, res) {
  const baris = await ambilMilikSendiri(req, res);
  if (!baris) return undefined;
  await pool.query('DELETE FROM bookmarks WHERE id_bookmark = $1', [baris.id_bookmark]);
  return sukses(res, 200, 'Berhasil dihapus dari Koleksi');
}

module.exports = { daftar, detail, simpan, ubahCatatan, hapus };
