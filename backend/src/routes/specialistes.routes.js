import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRole, requireOperateurValide } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createSpecialisteSchema, updateSpecialisteSchema, statutSpecialisteSchema } from '../schemas/hopital.schema.js';
import { list, create, update, setStatut, remove } from '../controllers/specialistes.controller.js';

const router = Router();

const guard = [authenticate, requireRole('operateur', 'admin'), requireOperateurValide];

router.get('/', list); // public (recherche)
router.post('/', ...guard, validate(createSpecialisteSchema), create);
router.put('/:id', ...guard, validate(updateSpecialisteSchema), update);
router.put('/:id/statut', ...guard, validate(statutSpecialisteSchema), setStatut);
router.delete('/:id', ...guard, remove);

export default router;
