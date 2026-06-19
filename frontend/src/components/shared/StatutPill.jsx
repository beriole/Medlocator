// Pastille de statut (RDV / demande) — couleur + libellé.
const MAP = {
  // Rendez-vous
  en_attente: { c: 'bg-status-tendu/10 text-status-tendu', label: 'En attente' },
  confirme: { c: 'bg-status-dispo/10 text-status-dispo', label: 'Confirmé' },
  annule: { c: 'bg-status-plein/10 text-status-plein', label: 'Annulé' },
  effectue: { c: 'bg-primary-100 text-primary-700', label: 'Effectué' },
  // Demandes
  en_cours: { c: 'bg-accent/10 text-accent', label: 'En cours' },
  validee: { c: 'bg-status-dispo/10 text-status-dispo', label: 'Validée' },
  rejetee: { c: 'bg-status-plein/10 text-status-plein', label: 'Rejetée' },
};

export default function StatutPill({ statut }) {
  const cfg = MAP[statut] || { c: 'bg-muted text-primary-600', label: statut };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${cfg.c}`}>{cfg.label}</span>;
}
