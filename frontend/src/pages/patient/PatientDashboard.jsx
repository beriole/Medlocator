import { Activity, MapPin, CalendarCheck } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../stores/authStore';

const PROCHAINEMENT = [
  { icon: Activity, titre: 'Disponibilité des lits', desc: 'Consultez les lits libres par service. (Phase 3)' },
  { icon: MapPin, titre: 'Carte des établissements', desc: 'Géolocalisez les hôpitaux proches. (Phase 4)' },
  { icon: CalendarCheck, titre: 'Mes rendez-vous', desc: 'Prenez et suivez vos RDV. (Phase 3)' },
];

export default function PatientDashboard() {
  const user = useAuthStore((s) => s.user);
  return (
    <DashboardLayout title={`Bonjour, ${user?.prenom || user?.nom}`}>
      <p className="mb-6 text-primary-700">Votre espace patient MedLocator.</p>
      <div className="grid gap-6 sm:grid-cols-3">
        {PROCHAINEMENT.map(({ icon: Icon, titre, desc }) => (
          <div key={titre} className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
            <Icon className="mb-3 h-7 w-7 text-primary-600" aria-hidden="true" />
            <h2 className="font-semibold text-primary-900">{titre}</h2>
            <p className="mt-1 text-sm text-primary-700">{desc}</p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
