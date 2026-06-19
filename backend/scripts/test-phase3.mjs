// Test e2e Phase 3 : patient prend RDV, opérateur valide + notif, demande, avis.
import { io } from 'socket.io-client';

const api = async (path, opt = {}) => {
  const r = await fetch('http://localhost:5000' + path, {
    method: opt.method || 'GET',
    headers: { 'Content-Type': 'application/json', ...(opt.token ? { Authorization: `Bearer ${opt.token}` } : {}) },
    body: opt.body ? JSON.stringify(opt.body) : undefined,
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
};

(async () => {
  // Logins
  const pat = await api('/api/auth/login', { method: 'POST', body: { email: 'patient1@test.cm', password: 'Password123' } });
  const op = await api('/api/auth/login', { method: 'POST', body: { email: 'op1@test.cm', password: 'Password123' } });
  const pToken = pat.data.accessToken, oToken = op.data.accessToken;
  const patientId = pat.data.user.id;
  console.log('1. Logins patient + opérateur OK');

  // Le patient écoute ses notifications temps réel
  const sock = io('http://localhost:5000', { transports: ['websocket'] });
  await new Promise((r) => sock.on('connect', r));
  sock.emit('join:user', { utilisateur_id: patientId });
  let notif = null;
  sock.on('rdv:confirme', (d) => (notif = d));

  // Spécialiste de l'étab 1
  const sps = await api('/api/specialistes?etablissementId=1');
  const sp = sps.data.specialistes[0];
  console.log(`2. Spécialiste ciblé : Dr ${sp.nom} (${sp.specialite})`);

  // 3. Patient prend RDV
  const rdv = await api('/api/rendezvous', {
    method: 'POST', token: pToken,
    body: { specialisteId: sp.id, objet: 'Consultation cardio', dateRdv: '2026-07-01T10:00:00Z' },
  });
  console.log('3. POST rendezvous (patient):', rdv.status, '— statut:', rdv.data.rendezvous?.statut);
  const rdvId = rdv.data.rendezvous.id;

  // 4. Opérateur voit le RDV
  const opList = await api('/api/rendezvous', { token: oToken });
  console.log('4. GET rendezvous (opérateur) — count:', opList.data.rendezvous?.length);

  // 5. Opérateur confirme → notif patient
  const conf = await api(`/api/rendezvous/${rdvId}/statut`, { method: 'PUT', token: oToken, body: { statut: 'confirme' } });
  console.log('5. PUT statut confirme:', conf.status, '—', conf.data.rendezvous?.statut);
  await new Promise((r) => setTimeout(r, 500));
  console.log('6. SOCKET rdv:confirme reçu par le patient ?', notif ? `OUI (statut=${notif.statut})` : 'NON ❌');

  // 7. Notifications persistées
  const notifs = await api('/api/notifications', { token: pToken });
  console.log('7. GET notifications patient — total:', notifs.data.notifications?.length, '| non lues:', notifs.data.nonLues);

  // 8. Demande de lit
  const dem = await api('/api/demandes', { method: 'POST', token: pToken, body: { objet: 'Besoin lit réanimation', typeDemande: 'lit', serviceId: 2 } });
  console.log('8. POST demande:', dem.status, '— statut:', dem.data.demande?.statut);
  const demId = dem.data.demande.id;
  const demVal = await api(`/api/demandes/${demId}`, { method: 'PUT', token: oToken, body: { statut: 'validee' } });
  console.log('9. PUT demande validee (opérateur):', demVal.status, '—', demVal.data.demande?.statut);

  // 10. Avis
  const avis = await api('/api/commentaires', { method: 'POST', token: pToken, body: { etablissementId: 1, note: 5, message: 'Très bon accueil' } });
  console.log('10. POST avis:', avis.status, '—', avis.data.message);

  // 11. Patient annule un RDV
  const ann = await api(`/api/rendezvous/${rdvId}/annuler`, { method: 'PUT', token: pToken });
  console.log('11. PUT annuler (patient):', ann.status, '—', ann.data.rendezvous?.statut);

  // 12. Sécurité : opérateur ne peut pas créer de RDV (rôle patient requis)
  const forb = await api('/api/rendezvous', { method: 'POST', token: oToken, body: { specialisteId: sp.id, objet: 'x', dateRdv: '2026-07-01T10:00:00Z' } });
  console.log('12. SÉCURITÉ opérateur→POST rdv (attendu 403):', forb.status);

  sock.close();
  process.exit(0);
})().catch((e) => { console.error('ERREUR:', e); process.exit(1); });
