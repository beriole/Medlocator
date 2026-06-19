import { prisma } from '../config/database.js';
import { getIO } from '../config/socket.js';

// Déduit le statut global d'un service à partir des lits.
function deriveStatut(litsDisponibles, litsTotal) {
  if (litsTotal === 0) return 'ferme';
  if (litsDisponibles === 0) return 'surcharge';
  return 'ouvert';
}

// Met à jour la disponibilité d'un service, historise le changement,
// et POUSSE l'événement en temps réel à la room de l'établissement.
export async function mettreAJourDisponibilite(serviceId, { litsDisponibles, litsOccupes, litsMaintenance }) {
  const current = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!current) {
    const err = new Error('Service introuvable');
    err.status = 404;
    throw err;
  }

  const litsTotal = litsDisponibles + litsOccupes + litsMaintenance;
  const statutService = deriveStatut(litsDisponibles, litsTotal);

  const service = await prisma.service.update({
    where: { id: serviceId },
    data: { litsDisponibles, litsOccupes, litsMaintenance, litsTotal, statutService, derniereMaj: new Date() },
  });

  // Historique (trace des changements de disponibilité).
  await prisma.disponibiliteHistorique.create({
    data: { serviceId, litsDisponibles, litsOccupes, litsMaintenance },
  });

  // Push temps réel vers tous les clients abonnés à cet établissement.
  const io = getIO();
  const room = `etablissement:${service.etablissementId}`;
  io.to(room).emit('disponibilite:update', {
    service_id: service.id,
    etablissement_id: service.etablissementId,
    nom: service.nom,
    lits_disponibles: service.litsDisponibles,
    lits_total: service.litsTotal,
    statut: service.statutService,
    derniere_maj: service.derniereMaj,
  });

  // Alerte de saturation diffusée plus largement.
  if (statutService === 'surcharge') {
    io.emit('alerte:saturation', { etablissement_id: service.etablissementId, service: service.nom });
  }

  return service;
}

// Push du changement de statut d'un spécialiste.
export async function pushStatutSpecialiste(specialiste) {
  getIO()
    .to(`etablissement:${specialiste.etablissementId}`)
    .emit('specialiste:statut', { specialiste_id: specialiste.id, statut: specialiste.statut });
}
