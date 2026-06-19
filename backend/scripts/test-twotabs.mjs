// Simule 2 onglets : un abonné (tab B) via le proxy 5173 + un éditeur (tab A).
import { io } from 'socket.io-client';

const PROXY = 'http://localhost:5173';
const api = async (path, opt = {}) => {
  const r = await fetch('http://localhost:5000' + path, {
    method: opt.method || 'GET',
    headers: { 'Content-Type': 'application/json', ...(opt.token ? { Authorization: `Bearer ${opt.token}` } : {}) },
    body: opt.body ? JSON.stringify(opt.body) : undefined,
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
};

(async () => {
  // Tab B : abonné via le proxy (comme le navigateur)
  const tabB = io(PROXY, { transports: ['websocket'] });
  await new Promise((r) => tabB.on('connect', r));
  let recu = null;
  tabB.on('disponibilite:update', (d) => { recu = d; });
  tabB.emit('join:etablissement', { etablissement_id: 1 });
  console.log('Tab B abonné à etablissement:1 (via proxy 5173)');
  await new Promise((r) => setTimeout(r, 300));

  // Tab A : éditeur
  const op = await api('/api/auth/login', { method: 'POST', body: { email: 'op1@test.cm', password: 'Password123' } });
  const token = op.data.accessToken;
  const det = await api('/api/etablissements/1');
  const svc = det.data.etablissement.services[0];
  const nv = (svc.litsDisponibles + 7) % 30;
  console.log(`Tab A modifie "${svc.nom}" → lits dispo ${svc.litsDisponibles} ⇒ ${nv}`);
  await api(`/api/services/${svc.id}/disponibilite`, { method: 'PUT', token, body: { litsDisponibles: nv, litsOccupes: 5, litsMaintenance: 1 } });

  await new Promise((r) => setTimeout(r, 800));
  console.log(recu ? `✓ Tab B A REÇU la maj : lits=${recu.lits_disponibles}, statut=${recu.statut}` : '❌ Tab B N’A RIEN REÇU');
  tabB.close();
  process.exit(0);
})();
