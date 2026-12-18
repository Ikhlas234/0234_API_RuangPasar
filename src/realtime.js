// Kanal WebSocket /ws untuk pembaruan konten real-time (SRS 3.8, 4.4, 5.3), memakai pustaka ws
// pada server Express yang sama (REQ-75). Pesan hanya dikirim dari server ke klien.
const { WebSocketServer } = require('ws');
const { periksaToken } = require('./utils/token');

// REQ-79: ping setiap 30 detik; koneksi yang tidak membalas dalam 60 detik ditutup.
const JEDA_PING_MS = 30 * 1000;

let wss = null;

// Menolak handshake dengan kode HTTP biasa, sebelum koneksi WebSocket dibuka.
function tolak(socket, kode, teks) {
  socket.write(`HTTP/1.1 ${kode} ${teks}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
  socket.destroy();
}

function pasangWebSocket(server) {
  wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (req, socket, head) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname !== '/ws') return tolak(socket, 404, 'Not Found');

    // REQ-75: access token JWT dari header Authorization. Tidak valid atau kedaluwarsa: 401.
    const [skema, token] = (req.headers.authorization || '').split(' ');
    try {
      if (skema !== 'Bearer' || !token) throw new Error('tanpa token');
      periksaToken(token, 'access');
    } catch (err) {
      return tolak(socket, 401, 'Unauthorized');
    }

    return wss.handleUpgrade(req, socket, head, (ws) => {
      ws.masihHidup = true;
      ws.on('pong', () => {
        ws.masihHidup = true;
      });
      // SRS 5.3: pesan dari klien diabaikan, jadi kanal ini tidak bisa dipakai untuk mengubah data.
      ws.on('message', () => {});
      ws.on('error', () => {});
    });
  });

  // Setiap 30 detik: koneksi yang tidak membalas ping sebelumnya ditutup, sisanya di-ping lagi.
  // Jadi koneksi yang diam ditutup paling lambat 60 detik setelah balasan terakhirnya.
  const pewaktu = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.masihHidup) {
        ws.terminate();
      } else {
        ws.masihHidup = false;
        ws.ping();
      }
    }
  }, JEDA_PING_MS);
  server.on('close', () => clearInterval(pewaktu));
}

// REQ-76: event {event, data, at} ke semua klien yang tersambung.
function siarkan(event, data) {
  if (!wss) return;
  const pesan = JSON.stringify({ event, data, at: new Date().toISOString() });
  for (const ws of wss.clients) {
    if (ws.readyState === ws.OPEN) ws.send(pesan);
  }
}

// REQ-76: ringkasan kartu tanpa data pribadi pengguna (tanpa penulis, tanpa status bookmark).
function ringkasanBerita(b) {
  return {
    id: b.id_news,
    title: b.title,
    category: b.category,
    summary: b.summary,
    image_url: b.image_url,
    read_minutes: b.read_minutes,
    is_featured: b.is_featured,
    created_at: b.created_at,
  };
}

function ringkasanJurnal(j) {
  return {
    id: j.id_journal,
    title: j.title,
    category: j.category,
    summary: j.summary,
    cover_image_url: j.cover_image_url,
    read_minutes: j.read_minutes,
    is_featured: j.is_featured,
    created_at: j.created_at,
  };
}

module.exports = { pasangWebSocket, siarkan, ringkasanBerita, ringkasanJurnal };
