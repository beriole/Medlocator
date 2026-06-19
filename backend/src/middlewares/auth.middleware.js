import { verifyAccessToken } from '../utils/jwt.js';
import { prisma } from '../config/database.js';

// Vérifie le JWT (header Authorization: Bearer <token>), charge l'utilisateur
// et l'attache à req.user. Rejette les comptes bloqués ou supprimés.
export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Authentification requise' });

    const payload = verifyAccessToken(token);
    const user = await prisma.utilisateur.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true,
        role: true,
        etat: true,
        deletedAt: true,
        operateur: { select: { etablissementId: true, valide: true } },
      },
    });

    if (!user || user.deletedAt) return res.status(401).json({ error: 'Compte introuvable' });
    if (user.etat === 'bloque') return res.status(403).json({ error: 'Compte bloqué' });

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }
}
