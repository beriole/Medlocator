import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createEtablissementSchema, updateEtablissementSchema } from '../schemas/hopital.schema.js';
import {
  list,
  detail,
  services,
  carte,
  adminList,
  create,
  update,
  remove,
} from '../controllers/etablissements.controller.js';

const router = Router();

// Admin (placé avant /:id pour éviter la collision de route).
router.get('/admin/all', authenticate, requireRole('admin'), adminList);
router.post('/', authenticate, requireRole('admin'), validate(createEtablissementSchema), create);
router.put('/:id', authenticate, requireRole('admin'), validate(updateEtablissementSchema), update);
router.delete('/:id', authenticate, requireRole('admin'), remove);

// Public.
router.get('/carte', carte);
router.get('/', list);
router.get('/:id', detail);
router.get('/:id/services', services);

export default router;
