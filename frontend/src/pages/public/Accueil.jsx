import { useQuery } from '@tanstack/react-query';
import { Activity, MapPin, CalendarCheck, ShieldCheck, Cross } from 'lucide-react';
import { api } from '../../api/client';
import LitsBadge from '../../components/shared/LitsBadge';

function StatutApi() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['health'],
    queryFn: async () => (await api.get('/health')).data,
    refetchInterval: 15000,
  });

  const ok = data?.status === 'ok';
  const color = isLoading ? 'bg-gray-400' : ok ? 'bg-status-dispo' : 'bg-status-plein';
  const label = isLoading
    ? 'Vérification du service…'
    : isError
      ? 'Service indisponible'
      : ok
        ? 'Service en ligne · données à jour'
        : 'Service dégradé';

  return (
    <div
      className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 shadow-sm ring-1 ring-line"
      role="status"
    >
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} aria-hidden="true" />
      <span className="text-sm font-medium text-primary-900">{label}</span>
    </div>
  );
}

const FEATURES = [
  { icon: Activity, titre: 'Disponibilité temps réel', desc: 'Le nombre de lits libres par service, mis à jour instantanément par les hôpitaux.' },
  { icon: MapPin, titre: 'Géolocalisation', desc: 'Trouvez l’établissement le plus proche disposant de lits ou du spécialiste recherché.' },
  { icon: CalendarCheck, titre: 'Rendez-vous en ligne', desc: 'Prenez rendez-vous avec un spécialiste et suivez vos demandes.' },
];

export default function Accueil() {
  return (
    <div className="min-h-full">
      {/* En-tête + CTA principal dans la nav (pattern Operations Landing) */}
      <header className="border-b border-line bg-surface">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4" aria-label="Principale">
          <div className="flex items-center gap-2 text-primary-600">
            <Cross className="h-7 w-7" aria-hidden="true" />
            <span className="text-xl font-bold text-primary-900">MedLocator</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/connexion"
              className="rounded-lg px-4 py-2 text-sm font-semibold text-primary-700 transition-colors duration-200 hover:bg-muted"
            >
              Connexion
            </a>
            <a
              href="/inscription"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-primary-700"
            >
              Créer un compte
            </a>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 py-16 text-center">
        <div className="mb-5 flex justify-center">
          <StatutApi />
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight text-primary-900 sm:text-5xl">
          Trouvez un lit ou un spécialiste disponible à Yaoundé, en temps réel.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-primary-700">
          MedLocator centralise la disponibilité des lits hospitaliers et des spécialistes,
          géolocalise les établissements et permet de prendre rendez-vous en ligne.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href="/inscription"
            className="rounded-lg bg-accent px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-primary-700"
          >
            Commencer maintenant
          </a>
          <a
            href="/carte"
            className="rounded-lg bg-surface px-6 py-3 text-base font-semibold text-primary-700 ring-1 ring-line transition-colors duration-200 hover:bg-muted"
          >
            Voir la carte
          </a>
        </div>
      </section>

      {/* Aperçu live : indicateurs de disponibilité (démo des statuts) */}
      <section className="mx-auto max-w-6xl px-6 pb-4" aria-label="Aperçu des disponibilités">
        <div className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-primary-700">
            Aperçu des disponibilités
          </h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {[
              { nom: 'Urgences — Hôpital Central', dispo: 8, total: 30 },
              { nom: 'Réanimation — CHU Yaoundé', dispo: 3, total: 15 },
              { nom: 'Pédiatrie — Hôpital Général', dispo: 0, total: 20 },
            ].map((s) => (
              <li key={s.nom} className="flex flex-col gap-2 rounded-xl bg-primary-50 p-4">
                <span className="text-sm font-medium text-primary-900">{s.nom}</span>
                <LitsBadge disponibles={s.dispo} total={s.total} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Fonctionnalités */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-12 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, titre, desc }) => (
          <div key={titre} className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
            <Icon className="mb-3 h-7 w-7 text-primary-600" aria-hidden="true" />
            <h3 className="font-semibold text-primary-900">{titre}</h3>
            <p className="mt-1 text-sm text-primary-700">{desc}</p>
          </div>
        ))}
      </section>

      {/* Bandeau confiance */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-6 py-6 text-sm text-primary-700">
          <ShieldCheck className="h-5 w-5 text-primary-600" aria-hidden="true" />
          Données validées par les établissements · Accès sécurisé · Conçu pour Yaoundé
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-6 py-8 text-center text-xs text-primary-700">
        © {new Date().getFullYear()} MedLocator — IAI-Cameroun · UNIVERS BINAIRE SARL
      </footer>
    </div>
  );
}
