import { prisma } from '../config/database.js';
import { initiatePayment, paymentStatus, fapshiConfigure } from '../services/fapshi.service.js';
import { notifier } from '../services/notification.service.js';

const BOOST_JOURS = 7;

// Applique l'effet métier d'un paiement validé (boost annonce/compte).
async function appliquerEffet(paiement) {
  const expire = new Date(Date.now() + BOOST_JOURS * 24 * 60 * 60 * 1000);
  if (paiement.objetType === 'boost_annonce' && paiement.objetId) {
    await prisma.annonce.update({ where: { id: paiement.objetId }, data: { isBoostee: true, boostExpire: expire } });
  } else if (paiement.objetType === 'boost_compte') {
    await prisma.compte.updateMany({ where: { utilisateurId: paiement.utilisateurId }, data: { isBoosted: true, boostExpire: expire } });
  }
}

// Marque un paiement comme validé (idempotent) + effet + notification.
async function validerPaiement(paiement) {
  if (paiement.statut === 'valide') return paiement;
  const maj = await prisma.paiement.update({ where: { id: paiement.id }, data: { statut: 'valide' } });
  await appliquerEffet(maj);
  await notifier(maj.utilisateurId, {
    type: 'paiement',
    message: `Paiement de ${maj.montant} ${maj.devise} confirmé.`,
    data: { paiementId: maj.id, objetType: maj.objetType },
  });
  return maj;
}

// POST /api/paiements/initier  body: { objetType, objetId?, montant }
export async function initier(req, res, next) {
  try {
    const { objetType, objetId, montant } = req.body;

    const paiement = await prisma.paiement.create({
      data: {
        utilisateurId: req.user.id,
        objetType,
        objetId: objetId ?? null,
        montant,
        devise: 'XAF',
        moyenPaiement: 'fapshi',
        statut: 'en_attente',
      },
    });

    const init = await initiatePayment({
      amount: Math.round(Number(montant)),
      email: req.user.email,
      userId: String(req.user.id),
      externalId: String(paiement.id),
      message: `MedLocator — ${objetType}`,
      redirectUrl: `${process.env.FRONTEND_URL}/paiement/retour`,
    });

    await prisma.paiement.update({ where: { id: paiement.id }, data: { reference: init.transId } });

    // Sans clés Fapshi : on valide immédiatement (simulation) pour un flux complet.
    if (init.simulated) {
      const valide = await validerPaiement({ ...paiement, reference: init.transId });
      return res.json({ simulated: true, paiement: valide });
    }
    res.json({ simulated: false, link: init.link, reference: init.transId, paiementId: paiement.id });
  } catch (err) {
    next(err);
  }
}

// POST /api/paiements/webhook — callback Fapshi (public).
export async function webhook(req, res, next) {
  try {
    const { transId, status } = req.body || {};
    if (!transId) return res.status(400).json({ error: 'transId manquant' });
    const paiement = await prisma.paiement.findFirst({ where: { reference: transId } });
    if (!paiement) return res.status(404).json({ error: 'Paiement introuvable' });

    if (status === 'SUCCESSFUL') await validerPaiement(paiement);
    else if (['FAILED', 'EXPIRED'].includes(status)) await prisma.paiement.update({ where: { id: paiement.id }, data: { statut: 'echoue' } });

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
}

// GET /api/paiements/:id/verifier — re-synchronise le statut depuis Fapshi.
export async function verifier(req, res, next) {
  try {
    const id = Number(req.params.id);
    const paiement = await prisma.paiement.findFirst({ where: { id, utilisateurId: req.user.id } });
    if (!paiement) return res.status(404).json({ error: 'Paiement introuvable' });
    if (paiement.statut === 'valide') return res.json({ paiement });

    const st = await paymentStatus(paiement.reference);
    if (st.status === 'SUCCESSFUL') return res.json({ paiement: await validerPaiement(paiement) });
    res.json({ paiement, status: st.status });
  } catch (err) {
    next(err);
  }
}

// GET /api/paiements — mes transactions.
export async function list(req, res, next) {
  try {
    const paiements = await prisma.paiement.findMany({
      where: { utilisateurId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ paiements, fapshi: fapshiConfigure() ? 'reel' : 'simulation' });
  } catch (err) {
    next(err);
  }
}
