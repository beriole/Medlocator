import { io } from 'socket.io-client';

// Connexion Socket.io unique (proxy Vite /socket.io → backend en dev).
// On laisse le transport par défaut (polling → upgrade websocket) : plus
// robuste à travers un proxy que le websocket forcé.
let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io({
      path: '/socket.io',
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 800,
    });
  }
  return socket;
}
