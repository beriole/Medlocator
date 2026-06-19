import { Routes, Route, Navigate } from 'react-router-dom';
import Accueil from './pages/public/Accueil';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Accueil />} />
      {/* Routes ajoutées au fil des phases :
          /connexion, /inscription, /carte,
          /patient/*, /operateur/*, /admin/* */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
