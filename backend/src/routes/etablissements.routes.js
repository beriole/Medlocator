import { Router } from 'express';
import { prisma } from '../config/database.js';

const router = Router();

// GET /api/etablissements — liste publique (version minimale Phase 1 :
// sert au choix d'établissement lors de l'inscription opérateur).
// La version complète (détails, services, proximité) arrive en Phase 2/4.
router.get('/', async (req, res, next) => {
  try {
    const etablissements = await prisma.etablissement.findMany({
      where: { etat: 'actif' },
      select: { id: true, nom: true, type: true, quartier: true },
      orderBy: { nom: 'asc' },
    });
    res.json({ etablissements });
  } catch (err) {
    next(err);
  }
});

export default router;
