// Titik masuk backend RuangPasar: Express 4 di port 3000 dengan base URL /api.
// 30 endpoint SRS dipasang ke apiRouter, ditambah kanal WebSocket /ws (SRS 3.8).
const express = require('express');
const helmet = require('helmet');
const { cekKoneksi } = require('./config/db');
const { gagal } = require('./utils/respon');
const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const newsRoutes = require('./routes/news');
const journalsRoutes = require('./routes/journals');
const bookmarksRoutes = require('./routes/bookmarks');
const dashboardRoutes = require('./routes/dashboard');
const aiRoutes = require('./routes/ai');
const { pasangWebSocket } = require('./realtime');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(express.json());

const apiRouter = express.Router();
apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', usersRoutes);
apiRouter.use('/news', newsRoutes);
apiRouter.use('/journals', journalsRoutes);
apiRouter.use('/bookmarks', bookmarksRoutes);
apiRouter.use('/dashboard', dashboardRoutes);
apiRouter.use('/ai', aiRoutes);
app.use('/api', apiRouter);

// Alamat yang tidak ada dibalas 404 dengan amplop respons yang sama (SRS 4.4).
app.use((req, res) => gagal(res, 404, 'Endpoint tidak ditemukan'));

// Penangan error terakhir: detail error hanya dicatat di terminal, tidak dikirim ke aplikasi.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return gagal(res, 400, 'Format JSON tidak valid');
  }
  console.error(err);
  return gagal(res, 500, 'Terjadi kesalahan pada server');
});

const server = app.listen(PORT, async () => {
  console.log(`Server RuangPasar berjalan di http://localhost:${PORT}/api`);
  try {
    const info = await cekKoneksi();
    console.log(`Tersambung ke database ${info.db} (PostgreSQL ${info.versi})`);
  } catch (err) {
    console.error(`Gagal tersambung ke database: ${err.message}`);
  }
});

// SRS 3.8: kanal WebSocket /ws pada server yang sama (ws://{host}:3000/ws).
pasangWebSocket(server);
