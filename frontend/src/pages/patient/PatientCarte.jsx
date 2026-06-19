import DashboardLayout from '../../components/layout/DashboardLayout';
import CarteView from '../../components/map/CarteView';

export default function PatientCarte() {
  return (
    <DashboardLayout title="Carte des établissements" subtitle="Trouvez l’hôpital le plus proche avec des lits disponibles.">
      <CarteView detailPath={(id) => `/patient/etablissements/${id}`} />
    </DashboardLayout>
  );
}
