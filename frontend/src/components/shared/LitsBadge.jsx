import { BedDouble } from 'lucide-react';

// Badge de disponibilité des lits. Le statut est porté par la COULEUR
// + le TEXTE + l'icône (jamais la couleur seule — règle d'accessibilité).
export default function LitsBadge({ disponibles, total }) {
  const ratio = total > 0 ? disponibles / total : 0;
  let cfg;
  if (disponibles === 0) cfg = { dot: 'bg-status-plein', ring: '', text: 'text-status-plein', bg: 'bg-status-plein/10', label: 'Complet' };
  else if (ratio < 0.25) cfg = { dot: 'bg-status-tendu', ring: '', text: 'text-status-tendu', bg: 'bg-status-tendu/10', label: 'Tendu' };
  else cfg = { dot: 'bg-status-dispo', ring: 'animate-pulse-ring', text: 'text-status-dispo', bg: 'bg-status-dispo/10', label: 'Disponible' };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full ${cfg.bg} px-3 py-1 text-xs font-semibold ${cfg.text}`}
      aria-label={`${disponibles} lits disponibles sur ${total} — ${cfg.label}`}
    >
      <span className={`h-2 w-2 rounded-full ${cfg.dot} ${cfg.ring}`} aria-hidden="true" />
      <BedDouble className="h-3.5 w-3.5" aria-hidden="true" />
      {disponibles}/{total} · {cfg.label}
    </span>
  );
}
