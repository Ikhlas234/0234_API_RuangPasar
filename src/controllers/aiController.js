// Logika 5 endpoint Alya AI & Riwayat Analisis (SRS 3.5, Tabel 4.2).
// Riwayat bersifat privat: user_id dari JWT, data milik orang lain ditolak 403 (REQ-54).
const { pool } = require('../config/db');
const { sukses, gagal } = require('../utils/respon');
const { polaCari, kosongJadiNull } = require('../utils/konten');
const { tanyaAlya, GagalAlya, DISCLAIMER } = require('../utils/alya');

const TIDAK_ADA = 'Riwayat Alya AI tidak ditemukan';
const BUKAN_MILIK = 'Anda tidak memiliki akses ke riwayat ini';

// Riwayat digabung dengan konten asalnya. Konten bisa sudah dihapus (news_id/journal_id = NULL).
const SUMBER = `ai_discussions a
  LEFT JOIN news_articles n ON n.id_news = a.news_id
  LEFT JOIN analysis_journals j ON j.id_journal = a.journal_id`;

const KOLOM = `a.*, COALESCE(n.title, j.title) AS konten_title, COALESCE(n.category, j.category) AS konten_category,
  COALESCE(n.summary, j.summary) AS konten_summary`;

// Konten asal (REQ-52: "bila masih ada"), untuk kartu konteks.
function formatKonteks(r) {
  if (r.news_id === null && r.journal_id === null) return null;
  return {
    type: r.news_id !== null ? 'news' : 'journal',
    id: Number(r.news_id ?? r.journal_id),
    title: r.konten_title,
    category: r.konten_category,
    summary: r.konten_summary,
  };
}

// Kartu Riwayat AI (REQ-51)
function formatKartu(r) {
  return {
    id: Number(r.id_discussion),
    title: r.title,
    mode: r.mode,
    news_id: r.news_id === null ? null : Number(r.news_id),
    journal_id: r.journal_id === null ? null : Number(r.journal_id),
    konten_title: r.konten_title ?? null,
    created_at: r.created_at,
    updated_at: r.updated_at,
  };
}

// Detail (REQ-50, REQ-52): pertanyaan, jawaban, disclaimer, catatan, dan konten asal.
function formatDetail(r) {
  return {
    ...formatKartu(r),
    user_prompt: r.user_prompt,
    ai_answer: r.ai_answer,
    disclaimer: r.disclaimer,
    personal_note: r.personal_note,
    konteks: formatKonteks(r),
  };
}

async function ambilBaris(id) {
  const { rows } = await pool.query(`SELECT ${KOLOM} FROM ${SUMBER} WHERE a.id_discussion = $1`, [id]);
  return rows[0];
}

// REQ-54: 404 bila tidak ada, 403 bila milik orang lain.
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

// REQ-50: judul otomatis dari 60 karakter pertama prompt, atau 'Ringkasan: {judul konten}'.
function judulOtomatis(mode, userPrompt, konten) {
  if (mode === 'RINGKAS' && konten) return `Ringkasan: ${konten.title}`.slice(0, 120);
  return userPrompt.replace(/\s+/g, ' ').trim().slice(0, 60);
}

// Langkah 1 POST: memuat konteks konten dari database (REQ-47). Dijalankan sebelum batas 20/jam,
// sehingga permintaan yang ditolak 400 atau 404 tidak mengurangi kuota pengguna.
async function muatKonteks(req, res, next) {
  const { mode } = req.body;
  const newsId = req.body.news_id ?? null;
  const journalId = req.body.journal_id ?? null;

  let konten = null;
  if (newsId !== null) {
    const { rows } = await pool.query('SELECT title, category, summary, content FROM news_articles WHERE id_news = $1', [newsId]);
    if (!rows[0]) return gagal(res, 404, 'Berita tidak ditemukan');
    konten = { jenis: 'Berita', ...rows[0] };
  } else if (journalId !== null) {
    const { rows } = await pool.query(
      'SELECT title, category, summary, content FROM analysis_journals WHERE id_journal = $1',
      [journalId]
    );
    if (!rows[0]) return gagal(res, 404, 'Jurnal tidak ditemukan');
    konten = { jenis: 'Jurnal', ...rows[0] };
  }
  if (mode === 'RINGKAS' && !konten) {
    return gagal(res, 400, 'Data yang dikirim tidak valid', [
      { field: 'mode', message: 'Mode RINGKAS membutuhkan news_id atau journal_id' },
    ]);
  }
  req.konten = konten;
  return next();
}

