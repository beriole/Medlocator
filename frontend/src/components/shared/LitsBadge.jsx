import { BedDouble } from 'lucide-react';

// Badge de disponibilité des lits. Le statut est porté par la COULEUR
// + le TEXTE + l'icône (jamais la couleur seule — règle d'accessibilité).
export default function LitsBadge({ disponibles, total }) {
  const ratio = total > 0 ? disponibles / total : 0;
  let cfg;
  if (disponibles === 0) cfg = { c: 'bg-status-plein', label: 'Complet' };
  else if (ratio < 0.25) cfg = { c: 'bg-status-tendu', label: 'Tendu' };
  else cfg = { c: 'bg-status-dispo', label: 'Disponible' };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${cfg.c} px-2.5 py-1 text-xs font-semibold text-white`}
      aria-label={`${disponibles} lits disponibles sur ${total} — ${cfg.label}`}
    >
      <BedDouble className="h-3.5 w-3.5" aria-hidden="true" />
      {disponibles}/{total} · {cfg.label}
    </span>
  );
}
