import { prisma } from '../config/database.js';
import { notifier } from '../services/notification.service.js';

const demandeInclude = {
  service: { select: { id: true, nom: true, etablissementId: true } },
  patient: { select: { utilisateur: { select: { id: true, nom: true, prenom: true, telephone: true } } } },
};

// POST /api/demandes (patient)
export async function create(req, res, next) {
  try {
    const demande = await prisma.demande.create({
      data: { patientId: req.user.id, ...req.body },
      include: demandeInclude,
    });
    res.status(201).json({ demande });
  } catch (err) {
    next(err);
  }
}

// GET /api/demandes (patient → les siennes ; opérateur → son établissement)
export async function list(req, res, next) {
  try {
    let where;
    if (req.user.role === 'operateur') {
      const etabId = req.user.operateur?.etablissementId;
      where = { OR: [{ operateurId: req.user.id }, { service: { etablissementId: etabId } }] };
    } else {
      where = { patientId: req.user.id };
    }
    const demandes = await prisma.demande.findMany({ where, include: demandeInclude, orderBy: { createdAt: 'desc' } });
    res.json({ demandes });
  } catch (err) {
    next(err);
  }
}

// PUT /api/demandes/:id (opérateur valide/rejette) → notifie le patient
export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.demande.findUnique({ where: { id }, include: { service: true } });
    if (!existing) return res.status(404).json({ error: 'Demande introuvable' });

    const etabId = req.user.operateur?.etablissementId;
    const concerne = existing.operateurId === req.user.id || existing.service?.etablissementId === etabId;
    if (req.user.role !== 'admin' && !concerne) return res.status(403).json({ error: 'Accès refusé' });

    const demande = await prisma.demande.update({
      where: { id },
      data: { statut: req.body.statut, operateurId: req.user.role === 'operateur' ? req.user.id : existing.operateurId },
      include: demandeInclude,
    });

    const labels = { en_cours: 'prise en charge', validee: 'validée', rejetee: 'rejetée' };
    await notifier(demande.patientId, {
      type: 'demande',
      message: `Votre demande « ${demande.objet} » a été ${labels[demande.statut]}.`,
      data: { demandeId: demande.id, statut: demande.statut },
    });

    res.json({ demande });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/demandes/:id (patient propriétaire)
export async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.demande.findUnique({ where: { id } });
    if (!existing || existing.patientId !== req.user.id) return res.status(404).json({ error: 'Demande introuvable' });
    await prisma.demande.delete({ where: { id } });
    res.json({ message: 'Demande supprimée' });
  } catch (err) {
    next(err);
  }
}
