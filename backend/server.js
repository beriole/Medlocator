import 'dotenv/config';
import http from 'http';

import app from './src/app.js';
import { connectDatabase, disconnectDatabase } from './src/config/database.js';
import { initSocket } from './src/config/socket.js';

const PORT = process.env.PORT || 5000;

const httpServer = http.createServer(app);
initSocket(httpServer);

async function start() {
  try {
    await connectDatabase();
    httpServer.listen(PORT, () => {
      console.log(`🚀 MedLocator API en écoute sur http://localhost:${PORT}`);
      console.log(`   Health: http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('Échec du démarrage du serveur :', err);
    process.exit(1);
  }
}

// Arrêt propre.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    console.log(`\n${signal} reçu — arrêt en cours…`);
    await disconnectDatabase();
    httpServer.close(() => process.exit(0));
  });
}

start();
