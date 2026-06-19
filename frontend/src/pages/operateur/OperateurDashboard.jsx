import { BedDouble, Stethoscope, Megaphone, Activity, CheckCircle2, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/shared/StatCard';
import { Stagger, HoverCard } from '../../components/motion/Motion';
import { useAuthStore } from '../../stores/authStore';

const MODULES = [
  { Icon: BedDouble, titre: 'Disponibilité des lits', desc: 'Mettez à jour les lits par service en temps réel.', phase: 'Phase 2' },
  { Icon: Stethoscope, titre: 'Spécialistes', desc: 'Gérez les spécialistes de votre établissement.', phase: 'Phase 2' },
  { Icon: Megaphone, titre: 'Annonces', desc: 'Publiez et boostez des annonces.', phase: 'Phase 2/5' },
];

export default function OperateurDashboard() {
  const user = useAuthStore((s) => s.user);

  return (
    <DashboardLayout title={`Espace opérateur — ${user?.nom}`} subtitle="Gérez les ressources de votre établissement.">
      <div className="mb-8 flex items-center gap-2 rounded-2xl bg-status-dispo/10 px-4 py-3 text-sm font-medium text-status-dispo">
        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        Compte validé · Établissement #{user?.etablissementId}
      </div>

      <Stagger className="grid gap-4 sm:grid-cols-3">
        <StatCard Icon={BedDouble} value={114} label="Lits gérés" tone="primary" />
        <StatCard Icon={Activity} value={8} label="Services" tone="accent" />
        <StatCard Icon={Stethoscope} value={6} label="Spécialistes" tone="dispo" />
      </Stagger>

      <h2 className="mb-4 mt-10 text-lg font-semibold text-primary-800">Vos modules</h2>
      <Stagger className="grid gap-6 sm:grid-cols-3">
        {MODULES.map(({ Icon, titre, desc, phase }) => (
          <HoverCard key={titre} className="card group p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-teal-gradient group-hover:text-white">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-primary-500">{phase}</span>
            </div>
            <h3 className="font-semibold text-primary-800">{titre}</h3>
            <p className="mt-1 text-sm text-primary-600">{desc}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary-400">
              Bientôt disponible <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </HoverCard>
        ))}
      </Stagger>
    </DashboardLayout>
  );
}
