import { Minus, Plus } from 'lucide-react';

// Compteur incrémental accessible (boutons + champ).
export default function Stepper({ label, value, onChange, tone = 'primary', min = 0 }) {
  const tones = {
    primary: 'text-primary-700',
    dispo: 'text-status-dispo',
    tendu: 'text-status-tendu',
    plein: 'text-status-plein',
  };
  const set = (v) => onChange(Math.max(min, v));
  return (
    <div>
      <span className={`mb-1 block text-xs font-semibold uppercase tracking-wide ${tones[tone]}`}>{label}</span>
      <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1">
        <button
          type="button"
          onClick={() => set(value - 1)}
          aria-label={`Diminuer ${label}`}
          className="grid h-8 w-8 place-items-center rounded-lg text-primary-600 transition-colors hover:bg-primary-50 active:scale-95"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <input
          type="number"
          value={value}
          onChange={(e) => set(parseInt(e.target.value || '0', 10))}
          aria-label={label}
          className="w-12 border-0 bg-transparent p-0 text-center text-lg font-bold text-primary-800 focus:ring-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button
          type="button"
          onClick={() => set(value + 1)}
          aria-label={`Augmenter ${label}`}
          className="grid h-8 w-8 place-items-center rounded-lg text-primary-600 transition-colors hover:bg-primary-50 active:scale-95"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
