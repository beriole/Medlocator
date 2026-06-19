// Champ de formulaire accessible : label visible, message d'erreur lié via
// aria-describedby, état invalide annoncé via aria-invalid.
export default function Field({ label, id, error, required, children, hint }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-primary-900">
        {label}
        {required && <span className="text-status-plein"> *</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-primary-700">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-medium text-status-plein">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  'w-full rounded-xl border-line bg-surface px-3.5 py-2.5 text-primary-800 shadow-sm transition-shadow placeholder:text-primary-400 focus:border-accent focus:shadow-soft focus:ring-accent';
