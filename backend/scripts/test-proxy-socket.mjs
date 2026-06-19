// Vérifie que le WebSocket passe par le proxy Vite (port 5173).
import { io } from 'socket.io-client';

const socket = io('http://localhost:5173', { transports: ['websocket'] });
const t = setTimeout(() => { console.log('TIMEOUT — pas de connexion via 5173 ❌'); process.exit(1); }, 5000);
socket.on('connect', () => { clearTimeout(t); console.log('SOCKET via proxy 5173 : CONNECTÉ ✓ id=' + socket.id); socket.close(); process.exit(0); });
socket.on('connect_error', (e) => { clearTimeout(t); console.log('connect_error:', e.message); process.exit(1); });
