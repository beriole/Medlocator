import { prisma } from '../config/database.js';
import { getIO } from '../config/socket.js';

// Crée une notification persistée et la pousse en temps réel à l'utilisateur
// (room `user:<id>`). Type libre (ex. 'rdv', 'demande').
export async function notifier(utilisateurId, { type, message, data = null }) {
  const notification = await prisma.notification.create({
    data: { utilisateurId, type, message, data },
  });
  try {
    getIO().to(`user:${utilisateurId}`).emit('notification:new', {
      id: notification.id,
      type,
      message,
      data,
      created_at: notification.createdAt,
    });
  } catch {
    /* socket non initialisé (tests) : la notification reste persistée */
  }
  return notification;
}
