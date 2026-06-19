// Test e2e Phase 2 : login opérateur, écoute Socket.io, MAJ disponibilité,
// vérifie la réception temps réel + CRUD service/spécialiste.
import { io } from 'socket.io-client';

const BASE = 'http://localhost:5000';
const log = (...a) => console.log(...a);

async function api(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

(async () => {
  // 1. Login opérateur (op1, validé en Phase 1) + admin
  const op = await api('/api/auth/login', { method: 'POST', body: { email: 'op1@test.cm', password: 'Password123' } });
  log('1. LOGIN opérateur:', op.status, '— étab:', op.data.user?.etablissementId);
  const token = op.data.accessToken;
  const etabId = op.data.user.etablissementId;

  // 2. Récupérer un service de l'établissement
  const det = await api(`/api/etablissements/${etabId}`);
  const service = det.data.etablissement.services[0];
  log('2. SERVICE ciblé:', service.nom, `(id=${service.id}) lits dispo=${service.litsDisponibles}`);

  // 3. S'abonner au Socket.io de l'établissement
  const socket = io(BASE, { transports: ['websocket'] });
  let received = null;
  await new Promise((r) => socket.on('connect', r));
  socket.emit('join:etablissement', { etablissement_id: etabId });
  socket.on('disponibilite:update', (d) => { received = d; });
  log('3. SOCKET connecté + abonné à etablissement:' + etabId);

  // 4. MAJ disponibilité → doit pousser l'événement
  const nouveauDispo = (service.litsDisponibles + 5) % 25;
  const upd = await api(`/api/services/${service.id}/disponibilite`, {
    method: 'PUT', token,
    body: { litsDisponibles: nouveauDispo, litsOccupes: 10, litsMaintenance: 1 },
  });
  log('4. PUT disponibilite:', upd.status, '— statut:', upd.data.service?.statutService);

  // 5. Attendre la réception socket
  await new Promise((r) => setTimeout(r, 600));
  log('5. SOCKET reçu disponibilite:update ?', received ? `OUI → lits_disponibles=${received.lits_disponibles}, statut=${received.statut}` : 'NON ❌');

  // 6. Vérifier l'historique
  // (via une nouvelle MAJ pour confirmer l'incrément, lecture indirecte)
  // 7. CRUD spécialiste
  const cre = await api('/api/specialistes', { method: 'POST', token, body: { etablissementId: etabId, nom: 'TestDoc', specialite: 'Dermatologie' } });
  log('7. POST spécialiste:', cre.status, '— id:', cre.data.specialiste?.id);
  const sp = cre.data.specialiste;
  const st = await api(`/api/specialistes/${sp.id}/statut`, { method: 'PUT', token, body: { statut: 'en_consultation' } });
  log('8. PUT statut spécialiste:', st.status, '—', st.data.specialiste?.statut);
  const del = await api(`/api/specialistes/${sp.id}`, { method: 'DELETE', token });
  log('9. DELETE spécialiste (soft):', del.status);

  // 10. Sécurité : opérateur ne peut pas toucher un autre établissement
  const autreEtab = etabId === 1 ? 2 : 1;
  const detAutre = await api(`/api/etablissements/${autreEtab}`);
  const autreService = detAutre.data.etablissement.services[0];
  const forbidden = await api(`/api/services/${autreService.id}/disponibilite`, {
    method: 'PUT', token, body: { litsDisponibles: 1, litsOccupes: 1, litsMaintenance: 0 },
  });
  log('10. SÉCURITÉ cross-étab (attendu 403):', forbidden.status);

  socket.close();
  process.exit(0);
})().catch((e) => { console.error('ERREUR:', e); process.exit(1); });
