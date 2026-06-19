import { Link } from 'react-router-dom';
import { Cross, ArrowLeft } from 'lucide-react';
import CarteView from '../../components/map/CarteView';

// Carte accessible publiquement (sans authentification).
export default function CartePublique() {
  return (
    <div className="min-h-full">
      <header className="glass sticky top-0 z-40 border-b border-line/60">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-teal-gradient text-white shadow-soft">
              <Cross className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold text-primary-800">MedLocator</span>
          </Link>
          <Link to="/connexion" className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white shadow-soft transition-all hover:shadow-glow">
            Se connecter
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Link to="/" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Accueil
        </Link>
        <h1 className="text-2xl font-bold text-primary-800">Carte des établissements de Yaoundé</h1>
        <p className="mb-6 mt-1 text-primary-600">
          Disponibilité des lits en direct. Connectez-vous pour prendre rendez-vous.
        </p>
        <CarteView />
      </main>
    </div>
  );
}
