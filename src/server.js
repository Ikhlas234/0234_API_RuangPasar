// Titik masuk backend RuangPasar: Express 4 di port 3000 dengan base URL /api.
// Endpoint (30 endpoint SRS) dipasang ke apiRouter pada tahap-tahap berikutnya.
const express = require('express');
const helmet = require('helmet');
const { cekKoneksi } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(express.json());

const apiRouter = express.Router();
app.use('/api', apiRouter);

app.listen(PORT, async () => {
  console.log(`Server RuangPasar berjalan di http://localhost:${PORT}/api`);
  try {
    const info = await cekKoneksi();
    console.log(`Tersambung ke database ${info.db} (PostgreSQL ${info.versi})`);
  } catch (err) {
    console.error(`Gagal tersambung ke database: ${err.message}`);
  }
});
