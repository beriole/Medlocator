import { prisma } from '../config/database.js';

// GET /api/etablissements — liste publique (filtres q, type, quartier).
export async function list(req, res, next) {
  try {
    const { q, type, quartier } = req.query;
    const etablissements = await prisma.etablissement.findMany({
      where: {
        etat: 'actif',
        ...(type ? { type } : {}),
        ...(quartier ? { quartier: { contains: quartier } } : {}),
        ...(q ? { nom: { contains: q } } : {}),
      },
      select: {
        id: true,
        nom: true,
        type: true,
        quartier: true,
        adresse: true,
        latitude: true,
        longitude: true,
        _count: { select: { services: true, specialistes: true } },
      },
      orderBy: { nom: 'asc' },
    });
    res.json({ etablissements });
  } catch (err) {
    next(err);
  }
}

// GET /api/etablissements/:id — détail + services + spécialistes.
export async function detail(req, res, next) {
  try {
    const id = Number(req.params.id);
    const etablissement = await prisma.etablissement.findUnique({
      where: { id },
      include: {
        services: { orderBy: { nom: 'asc' } },
        specialistes: { where: { deletedAt: null }, orderBy: { nom: 'asc' } },
      },
    });
    if (!etablissement) return res.status(404).json({ error: 'Établissement introuvable' });
    res.json({ etablissement });
  } catch (err) {
    next(err);
  }
}

// GET /api/etablissements/:id/services — services + disponibilité (public).
export async function services(req, res, next) {
  try {
    const id = Number(req.params.id);
    const services = await prisma.service.findMany({
      where: { etablissementId: id },
      orderBy: { nom: 'asc' },
    });
    res.json({ services });
  } catch (err) {
    next(err);
  }
}

// ── Admin CRUD ───────────────────────────────────────────────

// GET /api/etablissements/admin/all — tous les établissements (admin, tous états).
export async function adminList(req, res, next) {
  try {
    const etablissements = await prisma.etablissement.findMany({
      include: { _count: { select: { services: true, specialistes: true, operateurs: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ etablissements });
  } catch (err) {
    next(err);
  }
}

// POST /api/etablissements (admin)
export async function create(req, res, next) {
  try {
    const data = { ...req.body };
    if (data.email === '') delete data.email;
    const etablissement = await prisma.etablissement.create({ data });
    res.status(201).json({ etablissement });
  } catch (err) {
    next(err);
  }
}

// PUT /api/etablissements/:id (admin)
export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const etablissement = await prisma.etablissement.update({ where: { id }, data: req.body });
    res.json({ etablissement });
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Établissement introuvable' });
    next(err);
  }
}

// DELETE /api/etablissements/:id (admin) — suspension (état) par sécurité.
export async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    await prisma.etablissement.update({ where: { id }, data: { etat: 'suspendu' } });
    res.json({ message: 'Établissement suspendu' });
  } catch (err) {
    if (err.code === 'P2025') return res.status(404).json({ error: 'Établissement introuvable' });
    next(err);
  }
}
