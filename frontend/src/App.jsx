import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import ProtectedRoute from './router/ProtectedRoute';
import Accueil from './pages/public/Accueil';
import Connexion from './pages/public/Connexion';
import Inscription from './pages/public/Inscription';
import PatientDashboard from './pages/patient/PatientDashboard';
import OperateurDashboard from './pages/operateur/OperateurDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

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

      {/* Espaces protégés par rôle */}
      <Route
        path="/patient/*"
        element={
          <ProtectedRoute roles={['patient']}>
            <PatientDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/operateur/*"
        element={
          <ProtectedRoute roles={['operateur']}>
            <OperateurDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
