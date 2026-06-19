import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { initierPaiementSchema } from '../schemas/business.schema.js';
import { initier, webhook, verifier, list } from '../controllers/paiement.controller.js';

const router = Router();

router.post('/webhook', webhook); // public (callback Fapshi)
router.get('/', authenticate, list);
router.post('/initier', authenticate, validate(initierPaiementSchema), initier);
router.get('/:id/verifier', authenticate, verifier);

export default router;
