import { Cross, LogOut, LayoutDashboard, BedDouble, Stethoscope, Megaphone, MapPin, CalendarCheck, Building2, Star, CreditCard } from 'lucide-react';
import { useNavigate, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../stores/authStore';
import NotificationBell from '../shared/NotificationBell';

const ROLE_LABEL = { patient: 'Patient', operateur: 'Opérateur', admin: 'Administrateur' };

// Modules par rôle. `to` = route réelle ; `soon` = phase suivante.
const NAV = {
  patient: [
    { label: 'Tableau de bord', Icon: LayoutDashboard, to: '/patient', end: true },
    { label: 'Établissements', Icon: Building2, to: '/patient/etablissements' },
    { label: 'Carte', Icon: MapPin, to: '/patient/carte' },
    { label: 'Mes rendez-vous', Icon: CalendarCheck, to: '/patient/rendezvous' },
  ],
  operateur: [
    { label: 'Tableau de bord', Icon: LayoutDashboard, to: '/operateur', end: true },
    { label: 'Gestion des lits', Icon: BedDouble, to: '/operateur/lits' },
    { label: 'Spécialistes', Icon: Stethoscope, to: '/operateur/specialistes' },
    { label: 'Demandes & RDV', Icon: CalendarCheck, to: '/operateur/demandes' },
    { label: 'Annonces', Icon: Megaphone, to: '/operateur/annonces' },
    { label: 'Paiements', Icon: CreditCard, to: '/operateur/paiements' },
  ],
  admin: [
    { label: 'Tableau de bord', Icon: LayoutDashboard, to: '/admin', end: true },
    { label: 'Établissements', Icon: Building2, to: '/admin/etablissements' },
    { label: 'Avis', Icon: Star, soon: true },
  ],
};

function Sidebar({ role }) {
  const items = NAV[role] || [];
  return (
    <aside className="hidden w-64 shrink-0 border-r border-line/60 bg-surface/80 lg:block">
      <div className="flex h-16 items-center gap-2 px-6">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-gradient text-white shadow-soft">
          <Cross className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="text-lg font-bold text-primary-800">MedLocator</span>
      </div>
      <nav className="space-y-1 px-3 py-4" aria-label="Navigation">
        {items.map(({ label, Icon, to, end, soon }) =>
          soon ? (
            <div
              key={label}
              className="flex cursor-default items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-primary-400"
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-primary-500">bientôt</span>
            </div>
          ) : (
            <NavLink
              key={label}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary-50 text-primary-700' : 'text-primary-600 hover:bg-primary-50/60'
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="flex-1">{label}</span>
            </NavLink>
          )
        )}
      </nav>
    </aside>
  );
}

// Cadre commun aux espaces authentifiés.
export default function DashboardLayout({ title, subtitle, children }) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    toast.success('Déconnexion effectuée');
    navigate('/connexion', { replace: true });
  };

  return (
    <div className="flex min-h-full bg-primary-50">
      <Sidebar role={user?.role} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line/60 px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-gradient text-white">
              <Cross className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-bold text-primary-800">MedLocator</span>
          </div>
          <span className="hidden rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700 lg:inline">
            {ROLE_LABEL[user?.role]}
          </span>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-gradient text-xs font-bold text-white">
                {(user?.nom || '?').slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden text-sm font-medium text-primary-700 sm:inline">
                {user?.prenom ? `${user.prenom} ` : ''}
                {user?.nom}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium text-primary-600 transition-colors hover:bg-primary-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </header>

        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="mx-auto w-full max-w-6xl flex-1 px-6 py-8"
        >
          {title && <h1 className="text-2xl font-bold text-primary-800">{title}</h1>}
          {subtitle && <p className="mt-1 text-primary-600">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </motion.main>
      </div>
    </div>
  );
}
