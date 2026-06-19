import { io } from 'socket.io-client';

// Connexion Socket.io unique (proxy Vite /socket.io → backend en dev).
let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io('/', { transports: ['websocket'], autoConnect: true });
  }
  return socket;
}
