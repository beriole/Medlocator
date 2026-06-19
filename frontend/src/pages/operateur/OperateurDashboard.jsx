import { BedDouble, Stethoscope, Megaphone } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../stores/authStore';

const MODULES = [
  { icon: BedDouble, titre: 'Disponibilité des lits', desc: 'Mettez à jour les lits par service en temps réel. (Phase 2)' },
  { icon: Stethoscope, titre: 'Spécialistes', desc: 'Gérez les spécialistes de votre établissement. (Phase 2)' },
  { icon: Megaphone, titre: 'Annonces', desc: 'Publiez et boostez des annonces. (Phase 2/5)' },
];

export default function OperateurDashboard() {
  const user = useAuthStore((s) => s.user);
  return (
    <DashboardLayout title={`Espace opérateur — ${user?.nom}`}>
      <p className="mb-6 text-primary-700">Gérez les ressources de votre établissement.</p>
      <div className="grid gap-6 sm:grid-cols-3">
        {MODULES.map(({ icon: Icon, titre, desc }) => (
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
