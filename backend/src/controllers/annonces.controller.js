import { prisma } from '../config/database.js';
import { initiatePayment } from '../services/fapshi.service.js';

const PRIX_BOOST = 1000; // XAF

// L'opérateur (rôle) possède une seule fiche operateur_sante (id = user.id).
async function assertProprietaireAnnonce(user, annonceId) {
  const annonce = await prisma.annonce.findUnique({ where: { id: annonceId } });
  if (!annonce) return { error: 404 };
  if (user.role !== 'admin' && annonce.operateurId !== user.id) return { error: 403 };
  return { annonce };
}

// Désactive le boost expiré au vol.
function normaliser(a) {
  const boosted = a.isBoostee && a.boostExpire && new Date(a.boostExpire) > new Date();
  return { ...a, isBoostee: boosted };
}

// GET /api/annonces — annonces visibles, boostées en premier (public).
export async function listPublic(req, res, next) {
  try {
    const annonces = await prisma.annonce.findMany({
      where: { visible: true },
      include: { operateur: { select: { etablissement: { select: { nom: true } } } } },
      orderBy: [{ isBoostee: 'desc' }, { createdAt: 'desc' }],
    });
    res.json({ annonces: annonces.map(normaliser) });
  } catch (err) {
    next(err);
  }
}

// GET /api/annonces/mine — annonces de l'opérateur connecté.
export async function listMine(req, res, next) {
  try {
    const annonces = await prisma.annonce.findMany({ where: { operateurId: req.user.id }, orderBy: { createdAt: 'desc' } });
    res.json({ annonces: annonces.map(normaliser) });
  } catch (err) {
    next(err);
  }
}

// POST /api/annonces (opérateur)
export async function create(req, res, next) {
  try {
    const annonce = await prisma.annonce.create({ data: { operateurId: req.user.id, ...req.body } });
    res.status(201).json({ annonce });
  } catch (err) {
    next(err);
  }
}

// PUT /api/annonces/:id (opérateur propriétaire)
export async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { error } = await assertProprietaireAnnonce(req.user, id);
    if (error) return res.status(error).json({ error: error === 404 ? 'Annonce introuvable' : 'Accès refusé' });
    const annonce = await prisma.annonce.update({ where: { id }, data: req.body });
    res.json({ annonce });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/annonces/:id (opérateur propriétaire)
export async function remove(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { error } = await assertProprietaireAnnonce(req.user, id);
    if (error) return res.status(error).json({ error: error === 404 ? 'Annonce introuvable' : 'Accès refusé' });
    await prisma.annonce.delete({ where: { id } });
    res.json({ message: 'Annonce supprimée' });
  } catch (err) {
    next(err);
  }
}

// POST /api/annonces/:id/boost — initie le paiement du boost.
export async function boost(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { annonce, error } = await assertProprietaireAnnonce(req.user, id);
    if (error) return res.status(error).json({ error: error === 404 ? 'Annonce introuvable' : 'Accès refusé' });

    const paiement = await prisma.paiement.create({
      data: {
        utilisateurId: req.user.id,
        objetType: 'boost_annonce',
        objetId: annonce.id,
        montant: PRIX_BOOST,
        devise: 'XAF',
        moyenPaiement: 'fapshi',
        statut: 'en_attente',
      },
    });

    const init = await initiatePayment({
      amount: PRIX_BOOST,
      email: req.user.email,
      userId: String(req.user.id),
      externalId: String(paiement.id),
      message: `MedLocator — boost annonce #${annonce.id}`,
      redirectUrl: `${process.env.FRONTEND_URL}/operateur/annonces`,
    });
    await prisma.paiement.update({ where: { id: paiement.id }, data: { reference: init.transId } });

    if (init.simulated) {
      // Simulation : on applique le boost immédiatement.
      const expire = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await prisma.$transaction([
        prisma.paiement.update({ where: { id: paiement.id }, data: { statut: 'valide' } }),
        prisma.annonce.update({ where: { id: annonce.id }, data: { isBoostee: true, boostExpire: expire } }),
      ]);
      return res.json({ simulated: true, message: 'Annonce boostée (paiement simulé)' });
    }
    res.json({ simulated: false, link: init.link, paiementId: paiement.id, prix: PRIX_BOOST });
  } catch (err) {
    next(err);
  }
}
