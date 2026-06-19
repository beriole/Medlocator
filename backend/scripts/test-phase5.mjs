// Test e2e Phase 5 : annonces CRUD + boost (paiement simulé) + paiement direct + webhook.
const api = async (path, opt = {}) => {
  const r = await fetch('http://localhost:5000' + path, {
    method: opt.method || 'GET',
    headers: { 'Content-Type': 'application/json', ...(opt.token ? { Authorization: `Bearer ${opt.token}` } : {}) },
    body: opt.body ? JSON.stringify(opt.body) : undefined,
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
};

(async () => {
  const op = await api('/api/auth/login', { method: 'POST', body: { email: 'op1@test.cm', password: 'Password123' } });
  const token = op.data.accessToken;
  console.log('1. Login opérateur OK');

  // 2. Créer une annonce
  const cre = await api('/api/annonces', { method: 'POST', token, body: { titre: 'Recrutement infirmier', description: 'Poste à pourvoir', typeAnnonce: 'recrutement' } });
  console.log('2. POST annonce:', cre.status, '— id:', cre.data.annonce?.id, '| boostée:', cre.data.annonce?.isBoostee);
  const annonceId = cre.data.annonce.id;

  // 3. Booster (paiement simulé → boost immédiat)
  const boost = await api(`/api/annonces/${annonceId}/boost`, { method: 'POST', token });
  console.log('3. POST boost:', boost.status, '—', boost.data.message || boost.data.link, '| simulated:', boost.data.simulated);

  // 4. Liste publique : l'annonce boostée doit être en premier
  const pub = await api('/api/annonces');
  const first = pub.data.annonces?.[0];
  console.log('4. Liste publique — 1ère annonce boostée ?', first?.isBoostee ? `OUI (${first.titre})` : 'NON');

  // 5. Mes paiements
  const pay = await api('/api/paiements', { token });
  console.log('5. GET paiements — total:', pay.data.paiements?.length, '| mode:', pay.data.fapshi, '| dernier statut:', pay.data.paiements?.[0]?.statut);

  // 6. Paiement direct (objetType rendezvous) en simulation
  const init = await api('/api/paiements/initier', { method: 'POST', token, body: { objetType: 'rendezvous', montant: 2000 } });
  console.log('6. POST initier (montant 2000):', init.status, '| simulated:', init.data.simulated, '| statut:', init.data.paiement?.statut);

  // 7. Webhook idempotent (statut SUCCESSFUL sur une référence existante)
  const ref = pay.data.paiements?.[0]?.reference;
  const wh = await api('/api/paiements/webhook', { method: 'POST', body: { transId: ref, status: 'SUCCESSFUL' } });
  console.log('7. POST webhook:', wh.status, '—', JSON.stringify(wh.data));

  // 8. Sécurité : un autre opérateur ne peut pas modifier cette annonce — patient interdit
  const pat = await api('/api/auth/login', { method: 'POST', body: { email: 'patient1@test.cm', password: 'Password123' } });
  const forb = await api(`/api/annonces/${annonceId}`, { method: 'DELETE', token: pat.data.accessToken });
  console.log('8. SÉCURITÉ patient→DELETE annonce (attendu 403):', forb.status);

  // 9. Suppression par le propriétaire
  const del = await api(`/api/annonces/${annonceId}`, { method: 'DELETE', token });
  console.log('9. DELETE annonce (propriétaire):', del.status);

  process.exit(0);
})().catch((e) => { console.error('ERREUR:', e); process.exit(1); });
