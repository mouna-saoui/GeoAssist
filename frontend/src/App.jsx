import { useContext } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import { AuthContext } from './context/authContext';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/auth/LoginPage';
import ClientDashboardPage from './pages/client/ClientDashboardPage';
import ClientInterventionDetailPage from './pages/client/ClientInterventionDetailPage';
import ClientInterventionsPage from './pages/client/ClientInterventionsPage';
import ClientSitesPage from './pages/client/ClientSitesPage';
import ReportInterventionPage from './pages/client/ReportInterventionPage';
import MissionDetailPage from './pages/technician/MissionDetailPage';
import NearbyInterventionsPage from './pages/technician/NearbyInterventionsPage';
import TechnicianDashboardPage from './pages/technician/TechnicianDashboardPage';
import TechnicianMissionsPage from './pages/technician/TechnicianMissionsPage';

function HomeRedirect() {
  const { user, loading } = useContext(AuthContext);
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'technicien' ? '/tech/dashboard' : '/client/dashboard'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Client Routes */}
          <Route
            path="/client/dashboard"
            element={
              <ProtectedRoute allowedRole="client">
                <ClientDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/sites"
            element={
              <ProtectedRoute allowedRole="client">
                <ClientSitesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/report"
            element={
              <ProtectedRoute allowedRole="client">
                <ReportInterventionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/interventions"
            element={
              <ProtectedRoute allowedRole="client">
                <ClientInterventionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/interventions/:id"
            element={
              <ProtectedRoute allowedRole="client">
                <ClientInterventionDetailPage />
              </ProtectedRoute>
            }
          />

          {/* Technician Routes */}
          <Route
            path="/tech/dashboard"
            element={
              <ProtectedRoute allowedRole="technicien">
                <TechnicianDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tech/nearby"
            element={
              <ProtectedRoute allowedRole="technicien">
                <NearbyInterventionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tech/missions"
            element={
              <ProtectedRoute allowedRole="technicien">
                <TechnicianMissionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tech/missions/:id"
            element={
              <ProtectedRoute allowedRole="technicien">
                <MissionDetailPage />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<HomeRedirect />} />
          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
