import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createCommentaireSchema } from '../schemas/interaction.schema.js';
import { listPublic, listMine, create, remove } from '../controllers/commentaires.controller.js';

const router = Router();

router.get('/', listPublic); // public
router.get('/mine', authenticate, requireRole('patient'), listMine);
router.post('/', authenticate, requireRole('patient'), validate(createCommentaireSchema), create);
router.delete('/:id', authenticate, requireRole('patient'), remove);

export default router;
