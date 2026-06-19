import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { prisma } from '../config/database.js';

const router = Router();

// GET /api/notifications — mes notifications (récentes d'abord).
router.get('/', authenticate, async (req, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { utilisateurId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    const nonLues = notifications.filter((n) => !n.lu).length;
    res.json({ notifications, nonLues });
  } catch (err) {
    next(err);
  }
});

// PUT /api/notifications/:id/lu — marquer comme lue.
router.put('/:id/lu', authenticate, async (req, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { id: Number(req.params.id), utilisateurId: req.user.id },
      data: { lu: true },
    });
    res.json({ message: 'Notification lue' });
  } catch (err) {
    next(err);
  }
});

// PUT /api/notifications/lues — tout marquer comme lu.
router.put('/lues', authenticate, async (req, res, next) => {
  try {
    await prisma.notification.updateMany({ where: { utilisateurId: req.user.id, lu: false }, data: { lu: true } });
    res.json({ message: 'Toutes les notifications sont lues' });
  } catch (err) {
    next(err);
  }
});

export default router;
