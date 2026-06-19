import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Cross, Activity, MapPin, CalendarCheck, ArrowLeft } from 'lucide-react';

const HIGHLIGHTS = [
  { Icon: Activity, t: 'Disponibilité des lits en temps réel' },
  { Icon: MapPin, t: 'Géolocalisation des établissements' },
  { Icon: CalendarCheck, t: 'Rendez-vous avec les spécialistes' },
];

// Cadre commun aux pages d'authentification : panneau de marque animé + formulaire.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-full lg:grid-cols-2">
      {/* Panneau de marque (desktop) */}
      <aside className="relative hidden overflow-hidden bg-teal-gradient p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-16 top-10 h-72 w-72 rounded-full bg-white/10 blur-3xl animate-blob" aria-hidden="true" />
        <div className="absolute -left-10 bottom-0 h-64 w-64 rounded-full bg-accent/30 blur-3xl animate-blob" style={{ animationDelay: '5s' }} aria-hidden="true" />

        <Link to="/" className="relative flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">
            <Cross className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-bold">MedLocator</span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative"
        >
          <h2 className="max-w-sm text-3xl font-bold leading-tight">
            L’accès aux soins, plus rapide et plus juste.
          </h2>
          <ul className="mt-8 space-y-4">
            {HIGHLIGHTS.map(({ Icon, t }, i) => (
              <motion.li
                key={t}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.12 }}
                className="flex items-center gap-3"
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-white/90">{t}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <p className="relative text-sm text-white/60">© {new Date().getFullYear()} MedLocator · Yaoundé</p>
      </aside>

      {/* Formulaire */}
      <div className="flex items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="w-full max-w-md"
        >
          <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700 lg:hidden">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Accueil
          </Link>
          <div className="card p-6 sm:p-8">
            <h1 className="text-2xl font-bold text-primary-800">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-primary-600">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
