import bcrypt from 'bcryptjs';
import { prisma } from '../config/database.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  refreshExpiryDate,
} from '../utils/jwt.js';

// Sérialise un utilisateur pour le client (jamais le hash du mot de passe).
function publicUser(u) {
  return {
    id: u.id,
    nom: u.nom,
    prenom: u.prenom,
    email: u.email,
    role: u.role,
    etat: u.etat,
    telephone: u.telephone,
    etablissementId: u.operateur?.etablissementId ?? null,
    operateurValide: u.operateur?.valide ?? null,
  };
}

// Crée un refresh token (jwt) et stocke sa version hachée en BDD.
async function issueRefreshToken(userId) {
  const token = signRefreshToken({ id: userId });
  await prisma.refreshToken.create({
    data: { utilisateurId: userId, tokenHash: hashToken(token), expiresAt: refreshExpiryDate() },
  });
  return token;
}

// POST /api/auth/register
export async function register(req, res, next) {
  try {
    const { nom, prenom, email, password, telephone, role, etablissementId, poste } = req.body;

    const existing = await prisma.utilisateur.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Cet email est déjà utilisé' });

    if (role === 'operateur') {
      const etab = await prisma.etablissement.findUnique({ where: { id: etablissementId } });
      if (!etab) return res.status(400).json({ error: 'Établissement introuvable' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Le patient est actif d'emblée ; l'opérateur reste inactif jusqu'à
    // validation par un admin (etat=inactif, operateur.valide=false).
    const etat = role === 'patient' ? 'actif' : 'inactif';

    const user = await prisma.utilisateur.create({
      data: {
        nom,
        prenom,
        email,
        passwordHash,
        telephone,
        role,
        etat,
        ...(role === 'patient'
          ? { patient: { create: {} } }
          : { operateur: { create: { etablissementId, poste, valide: false } } }),
      },
      include: { operateur: true },
    });

    // Un opérateur non validé ne reçoit pas encore de session.
    if (role === 'operateur') {
      return res.status(201).json({
        message: 'Inscription enregistrée. Votre compte opérateur sera activé après validation par un administrateur.',
        user: publicUser(user),
      });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = await issueRefreshToken(user.id);
    res.status(201).json({ user: publicUser(user), accessToken, refreshToken });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await prisma.utilisateur.findUnique({
      where: { email },
      include: { operateur: true },
    });

    // Message générique pour ne pas révéler l'existence du compte.
    if (!user || user.deletedAt) return res.status(401).json({ error: 'Identifiants invalides' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Identifiants invalides' });

    if (user.etat === 'bloque') return res.status(403).json({ error: 'Compte bloqué' });
    if (user.etat === 'inactif') {
      return res.status(403).json({ error: 'Compte inactif — en attente de validation par un administrateur' });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = await issueRefreshToken(user.id);
    res.json({ user: publicUser(user), accessToken, refreshToken });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/refresh — échange un refresh token valide contre un nouvel access token.
export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      return res.status(401).json({ error: 'Refresh token invalide ou expiré' });
    }

    const stored = await prisma.refreshToken.findFirst({
      where: { utilisateurId: payload.sub, tokenHash: hashToken(refreshToken), revoked: false },
    });
    if (!stored || stored.expiresAt < new Date()) {
      return res.status(401).json({ error: 'Session expirée, reconnexion nécessaire' });
    }

    const user = await prisma.utilisateur.findUnique({
      where: { id: payload.sub },
      include: { operateur: true },
    });
    if (!user || user.deletedAt || user.etat === 'bloque') {
      return res.status(401).json({ error: 'Compte indisponible' });
    }

    // Rotation : on révoque l'ancien et on en émet un nouveau.
    await prisma.refreshToken.update({ where: { id: stored.id }, data: { revoked: true } });
    const accessToken = signAccessToken(user);
    const newRefresh = await issueRefreshToken(user.id);
    res.json({ accessToken, refreshToken: newRefresh });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/logout — révoque le refresh token fourni.
export async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(refreshToken) },
        data: { revoked: true },
      });
    }
    res.json({ message: 'Déconnexion effectuée' });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me — profil de l'utilisateur authentifié.
export async function me(req, res, next) {
  try {
    const user = await prisma.utilisateur.findUnique({
      where: { id: req.user.id },
      include: { operateur: true },
    });
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
}
