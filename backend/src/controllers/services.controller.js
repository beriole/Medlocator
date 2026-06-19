import { prisma } from '../config/database.js';
import { assertGestion } from '../utils/ownership.js';
import { mettreAJourDisponibilite } from '../services/disponibilite.service.js';

// POST /api/services (opérateur de l'établissement, ou admin)
export async function create(req, res, next) {
  try {
    const { etablissementId, litsDisponibles, litsOccupes, litsMaintenance, ...rest } = req.body;
    assertGestion(req.user, etablissementId);

    const litsTotal = (litsDisponibles || 0) + (litsOccupes || 0) + (litsMaintenance || 0);
    const service = await prisma.service.create({
      data: {
        etablissementId,
        ...rest,
        litsDisponibles,
        litsOccupes,
        litsMaintenance,
        litsTotal,
        derniereMaj: new Date(),
      },
    });
    res.status(201).json({ service });
  } catch (err) {
    next(err);
  }
}

// PUT /api/services/:id (opérateur propriétaire / admin)
export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Service introuvable' });
    assertGestion(req.user, existing.etablissementId);

    const service = await prisma.service.update({ where: { id }, data: req.body });
    res.json({ service });
  } catch (err) {
    next(err);
  }
}

// PUT /api/services/:id/disponibilite — geste central temps réel.
export async function setDisponibilite(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Service introuvable' });
    assertGestion(req.user, existing.etablissementId);

    const service = await mettreAJourDisponibilite(id, req.body);
    res.json({ service });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/services/:id (opérateur propriétaire / admin)
export async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Service introuvable' });
    assertGestion(req.user, existing.etablissementId);

    await prisma.service.delete({ where: { id } });
    res.json({ message: 'Service supprimé' });
  } catch (err) {
    next(err);
  }
}
