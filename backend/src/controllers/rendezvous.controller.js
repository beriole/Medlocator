import { prisma } from '../config/database.js';
import { assertGestion } from '../utils/ownership.js';
import { notifier } from '../services/notification.service.js';
import { getIO } from '../config/socket.js';

const rdvInclude = {
  specialiste: { select: { id: true, nom: true, prenom: true, specialite: true } },
  etablissement: { select: { id: true, nom: true, quartier: true } },
  patient: { select: { utilisateur: { select: { id: true, nom: true, prenom: true, telephone: true } } } },
};

// POST /api/rendezvous (patient)
export async function create(req, res, next) {
  try {
    const { specialisteId, objet, dateRdv, notes } = req.body;
    const specialiste = await prisma.specialiste.findUnique({ where: { id: specialisteId } });
    if (!specialiste || specialiste.deletedAt) return res.status(404).json({ error: 'Spécialiste introuvable' });

    const rdv = await prisma.rendezvous.create({
      data: {
        patientId: req.user.id,
        specialisteId,
        etablissementId: specialiste.etablissementId,
        objet,
        dateRdv,
        notes,
      },
      include: rdvInclude,
    });
    res.status(201).json({ rendezvous: rdv });
  } catch (err) {
    next(err);
  }
}

// GET /api/rendezvous (patient → les siens ; opérateur → son établissement)
export async function list(req, res, next) {
  try {
    const where =
      req.user.role === 'operateur'
        ? { etablissementId: req.user.operateur?.etablissementId }
        : { patientId: req.user.id };

    const rendezvous = await prisma.rendezvous.findMany({
      where,
      include: rdvInclude,
      orderBy: { dateRdv: 'desc' },
    });
    res.json({ rendezvous });
  } catch (err) {
    next(err);
  }
}

// PUT /api/rendezvous/:id/statut (opérateur) → notifie le patient
export async function setStatut(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.rendezvous.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Rendez-vous introuvable' });
    assertGestion(req.user, existing.etablissementId);

    const rdv = await prisma.rendezvous.update({ where: { id }, data: { statut: req.body.statut }, include: rdvInclude });

    const labels = { confirme: 'confirmé', annule: 'annulé', effectue: 'marqué comme effectué' };
    await notifier(rdv.patientId, {
      type: 'rdv',
      message: `Votre rendez-vous « ${rdv.objet} » a été ${labels[rdv.statut]}.`,
      data: { rendezvousId: rdv.id, statut: rdv.statut },
    });
    try {
      getIO().to(`user:${rdv.patientId}`).emit('rdv:confirme', { rdv_id: rdv.id, statut: rdv.statut });
    } catch { /* ignore */ }

    res.json({ rendezvous: rdv });
  } catch (err) {
    next(err);
  }
}

// PUT /api/rendezvous/:id/annuler (patient propriétaire)
export async function annuler(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.rendezvous.findUnique({ where: { id } });
    if (!existing || existing.patientId !== req.user.id) return res.status(404).json({ error: 'Rendez-vous introuvable' });

    const rdv = await prisma.rendezvous.update({ where: { id }, data: { statut: 'annule' }, include: rdvInclude });
    res.json({ rendezvous: rdv });
  } catch (err) {
    next(err);
  }
}
