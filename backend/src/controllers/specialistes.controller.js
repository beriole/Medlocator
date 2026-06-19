import { prisma } from '../config/database.js';
import { assertGestion } from '../utils/ownership.js';
import { pushStatutSpecialiste } from '../services/disponibilite.service.js';

// GET /api/specialistes?etablissementId=&specialite=&statut=&q= (public)
export async function list(req, res, next) {
  try {
    const { etablissementId, specialite, statut, q } = req.query;
    const specialistes = await prisma.specialiste.findMany({
      where: {
        deletedAt: null,
        ...(etablissementId ? { etablissementId: Number(etablissementId) } : {}),
        ...(specialite ? { specialite: { contains: specialite } } : {}),
        ...(statut ? { statut } : {}),
        ...(q ? { OR: [{ nom: { contains: q } }, { prenom: { contains: q } }, { specialite: { contains: q } }] } : {}),
      },
      include: { etablissement: { select: { id: true, nom: true, quartier: true } } },
      orderBy: { nom: 'asc' },
    });
    res.json({ specialistes });
  } catch (err) {
    next(err);
  }
}

// POST /api/specialistes (opérateur / admin)
export async function create(req, res, next) {
  try {
    const data = { ...req.body };
    if (data.email === '') delete data.email;
    assertGestion(req.user, data.etablissementId);
    const specialiste = await prisma.specialiste.create({ data });
    res.status(201).json({ specialiste });
  } catch (err) {
    next(err);
  }
}

// PUT /api/specialistes/:id (opérateur propriétaire / admin)
export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.specialiste.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) return res.status(404).json({ error: 'Spécialiste introuvable' });
    assertGestion(req.user, existing.etablissementId);

    const data = { ...req.body };
    if (data.email === '') delete data.email;
    const specialiste = await prisma.specialiste.update({ where: { id }, data });
    res.json({ specialiste });
  } catch (err) {
    next(err);
  }
}

// PUT /api/specialistes/:id/statut — change la disponibilité (temps réel).
export async function setStatut(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.specialiste.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) return res.status(404).json({ error: 'Spécialiste introuvable' });
    assertGestion(req.user, existing.etablissementId);

    const specialiste = await prisma.specialiste.update({ where: { id }, data: { statut: req.body.statut } });
    await pushStatutSpecialiste(specialiste);
    res.json({ specialiste });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/specialistes/:id — soft delete.
export async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.specialiste.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) return res.status(404).json({ error: 'Spécialiste introuvable' });
    assertGestion(req.user, existing.etablissementId);

    await prisma.specialiste.update({ where: { id }, data: { deletedAt: new Date() } });
    res.json({ message: 'Spécialiste désactivé' });
  } catch (err) {
    next(err);
  }
}
