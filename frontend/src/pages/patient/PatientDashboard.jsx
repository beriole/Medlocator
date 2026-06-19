import { Link } from 'react-router-dom';
import { Building2, CalendarCheck, MapPin, BedDouble, Stethoscope, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/shared/StatCard';
import { Stagger, HoverCard } from '../../components/motion/Motion';
import { useAuthStore } from '../../stores/authStore';
import { etablissementsApi } from '../../api/hopital.api';
import { rendezvousApi } from '../../api/interactions.api';

const MODULES = [
  { Icon: Building2, titre: 'Établissements', desc: 'Consultez les disponibilités et prenez rendez-vous.', to: '/patient/etablissements' },
  { Icon: CalendarCheck, titre: 'Mes rendez-vous', desc: 'Suivez l’état de vos rendez-vous et demandes.', to: '/patient/rendezvous' },
  { Icon: MapPin, titre: 'Carte', desc: 'Géolocalisez les hôpitaux proches avec des lits libres.', to: '/patient/carte' },
];

export default function PatientDashboard() {
  const user = useAuthStore((s) => s.user);
  const { data: etabs = [] } = useQuery({ queryKey: ['etablissements', {}], queryFn: () => etablissementsApi.list() });
  const { data: rdvs = [] } = useQuery({ queryKey: ['rendezvous'], queryFn: rendezvousApi.list });

  const rdvActifs = rdvs.filter((r) => r.statut === 'en_attente' || r.statut === 'confirme').length;

  return (
    <DashboardLayout title={`Bonjour, ${user?.prenom || user?.nom} 👋`} subtitle="Votre espace patient MedLocator.">
      <Stagger className="grid gap-4 sm:grid-cols-3">
        <StatCard Icon={Building2} value={etabs.length} label="Établissements" tone="primary" />
        <StatCard Icon={CalendarCheck} value={rdvActifs} label="RDV actifs" tone="accent" />
        <StatCard Icon={Stethoscope} value={6} label="Spécialistes" tone="dispo" />
      </Stagger>

      <h2 className="mb-4 mt-10 text-lg font-semibold text-primary-800">Vos outils</h2>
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
          return to ? <Link key={titre} to={to} className="block">{card}</Link> : <div key={titre}>{card}</div>;
        })}
      </Stagger>
    </DashboardLayout>
  );
}
