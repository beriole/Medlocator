import { Activity, MapPin, CalendarCheck, BedDouble, Building2, Stethoscope, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/shared/StatCard';
import { Stagger, HoverCard } from '../../components/motion/Motion';
import { useAuthStore } from '../../stores/authStore';
import { api } from '../../api/client';

const MODULES = [
  { Icon: Activity, titre: 'Disponibilité des lits', desc: 'Consultez les lits libres par service.', phase: 'Phase 3' },
  { Icon: MapPin, titre: 'Carte des établissements', desc: 'Géolocalisez les hôpitaux proches.', phase: 'Phase 4' },
  { Icon: CalendarCheck, titre: 'Mes rendez-vous', desc: 'Prenez et suivez vos RDV.', phase: 'Phase 3' },
];

export default function PatientDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: etabs = [] } = useQuery({
    queryKey: ['etablissements-list'],
    queryFn: async () => (await api.get('/etablissements')).data.etablissements,
  });

  return (
    <DashboardLayout title={`Bonjour, ${user?.prenom || user?.nom} 👋`} subtitle="Votre espace patient MedLocator.">
      <Stagger className="grid gap-4 sm:grid-cols-3">
        <StatCard Icon={Building2} value={etabs.length} label="Établissements" tone="primary" />
        <StatCard Icon={BedDouble} value={114} label="Lits suivis" tone="dispo" />
        <StatCard Icon={Stethoscope} value={6} label="Spécialistes" tone="accent" />
      </Stagger>

      <h2 className="mb-4 mt-10 text-lg font-semibold text-primary-800">Vos outils</h2>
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
