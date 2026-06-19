import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRole, requireOperateurValide } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createDemandeSchema, updateDemandeSchema } from '../schemas/interaction.schema.js';
import { create, list, update, remove } from '../controllers/demandes.controller.js';

const router = Router();

router.get('/', authenticate, list);
router.post('/', authenticate, requireRole('patient'), validate(createDemandeSchema), create);
router.delete('/:id', authenticate, requireRole('patient'), remove);
router.put(
  '/:id',
  authenticate,
  requireRole('operateur', 'admin'),
  requireOperateurValide,
  validate(updateDemandeSchema),
  update
);

export default router;
