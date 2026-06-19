// Intégration de l'API de paiement Fapshi (https://docs.fapshi.com).
// Bascule automatiquement en MODE SIMULATION tant que les clés ne sont pas
// configurées : tout le flux fonctionne en local, et le passage en réel se
// fait simplement en renseignant FAPSHI_API_USER / FAPSHI_API_KEY.

const BASE_URL = process.env.FAPSHI_BASE_URL || 'https://sandbox.fapshi.com';
const API_USER = process.env.FAPSHI_API_USER;
const API_KEY = process.env.FAPSHI_API_KEY;

export function fapshiConfigure() {
  return !!(API_USER && API_KEY);
}

function headers() {
  return { 'Content-Type': 'application/json', apiuser: API_USER, apikey: API_KEY };
}

// Initie un paiement → renvoie { transId, link } (page de paiement Fapshi).
export async function initiatePayment({ amount, email, userId, externalId, message, redirectUrl }) {
  if (!fapshiConfigure()) {
    // Mode simulation : pas d'appel réseau, identifiant factice.
    return { simulated: true, transId: `SIM-${Date.now()}-${externalId || ''}`, link: null };
  }
  const res = await fetch(`${BASE_URL}/initiate-pay`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ amount, email, userId, externalId, message, redirectUrl }),
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || 'Échec de l’initiation du paiement Fapshi');
    err.status = 502;
    throw err;
  }
  return { simulated: false, transId: data.transId, link: data.link };
}

// Paiement direct (push USSD sur le téléphone du payeur — Orange Money / MTN MoMo).
// `phone` au format Cameroun 6XXXXXXXX. Renvoie { transId } ; la confirmation
// se fait ensuite sur le téléphone, le statut est suivi via paymentStatus.
export async function directPay({ amount, phone, medium, name, email, userId, externalId, message }) {
  if (!fapshiConfigure()) {
    return { simulated: true, transId: `SIM-${Date.now()}-${externalId || ''}` };
  }
  const res = await fetch(`${BASE_URL}/direct-pay`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ amount, phone, medium, name, email, userId, externalId, message }),
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || 'Échec du paiement direct Fapshi');
    err.status = 502;
    throw err;
  }
  return { simulated: false, transId: data.transId };
}

// Statut d'une transaction (CREATED, PENDING, SUCCESSFUL, FAILED, EXPIRED).
export async function paymentStatus(transId) {
  if (!fapshiConfigure()) return { transId, status: 'SUCCESSFUL', simulated: true };
  const res = await fetch(`${BASE_URL}/payment-status/${transId}`, { headers: headers() });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || 'Statut Fapshi indisponible');
    err.status = 502;
    throw err;
  }
  return data;
}
