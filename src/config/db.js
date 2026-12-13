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
});

// Dipakai saat server menyala untuk memastikan database bisa dihubungi.
async function cekKoneksi() {
  const { rows } = await pool.query(
    "SELECT current_database() AS db, current_setting('server_version') AS versi"
  );
  return rows[0];
}

module.exports = { pool, cekKoneksi };
