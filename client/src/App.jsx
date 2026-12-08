import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import EventsPage from './pages/EventsPage';
import SchedulePage from './pages/SchedulePage';
import FoodZonePage from './pages/FoodZonePage';
import ResultsPage from './pages/ResultsPage';
import GallerySponsorsPage from './pages/GallerySponsorsPage';
import ContactPage from './pages/ContactPage';
import AuthPage from './pages/AuthPage';
import ParticipantDashboard from './pages/dashboards/ParticipantDashboard';
import AudienceDashboard from './pages/dashboards/AudienceDashboard';
import CoordinatorDashboard from './pages/dashboards/CoordinatorDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-300 text-sm font-semibold">
        Loading Kingston College FESTOBER Portal...
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role_name)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col fest-bg-mesh text-white">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/schedule" element={<SchedulePage />} />
              <Route path="/food-zone" element={<FoodZonePage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/gallery" element={<GallerySponsorsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/auth" element={<AuthPage />} />

              <Route
                path="/dashboard/participant"
                element={
                  <ProtectedRoute allowedRoles={['participant', 'admin']}>
                    <ParticipantDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/audience"
                element={
                  <ProtectedRoute allowedRoles={['audience', 'admin']}>
                    <AudienceDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/coordinator"
                element={
                  <ProtectedRoute allowedRoles={['coordinator', 'admin']}>
                    <CoordinatorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
