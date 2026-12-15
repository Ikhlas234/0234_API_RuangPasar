// Alat bantu yang dipakai bersama oleh Berita (3.2) dan Jurnal (3.3).

// REQ-23 dan REQ-32: read_minutes = pembulatan ke atas (jumlah kata isi / 200).
function hitungMenitBaca(content) {
  const kata = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(kata / 200));
}

// Tanda % dan _ punya arti khusus di ILIKE. Diberi tanda \ supaya dicari sebagai huruf biasa.
function polaCari(q) {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

// Kolom opsional yang tidak dikirim, null, atau teks kosong disimpan sebagai NULL.
function kosongJadiNull(v) {
  return v === undefined || v === null || v === '' ? null : v;
}

// REQ-15: tiga pilihan urutan. Nilai sort hanya memilih ORDER BY yang sudah ditulis di sini,
// jadi teks dari pengguna tidak pernah masuk ke query.
function urutan(sort, alias, kolomId) {
  const pilihan = {
    terbaru: `${alias}.created_at DESC, ${alias}.${kolomId} DESC`,
    terlama: `${alias}.created_at ASC, ${alias}.${kolomId} ASC`,
    tersingkat: `${alias}.read_minutes ASC, ${alias}.created_at DESC, ${alias}.${kolomId} DESC`,
  };
  return pilihan[sort];
}

const PILIHAN_SORT = ['terbaru', 'terlama', 'tersingkat'];

module.exports = { hitungMenitBaca, polaCari, kosongJadiNull, urutan, PILIHAN_SORT };
