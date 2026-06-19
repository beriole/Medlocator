import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import {
  listUsers,
  setUserEtat,
  pendingOperateurs,
  validerOperateur,
  deleteUser,
} from '../controllers/admin.controller.js';

const router = Router();

// Toutes les routes admin exigent un compte authentifié avec le rôle admin.
router.use(authenticate, requireRole('admin'));

router.get('/users', listUsers);
router.put('/users/:id/etat', setUserEtat);
router.delete('/users/:id', deleteUser);
router.get('/operateurs/pending', pendingOperateurs);
router.put('/operateurs/:id/valider', validerOperateur);

export default router;
