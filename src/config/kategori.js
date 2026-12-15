// Kode kategori dari SRS Tabel B.3.
// Kategori berita: kolom "Dipakai Pada" berisi Berita. Ketujuh kode ini juga dipakai sebagai minat
// pengguna (REQ-3: pilihan minat disamakan dengan 7 kategori berita).
const KATEGORI_BERITA = [
  'SAHAM_IDX',
  'KRIPTO_WEB3',
  'REKSADANA',
  'EKONOMI_MAKRO',
  'PERBANKAN',
  'REGULASI',
  'EDUKASI',
];

const KATEGORI_MINAT = KATEGORI_BERITA;

// Kategori jurnal: kolom "Dipakai Pada" berisi Jurnal, sama dengan chip tab Jurnal di SRS 3.3.1
// (Ekonomi Makro, Pasar Modal, Saham IDX, Kripto & Web3, Tech Global).
const KATEGORI_JURNAL = ['SAHAM_IDX', 'KRIPTO_WEB3', 'EKONOMI_MAKRO', 'PASAR_MODAL', 'TECH_GLOBAL'];

// REQ-32: edisi jurnal (sama dengan CHECK di Tabel B.1).
const EDISI_JURNAL = ['PAGI', 'SIANG', 'SORE'];

module.exports = { KATEGORI_BERITA, KATEGORI_MINAT, KATEGORI_JURNAL, EDISI_JURNAL };
