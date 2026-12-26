// Koneksi ke PostgreSQL 16 cloud (Neon) lewat connection pool pg.
// SRS 4.3 D: DATABASE_URL dibaca dari .env dan koneksi wajib memakai SSL.
const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL belum diisi di file .env');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: true,
  enableChannelBinding: true,
  // Membuka koneksi SSL ke cloud butuh 0,2–0,7 detik. Koneksi yang menganggur disimpan 60 detik (bawaan 10)
  // supaya layar berikutnya tetap terbuka dalam batas waktu SRS 5.1.
  idleTimeoutMillis: 60 * 1000,
  keepAlive: true,
});

// Koneksi yang sedang menganggur bisa diputus dari sisi database. Tanpa penangan ini server ikut mati;
// dengan penangan, pool cukup membuka koneksi baru pada query berikutnya.
pool.on('error', (err) => {
  console.error(`Koneksi database terputus: ${err.message}`);
});

// Dipakai saat server menyala untuk memastikan database bisa dihubungi.
async function cekKoneksi() {
  const { rows } = await pool.query(
    "SELECT current_database() AS db, current_setting('server_version') AS versi"
  );
  return rows[0];
}

module.exports = { pool, cekKoneksi };
