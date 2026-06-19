import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRole, requireOperateurValide } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createAnnonceSchema, updateAnnonceSchema, boostSchema } from '../schemas/business.schema.js';
import { listPublic, listMine, create, update, remove, boost } from '../controllers/annonces.controller.js';

const router = Router();
const guard = [authenticate, requireRole('operateur', 'admin'), requireOperateurValide];

router.get('/', listPublic); // public
router.get('/mine', ...guard, listMine);
router.post('/', ...guard, validate(createAnnonceSchema), create);
router.put('/:id', ...guard, validate(updateAnnonceSchema), update);
router.delete('/:id', ...guard, remove);
router.post('/:id/boost', ...guard, validate(boostSchema), boost);

export default router;
