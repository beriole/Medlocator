import { Link } from 'react-router-dom';
import { Cross } from 'lucide-react';

// Cadre commun aux pages d'authentification.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-full items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2 text-primary-600">
          <Cross className="h-7 w-7" aria-hidden="true" />
          <span className="text-xl font-bold text-primary-900">MedLocator</span>
        </Link>
        <div className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line sm:p-8">
          <h1 className="text-2xl font-bold text-primary-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-primary-700">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
