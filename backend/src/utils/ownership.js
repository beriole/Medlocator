// Vérifie qu'un utilisateur a le droit d'agir sur une ressource d'établissement.
// L'admin peut tout ; un opérateur uniquement sur SON établissement.
export function peutGererEtablissement(user, etablissementId) {
  if (user.role === 'admin') return true;
  if (user.role === 'operateur') return user.operateur?.etablissementId === etablissementId;
  return false;
}

// Lance une erreur 403 si l'accès n'est pas autorisé.
export function assertGestion(user, etablissementId) {
  if (!peutGererEtablissement(user, etablissementId)) {
    const err = new Error('Accès refusé : cette ressource ne dépend pas de votre établissement');
    err.status = 403;
    throw err;
  }
}
