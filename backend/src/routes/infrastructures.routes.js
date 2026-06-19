import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRole, requireOperateurValide } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createInfrastructureSchema, updateInfrastructureSchema } from '../schemas/hopital.schema.js';
import { create, update, remove } from '../controllers/infrastructure.controller.js';

const router = Router();

const guard = [authenticate, requireRole('operateur', 'admin'), requireOperateurValide];

router.post('/', ...guard, validate(createInfrastructureSchema), create);
router.put('/:id', ...guard, validate(updateInfrastructureSchema), update);
router.delete('/:id', ...guard, remove);

export default router;
