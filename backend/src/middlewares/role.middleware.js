// Garde d'accès par rôle. À placer après authenticate.
// Ex : router.get('/admin/stats', authenticate, requireRole('admin'), handler)
export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentification requise' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Accès refusé : privilèges insuffisants' });
    }
    next();
  };

// Un opérateur doit être validé par un admin avant d'agir sur son établissement.
export const requireOperateurValide = (req, res, next) => {
  if (req.user?.role !== 'operateur') return next();
  if (!req.user.operateur?.valide) {
    return res.status(403).json({ error: 'Compte opérateur en attente de validation par un administrateur' });
  }
  next();
};
