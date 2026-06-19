import { prisma } from '../config/database.js';

const userSelect = {
  id: true,
  nom: true,
  prenom: true,
  email: true,
  role: true,
  etat: true,
  telephone: true,
  createdAt: true,
  operateur: { select: { etablissementId: true, valide: true, poste: true } },
};

// GET /api/admin/users?role=&etat=&q=
export async function listUsers(req, res, next) {
  try {
    const { role, etat, q } = req.query;
    const users = await prisma.utilisateur.findMany({
      where: {
        deletedAt: null,
        ...(role ? { role } : {}),
        ...(etat ? { etat } : {}),
        ...(q ? { OR: [{ nom: { contains: q } }, { email: { contains: q } }] } : {}),
      },
      select: userSelect,
      orderBy: { createdAt: 'desc' },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

// PUT /api/admin/users/:id/etat  body: { etat: 'actif'|'inactif'|'bloque' }
export async function setUserEtat(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { etat } = req.body;
    if (!['actif', 'inactif', 'bloque'].includes(etat)) {
      return res.status(400).json({ error: 'État invalide' });
    }
    if (id === req.user.id) return res.status(400).json({ error: 'Action interdite sur votre propre compte' });

    const user = await prisma.utilisateur.update({
      where: { id },
      data: { etat },
      select: userSelect,
    });
    res.json({ user });
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Utilisateur introuvable' });
    next(err);
  }
}

// GET /api/admin/operateurs/pending — opérateurs en attente de validation.
export async function pendingOperateurs(req, res, next) {
  try {
    const users = await prisma.utilisateur.findMany({
      where: { role: 'operateur', deletedAt: null, operateur: { valide: false } },
      select: { ...userSelect, operateur: { select: { etablissementId: true, valide: true, poste: true } } },
      orderBy: { createdAt: 'asc' },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

// PUT /api/admin/operateurs/:id/valider — active le compte opérateur.
export async function validerOperateur(req, res, next) {
  try {
    const id = Number(req.params.id);
    const op = await prisma.operateurSante.findUnique({ where: { id } });
    if (!op) return res.status(404).json({ error: 'Opérateur introuvable' });

    await prisma.$transaction([
      prisma.operateurSante.update({ where: { id }, data: { valide: true, dateValidation: new Date() } }),
      prisma.utilisateur.update({ where: { id }, data: { etat: 'actif' } }),
    ]);

    const user = await prisma.utilisateur.findUnique({ where: { id }, select: userSelect });
    res.json({ message: 'Opérateur validé et activé', user });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/admin/users/:id — soft delete.
export async function deleteUser(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (id === req.user.id) return res.status(400).json({ error: 'Vous ne pouvez pas supprimer votre propre compte' });
    await prisma.utilisateur.update({
      where: { id },
      data: { deletedAt: new Date(), etat: 'inactif' },
    });
    res.json({ message: 'Compte supprimé' });
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Utilisateur introuvable' });
    next(err);
  }
}
