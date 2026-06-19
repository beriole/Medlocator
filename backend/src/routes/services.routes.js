import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRole, requireOperateurValide } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createServiceSchema, updateServiceSchema, disponibiliteSchema } from '../schemas/hopital.schema.js';
import { create, update, setDisponibilite, remove } from '../controllers/services.controller.js';
import { listForService } from '../controllers/infrastructure.controller.js';

const router = Router();

// Gestion réservée aux opérateurs validés (et admin).
const guard = [authenticate, requireRole('operateur', 'admin'), requireOperateurValide];

router.post('/', ...guard, validate(createServiceSchema), create);
router.put('/:id', ...guard, validate(updateServiceSchema), update);
router.put('/:id/disponibilite', ...guard, validate(disponibiliteSchema), setDisponibilite);
router.delete('/:id', ...guard, remove);

// Équipements d'un service (lecture publique).
router.get('/:serviceId/infrastructures', listForService);

export default router;
