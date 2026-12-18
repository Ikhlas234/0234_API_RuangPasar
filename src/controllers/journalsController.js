// Logika 5 endpoint Jurnal Analisis & Intel Pasar (SRS 3.3, Tabel 4.2).
// Polanya sama dengan Berita (REQ-33), dengan kolom edition dan cover_image_url.
const { pool } = require('../config/db');
const { sukses, gagal } = require('../utils/respon');
const { hitungMenitBaca, polaCari, kosongJadiNull, urutan } = require('../utils/konten');
const { siarkan, ringkasanJurnal } = require('../realtime');

const TIDAK_ADA = 'Jurnal tidak ditemukan';

// Kartu jurnal di daftar (REQ-28, REQ-29): termasuk edisi dan nama penulis, tanpa isi lengkap.
function formatKartu(r) {
  return {
    id_journal: Number(r.id_journal),
    title: r.title,
    category: r.category,
    edition: r.edition,
    summary: r.summary,
    cover_image_url: r.cover_image_url,
    read_minutes: r.read_minutes,
    is_featured: r.is_featured,
    penulis: r.penulis,
    created_at: r.created_at,
    updated_at: r.updated_at,
    is_bookmarked: r.bookmark_id !== null,
    bookmark_id: r.bookmark_id === null ? null : Number(r.bookmark_id),
  };
}

// Detail jurnal (REQ-31): ditambah isi lengkap.
function formatDetail(r) {
  return { ...formatKartu(r), content: r.content };
}

async function ambilDetail(idJournal, idUser) {
  const { rows } = await pool.query(
    `SELECT j.*, u.nama_lengkap AS penulis, b.id_bookmark AS bookmark_id
       FROM analysis_journals j
       JOIN users u ON u.id_user = j.created_by
       LEFT JOIN bookmarks b ON b.journal_id = j.id_journal AND b.user_id = $2
      WHERE j.id_journal = $1`,
    [idJournal, idUser]
  );
  return rows[0] ? formatDetail(rows[0]) : null;
}

// Nilai form dari body yang sudah lolos validasi (REQ-32). created_by, read_minutes,
// dan kolom lain yang ikut dikirim diabaikan.
function nilaiForm(body) {
  return [
    body.title,
    body.category,
    body.edition,
    body.summary,
    body.content,
    kosongJadiNull(body.cover_image_url),
    body.is_featured === true,
    hitungMenitBaca(body.content),
  ];
}

// GET /api/journals (REQ-29, REQ-30; Tabel 4.2: sama dengan /news tanpa for_you)
async function daftar(req, res) {
  const { q, category, sort = 'terbaru', since } = req.query;
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 20); // REQ-29: paging 20 item

  const nilai = [req.user.id_user];
  const syarat = [];
  if (q) {
    nilai.push(polaCari(q));
    const k = `$${nilai.length}`;
    syarat.push(`(j.title ILIKE ${k} OR j.summary ILIKE ${k} OR j.content ILIKE ${k})`);
  }
  if (category) {
    nilai.push(category);
    syarat.push(`j.category = $${nilai.length}`);
  }
  if (since) {
    nilai.push(since);
    syarat.push(`j.created_at > $${nilai.length}`);
  }
  const where = syarat.length ? `WHERE ${syarat.join(' AND ')}` : '';
  // "saya" = pengguna yang meminta ($1), dipakai untuk status bookmark.
  const sumber = 'analysis_journals j CROSS JOIN (SELECT $1::bigint AS id_user) saya';

  const jumlah = await pool.query(`SELECT count(*)::int AS total FROM ${sumber} ${where}`, nilai);

  nilai.push(limit, (page - 1) * limit);
  const { rows } = await pool.query(
    `SELECT j.id_journal, j.title, j.category, j.edition, j.summary, j.cover_image_url, j.read_minutes,
            j.is_featured, j.created_at, j.updated_at, u.nama_lengkap AS penulis, b.id_bookmark AS bookmark_id
       FROM ${sumber}
       JOIN users u ON u.id_user = j.created_by
       LEFT JOIN bookmarks b ON b.journal_id = j.id_journal AND b.user_id = saya.id_user
       ${where}
      ORDER BY ${urutan(sort, 'j', 'id_journal')}
      LIMIT $${nilai.length - 1} OFFSET $${nilai.length}`,
    nilai
  );

  return sukses(res, 200, 'Daftar jurnal berhasil dimuat', rows.map(formatKartu), {
    page,
    limit,
    total: jumlah.rows[0].total,
  });
}

// GET /api/journals/:id (REQ-31)
async function detail(req, res) {
  const jurnal = await ambilDetail(req.params.id, req.user.id_user);
  if (!jurnal) return gagal(res, 404, TIDAK_ADA);
  return sukses(res, 200, 'Detail jurnal berhasil dimuat', jurnal);
}

// POST /api/journals (REQ-32): created_by dari JWT, read_minutes dihitung server.
async function buat(req, res) {
  const { rows } = await pool.query(
    `INSERT INTO analysis_journals
       (title, category, edition, summary, content, cover_image_url, is_featured, read_minutes, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id_journal`,
    [...nilaiForm(req.body), req.user.id_user]
  );
  const jurnal = await ambilDetail(rows[0].id_journal, req.user.id_user);
  siarkan('journal.created', ringkasanJurnal(jurnal)); // REQ-76
  return sukses(res, 201, 'Jurnal berhasil dipublikasikan', jurnal);
}

// PUT /api/journals/:id (REQ-33): created_by tetap penulis asli.
async function ubah(req, res) {
  const { rows } = await pool.query(
    `UPDATE analysis_journals
        SET title = $1, category = $2, edition = $3, summary = $4, content = $5,
            cover_image_url = $6, is_featured = $7, read_minutes = $8
      WHERE id_journal = $9
      RETURNING id_journal`,
    [...nilaiForm(req.body), req.params.id]
  );
  if (!rows[0]) return gagal(res, 404, TIDAK_ADA);
  const jurnal = await ambilDetail(rows[0].id_journal, req.user.id_user);
  siarkan('journal.updated', ringkasanJurnal(jurnal)); // REQ-76
  return sukses(res, 200, 'Jurnal berhasil diperbarui', jurnal);
}

// DELETE /api/journals/:id (REQ-33): bookmark ikut terhapus (CASCADE), riwayat Alya AI tetap
// dengan journal_id = NULL (SET NULL), sesuai Tabel B.2.
async function hapus(req, res) {
  const { rowCount } = await pool.query('DELETE FROM analysis_journals WHERE id_journal = $1', [req.params.id]);
  if (rowCount === 0) return gagal(res, 404, TIDAK_ADA);
  siarkan('journal.deleted', { id: Number(req.params.id) }); // REQ-76: hanya id
  return sukses(res, 200, 'Jurnal berhasil dihapus');
}

module.exports = { daftar, detail, buat, ubah, hapus };
