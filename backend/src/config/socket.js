import { Server } from 'socket.io';

let io = null;

// Initialise Socket.io (adaptateur in-memory — pas de Redis).
export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    // Un client (patient) rejoint la "room" d'un établissement pour
    // recevoir les mises à jour de disponibilité en temps réel.
    socket.on('join:etablissement', ({ etablissement_id }) => {
      if (etablissement_id != null) socket.join(`etablissement:${etablissement_id}`);
    });

    socket.on('leave:etablissement', ({ etablissement_id }) => {
      if (etablissement_id != null) socket.leave(`etablissement:${etablissement_id}`);
    });

    // Room personnelle pour les notifications ciblées (RDV, demandes…).
    socket.on('join:user', ({ utilisateur_id }) => {
      if (utilisateur_id != null) socket.join(`user:${utilisateur_id}`);
    });
  });

  return io;
}

// Accès à l'instance io depuis les services métier.
export function getIO() {
  if (!io) throw new Error('Socket.io non initialisé — appelez initSocket() d’abord.');
  return io;
}