// Langkah 2 POST /api/ai/discussions (REQ-47 sampai REQ-50): memanggil Claude lalu menyimpan riwayat.
async function tanya(req, res) {
  const { mode, style, user_prompt: userPrompt } = req.body;
  const newsId = req.body.news_id ?? null;
  const journalId = req.body.journal_id ?? null;
  const { konten } = req;

  let jawaban;
  try {
    jawaban = await tanyaAlya({ mode, style, userPrompt, konten });
  } catch (err) {
    if (err instanceof GagalAlya) {
      console.warn(`Alya AI gagal: ${err.message}`); // detail hanya di terminal
      return gagal(res, 503, 'Alya AI sedang tidak tersedia. Silakan coba lagi.');
    }
    throw err;
  }

  const { rows } = await pool.query(
    `INSERT INTO ai_discussions (user_id, news_id, journal_id, mode, title, user_prompt, ai_answer, disclaimer)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id_discussion`,
    [req.user.id_user, newsId, journalId, mode, judulOtomatis(mode, userPrompt, konten), userPrompt, jawaban, DISCLAIMER]
  );
  return sukses(res, 201, 'Jawaban Alya AI tersimpan di Riwayat', formatDetail(await ambilBaris(rows[0].id_discussion)));
}

// GET /api/ai/discussions?q=&page=&limit= (REQ-51)
async function daftar(req, res) {
  const { q } = req.query;
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 20);

  const nilai = [req.user.id_user];
  const syarat = ['a.user_id = $1'];
  if (q) {
    nilai.push(polaCari(q));
    const k = `$${nilai.length}`;
    syarat.push(`(a.title ILIKE ${k} OR a.user_prompt ILIKE ${k} OR a.ai_answer ILIKE ${k})`);
  }
  const where = `WHERE ${syarat.join(' AND ')}`;

  const jumlah = await pool.query(`SELECT count(*)::int AS total FROM ai_discussions a ${where}`, nilai);
  nilai.push(limit, (page - 1) * limit);
  const { rows } = await pool.query(
    `SELECT ${KOLOM} FROM ${SUMBER} ${where}
      ORDER BY a.created_at DESC, a.id_discussion DESC
      LIMIT $${nilai.length - 1} OFFSET $${nilai.length}`,
    nilai
  );
  return sukses(res, 200, 'Riwayat Alya AI berhasil dimuat', rows.map(formatKartu), {
    page,
    limit,
    total: jumlah.rows[0].total,
  });
}

// GET /api/ai/discussions/:id (REQ-52, REQ-54)
async function detail(req, res) {
  const baris = await ambilMilikSendiri(req, res);
  if (!baris) return undefined;
  return sukses(res, 200, 'Detail riwayat berhasil dimuat', formatDetail(baris));
}

// PUT /api/ai/discussions/:id (REQ-53): hanya title dan personal_note. Pertanyaan dan jawaban tidak bisa diubah.
async function ubah(req, res) {
  const baris = await ambilMilikSendiri(req, res);
  if (!baris) return undefined;
  await pool.query('UPDATE ai_discussions SET title = $1, personal_note = $2 WHERE id_discussion = $3', [
    req.body.title,
    kosongJadiNull(req.body.personal_note),
    baris.id_discussion,
  ]);
  return sukses(res, 200, 'Riwayat berhasil diperbarui', formatDetail(await ambilBaris(baris.id_discussion)));
}

// DELETE /api/ai/discussions/:id (REQ-53, REQ-54)
async function hapus(req, res) {
  const baris = await ambilMilikSendiri(req, res);
  if (!baris) return undefined;
  await pool.query('DELETE FROM ai_discussions WHERE id_discussion = $1', [baris.id_discussion]);
  return sukses(res, 200, 'Riwayat berhasil dihapus');
}

module.exports = { muatKonteks, tanya, daftar, detail, ubah, hapus };
