import { Link } from 'react-router-dom';
import { BedDouble, Stethoscope, Megaphone, Activity, CheckCircle2, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/shared/StatCard';
import { Stagger, HoverCard } from '../../components/motion/Motion';
import { useAuthStore } from '../../stores/authStore';
import { etablissementsApi, specialistesApi } from '../../api/hopital.api';

const MODULES = [
  { Icon: BedDouble, titre: 'Gestion des lits', desc: 'Mettez à jour les lits par service en temps réel.', to: '/operateur/lits' },
  { Icon: Stethoscope, titre: 'Spécialistes', desc: 'Gérez les spécialistes de votre établissement.', to: '/operateur/specialistes' },
  { Icon: Megaphone, titre: 'Annonces', desc: 'Publiez et boostez des annonces.', to: '/operateur/annonces' },
];

export default function OperateurDashboard() {
  const user = useAuthStore((s) => s.user);
  const etablissementId = user?.etablissementId;

  const { data: services = [] } = useQuery({
    queryKey: ['services', etablissementId],
    queryFn: () => etablissementsApi.services(etablissementId),
    enabled: !!etablissementId,
  });
  const { data: specialistes = [] } = useQuery({
    queryKey: ['specialistes', etablissementId],
    queryFn: () => specialistesApi.list({ etablissementId }),
    enabled: !!etablissementId,
  });

  const litsDispo = services.reduce((n, s) => n + s.litsDisponibles, 0);

  return (
    <DashboardLayout title={`Espace opérateur — ${user?.nom}`} subtitle="Gérez les ressources de votre établissement.">
      <div className="mb-8 flex items-center gap-2 rounded-2xl bg-status-dispo/10 px-4 py-3 text-sm font-medium text-status-dispo">
        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        Compte validé · Établissement #{etablissementId}
      </div>

      <Stagger className="grid gap-4 sm:grid-cols-3">
        <StatCard Icon={BedDouble} value={litsDispo} label="Lits disponibles" tone="dispo" />
        <StatCard Icon={Activity} value={services.length} label="Services" tone="accent" />
        <StatCard Icon={Stethoscope} value={specialistes.length} label="Spécialistes" tone="primary" />
      </Stagger>

      <h2 className="mb-4 mt-10 text-lg font-semibold text-primary-800">Vos modules</h2>
      <Stagger className="grid gap-6 sm:grid-cols-3">
        {MODULES.map(({ Icon, titre, desc, to, phase }) => {
          const card = (
            <HoverCard className="card group h-full p-6">
              <div className="mb-4 flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-teal-gradient group-hover:text-white">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                {phase && <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-primary-500">{phase}</span>}
              </div>
              <h3 className="font-semibold text-primary-800">{titre}</h3>
              <p className="mt-1 text-sm text-primary-600">{desc}</p>
              <span className={`mt-3 inline-flex items-center gap-1 text-sm font-medium ${to ? 'text-accent' : 'text-primary-400'}`}>
                {to ? 'Ouvrir' : 'Bientôt disponible'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </HoverCard>
          );
          return to ? (
            <Link key={titre} to={to} className="block">{card}</Link>
          ) : (
            <div key={titre}>{card}</div>
          );
        })}
      </Stagger>
    </DashboardLayout>
  );
}
