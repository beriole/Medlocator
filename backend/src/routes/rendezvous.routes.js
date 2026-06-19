import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRole, requireOperateurValide } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createRendezvousSchema, statutRendezvousSchema } from '../schemas/interaction.schema.js';
import { create, list, setStatut, annuler } from '../controllers/rendezvous.controller.js';

const router = Router();

router.get('/', authenticate, list); // patient ou opérateur
router.post('/', authenticate, requireRole('patient'), validate(createRendezvousSchema), create);
router.put('/:id/annuler', authenticate, requireRole('patient'), annuler);
router.put(
  '/:id/statut',
  authenticate,
  requireRole('operateur', 'admin'),
  requireOperateurValide,
  validate(statutRendezvousSchema),
  setStatut
);

export default router;
