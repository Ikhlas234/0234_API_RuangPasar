// Logika 5 endpoint Berita Pasar (SRS 3.2, Tabel 4.2).
const { pool } = require('../config/db');
const { sukses, gagal } = require('../utils/respon');

const TIDAK_ADA = 'Berita tidak ditemukan';

// REQ-15: tiga pilihan urutan. Nilainya dipetakan ke ORDER BY yang tetap, bukan disusun dari input.
const URUTAN = {
  terbaru: 'n.created_at DESC, n.id_news DESC',
  terlama: 'n.created_at ASC, n.id_news ASC',
  tersingkat: 'n.read_minutes ASC, n.created_at DESC, n.id_news DESC',
};

// REQ-23: read_minutes = pembulatan ke atas (jumlah kata isi / 200).
function hitungMenitBaca(content) {
  const kata = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(kata / 200));
}

// Tanda % dan _ punya arti khusus di ILIKE. Diberi tanda \ supaya dicari sebagai huruf biasa.
function polaCari(q) {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

// Kartu berita di daftar (REQ-17, REQ-19): tanpa isi lengkap.
function formatKartu(r) {
  return {
    id_news: Number(r.id_news),
    title: r.title,
    category: r.category,
    tag_label: r.tag_label,
    summary: r.summary,
    image_url: r.image_url,
    read_minutes: r.read_minutes,
    is_featured: r.is_featured,
    created_at: r.created_at,
    updated_at: r.updated_at,
    is_bookmarked: r.bookmark_id !== null,
    bookmark_id: r.bookmark_id === null ? null : Number(r.bookmark_id),
  };
}

// Detail berita (REQ-20): isi lengkap, tautan sumber, dan nama penulis.
function formatDetail(r) {
  return {
    ...formatKartu(r),
    content: r.content,
    source_url: r.source_url,
    penulis: r.penulis,
  };
}

async function ambilDetail(idNews, idUser) {
  const { rows } = await pool.query(
    `SELECT n.*, u.nama_lengkap AS penulis, b.id_bookmark AS bookmark_id
       FROM news_articles n
       JOIN users u ON u.id_user = n.created_by
       LEFT JOIN bookmarks b ON b.news_id = n.id_news AND b.user_id = $2
      WHERE n.id_news = $1`,
    [idNews, idUser]
  );
  return rows[0] ? formatDetail(rows[0]) : null;
}

// Nilai form dari body yang sudah lolos validasi (REQ-22). Kolom lain seperti created_by,
// read_minutes, atau id_news yang ikut dikirim diabaikan (REQ-23).
function nilaiForm(body) {
  const kosongJadiNull = (v) => (v === undefined || v === null || v === '' ? null : v);
  return [
    body.title,
    body.category,
    kosongJadiNull(body.tag_label),
    body.summary,
    body.content,
    kosongJadiNull(body.image_url),
    kosongJadiNull(body.source_url),
    body.is_featured === true,
    hitungMenitBaca(body.content),
  ];
}

// GET /api/news (REQ-16, REQ-19)
async function daftar(req, res) {
  const { q, category, sort = 'terbaru', for_you, since } = req.query;
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 20); // REQ-18: 20 item per halaman

  const nilai = [req.user.id_user];
  const syarat = [];
  if (q) {
    nilai.push(polaCari(q));
    const k = `$${nilai.length}`;
    syarat.push(`(n.title ILIKE ${k} OR n.summary ILIKE ${k} OR n.content ILIKE ${k})`);
  }
  if (category) {
    nilai.push(category);
    syarat.push(`n.category = $${nilai.length}`);
  }
  if (for_you === 'true') {
    // REQ-16: hanya kategori minat pengguna yang meminta.
    syarat.push(
      "n.category = ANY (string_to_array((SELECT interests FROM users WHERE id_user = saya.id_user), ','))"
    );
  }
  if (since) {
    nilai.push(since);
    syarat.push(`n.created_at > $${nilai.length}`);
  }
  const where = syarat.length ? `WHERE ${syarat.join(' AND ')}` : '';
  // "saya" = pengguna yang meminta ($1), dipakai untuk for_you dan status bookmark.
  const sumber = 'news_articles n CROSS JOIN (SELECT $1::bigint AS id_user) saya';

  const jumlah = await pool.query(`SELECT count(*)::int AS total FROM ${sumber} ${where}`, nilai);

  nilai.push(limit, (page - 1) * limit);
  const { rows } = await pool.query(
    `SELECT n.id_news, n.title, n.category, n.tag_label, n.summary, n.image_url, n.read_minutes,
            n.is_featured, n.created_at, n.updated_at, b.id_bookmark AS bookmark_id
       FROM ${sumber}
       LEFT JOIN bookmarks b ON b.news_id = n.id_news AND b.user_id = saya.id_user
       ${where}
      ORDER BY ${URUTAN[sort]}
      LIMIT $${nilai.length - 1} OFFSET $${nilai.length}`,
    nilai
  );

  return sukses(res, 200, 'Daftar berita berhasil dimuat', rows.map(formatKartu), {
    page,
    limit,
    total: jumlah.rows[0].total,
  });
}

// GET /api/news/:id (REQ-20)
async function detail(req, res) {
  const berita = await ambilDetail(req.params.id, req.user.id_user);
  if (!berita) return gagal(res, 404, TIDAK_ADA);
  return sukses(res, 200, 'Detail berita berhasil dimuat', berita);
}

// POST /api/news (REQ-22, REQ-23): created_by diambil dari JWT, bukan dari body.
async function buat(req, res) {
  const { rows } = await pool.query(
    `INSERT INTO news_articles
       (title, category, tag_label, summary, content, image_url, source_url, is_featured, read_minutes, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING id_news`,
    [...nilaiForm(req.body), req.user.id_user]
  );
  const berita = await ambilDetail(rows[0].id_news, req.user.id_user);
  return sukses(res, 201, 'Berita berhasil dipublikasikan', berita);
}

// PUT /api/news/:id (REQ-24): created_by tetap mencatat penulis aslinya.
async function ubah(req, res) {
  const { rows } = await pool.query(
    `UPDATE news_articles
        SET title = $1, category = $2, tag_label = $3, summary = $4, content = $5,
            image_url = $6, source_url = $7, is_featured = $8, read_minutes = $9
      WHERE id_news = $10
      RETURNING id_news`,
    [...nilaiForm(req.body), req.params.id]
  );
  if (!rows[0]) return gagal(res, 404, TIDAK_ADA);
  const berita = await ambilDetail(rows[0].id_news, req.user.id_user);
  return sukses(res, 200, 'Berita berhasil diperbarui', berita);
}

// DELETE /api/news/:id (REQ-24): bookmark ikut terhapus (CASCADE), riwayat Alya AI tetap
// dengan news_id = NULL (SET NULL), sesuai Tabel B.2.
async function hapus(req, res) {
  const { rowCount } = await pool.query('DELETE FROM news_articles WHERE id_news = $1', [req.params.id]);
  if (rowCount === 0) return gagal(res, 404, TIDAK_ADA);
  return sukses(res, 200, 'Berita berhasil dihapus');
}

module.exports = { daftar, detail, buat, ubah, hapus };
