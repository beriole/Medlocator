import { Cross, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../stores/authStore';

const ROLE_LABEL = { patient: 'Patient', operateur: 'Opérateur de santé', admin: 'Administrateur' };

// Cadre commun aux espaces authentifiés (header + déconnexion + slot).
export default function DashboardLayout({ title, children }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    toast.success('Déconnexion effectuée');
    navigate('/connexion', { replace: true });
  };

  return (
    <div className="min-h-full">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2 text-primary-600">
            <Cross className="h-6 w-6" aria-hidden="true" />
            <span className="text-lg font-bold text-primary-900">MedLocator</span>
            <span className="ml-2 rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700">
              {ROLE_LABEL[user?.role]}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-primary-700 sm:inline">
              {user?.prenom ? `${user.prenom} ` : ''}
              {user?.nom}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-primary-700 transition-colors duration-200 hover:bg-muted"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Déconnexion
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">
        {title && <h1 className="mb-6 text-2xl font-bold text-primary-900">{title}</h1>}
        {children}
      </main>
    </div>
  );
}
