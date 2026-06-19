import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import ProtectedRoute from './router/ProtectedRoute';
import Accueil from './pages/public/Accueil';
import Connexion from './pages/public/Connexion';
import Inscription from './pages/public/Inscription';
import CartePublique from './pages/public/CartePublique';
import PatientDashboard from './pages/patient/PatientDashboard';
import PatientEtablissements from './pages/patient/PatientEtablissements';
import PatientEtablissementDetail from './pages/patient/PatientEtablissementDetail';
import PatientCarte from './pages/patient/PatientCarte';
import PatientRendezvous from './pages/patient/PatientRendezvous';
import OperateurDashboard from './pages/operateur/OperateurDashboard';
import OperateurLits from './pages/operateur/OperateurLits';
import OperateurSpecialistes from './pages/operateur/OperateurSpecialistes';
import OperateurDemandes from './pages/operateur/OperateurDemandes';
import OperateurAnnonces from './pages/operateur/OperateurAnnonces';
import OperateurPaiements from './pages/operateur/OperateurPaiements';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEtablissements from './pages/admin/AdminEtablissements';

function Protected({ roles, children }) {
  return <ProtectedRoute roles={roles}>{children}</ProtectedRoute>;
}

export default function App() {
  const hydrate = useAuthStore((s) => s.hydrate);

  // Resynchronise la session au démarrage (vérifie le token côté serveur).
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Accueil />} />
      <Route path="/connexion" element={<Connexion />} />
      <Route path="/inscription" element={<Inscription />} />
      <Route path="/carte" element={<CartePublique />} />

      {/* Patient */}
      <Route path="/patient" element={<Protected roles={['patient']}><PatientDashboard /></Protected>} />
      <Route path="/patient/etablissements" element={<Protected roles={['patient']}><PatientEtablissements /></Protected>} />
      <Route path="/patient/etablissements/:id" element={<Protected roles={['patient']}><PatientEtablissementDetail /></Protected>} />
      <Route path="/patient/carte" element={<Protected roles={['patient']}><PatientCarte /></Protected>} />
      <Route path="/patient/rendezvous" element={<Protected roles={['patient']}><PatientRendezvous /></Protected>} />

      {/* Opérateur */}
      <Route path="/operateur" element={<Protected roles={['operateur']}><OperateurDashboard /></Protected>} />
      <Route path="/operateur/lits" element={<Protected roles={['operateur']}><OperateurLits /></Protected>} />
      <Route path="/operateur/specialistes" element={<Protected roles={['operateur']}><OperateurSpecialistes /></Protected>} />
      <Route path="/operateur/demandes" element={<Protected roles={['operateur']}><OperateurDemandes /></Protected>} />
      <Route path="/operateur/annonces" element={<Protected roles={['operateur']}><OperateurAnnonces /></Protected>} />
      <Route path="/operateur/paiements" element={<Protected roles={['operateur']}><OperateurPaiements /></Protected>} />

      {/* Admin */}
      <Route path="/admin" element={<Protected roles={['admin']}><AdminDashboard /></Protected>} />
      <Route path="/admin/etablissements" element={<Protected roles={['admin']}><AdminEtablissements /></Protected>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
