import { prisma } from '../config/database.js';

const auteur = { patient: { select: { utilisateur: { select: { nom: true, prenom: true } } } } };

// GET /api/commentaires?etablissementId=&serviceId=&specialisteId= (public, visibles)
export async function listPublic(req, res, next) {
  try {
    const { etablissementId, serviceId, specialisteId } = req.query;
    const commentaires = await prisma.commentaire.findMany({
      where: {
        visible: true,
        ...(etablissementId ? { etablissementId: Number(etablissementId) } : {}),
        ...(serviceId ? { serviceId: Number(serviceId) } : {}),
        ...(specialisteId ? { specialisteId: Number(specialisteId) } : {}),
      },
      include: auteur,
      orderBy: { createdAt: 'desc' },
    });
    res.json({ commentaires });
  } catch (err) {
    next(err);
  }
}

// GET /api/commentaires/mine (patient)
export async function listMine(req, res, next) {
  try {
    const commentaires = await prisma.commentaire.findMany({
      where: { patientId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ commentaires });
  } catch (err) {
    next(err);
  }
}

// POST /api/commentaires (patient) — visible=false jusqu'à modération admin.
export async function create(req, res, next) {
  try {
    const commentaire = await prisma.commentaire.create({
      data: { patientId: req.user.id, ...req.body },
    });
    res.status(201).json({
      commentaire,
      message: 'Avis enregistré. Il sera visible après modération.',
    });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/commentaires/:id (patient propriétaire)
export async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.commentaire.findUnique({ where: { id } });
    if (!existing || existing.patientId !== req.user.id) return res.status(404).json({ error: 'Avis introuvable' });
    await prisma.commentaire.delete({ where: { id } });
    res.json({ message: 'Avis supprimé' });
  } catch (err) {
    next(err);
  }
}
