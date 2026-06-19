import { prisma } from '../config/database.js';
import { assertGestion } from '../utils/ownership.js';

// Récupère l'établissement parent d'un service (pour le contrôle de propriété).
async function etablissementDuService(serviceId) {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
    select: { etablissementId: true },
  });
  return service?.etablissementId ?? null;
}

// GET /api/services/:serviceId/infrastructures (public)
export async function listForService(req, res, next) {
  try {
    const serviceId = Number(req.params.serviceId);
    const infrastructures = await prisma.infrastructure.findMany({ where: { serviceId }, orderBy: { nom: 'asc' } });
    res.json({ infrastructures });
  } catch (err) {
    next(err);
  }
}

// POST /api/infrastructures (opérateur / admin)
export async function create(req, res, next) {
  try {
    const { serviceId } = req.body;
    const etabId = await etablissementDuService(serviceId);
    if (!etabId) return res.status(404).json({ error: 'Service introuvable' });
    assertGestion(req.user, etabId);

    const infrastructure = await prisma.infrastructure.create({ data: req.body });
    res.status(201).json({ infrastructure });
  } catch (err) {
    next(err);
  }
}

// PUT /api/infrastructures/:id (opérateur / admin)
export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.infrastructure.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Équipement introuvable' });
    const etabId = await etablissementDuService(existing.serviceId);
    assertGestion(req.user, etabId);

    const infrastructure = await prisma.infrastructure.update({ where: { id }, data: req.body });
    res.json({ infrastructure });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/infrastructures/:id (opérateur / admin)
export async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.infrastructure.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Équipement introuvable' });
    const etabId = await etablissementDuService(existing.serviceId);
    assertGestion(req.user, etabId);

    await prisma.infrastructure.delete({ where: { id } });
    res.json({ message: 'Équipement supprimé' });
  } catch (err) {
    next(err);
  }
}
