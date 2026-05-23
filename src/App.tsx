import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./store/useAuthStore";

// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// User Pages
import UserDashboard from "./pages/user/UserDashboard";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminApplicationDetail from "./pages/admin/AdminApplicationDetail";

// Onboarding Steps
import LoanType from "./pages/LoanType";
import PersonalInfo from "./pages/PersonalInfo";
import KYC from "./pages/KYC";
import Address from "./pages/Address";
import Employment from "./pages/Employment";
import CoApplicant from "./pages/CoApplicant";
import Documents from "./pages/Documents";
import Review from "./pages/Review";

// Route Guards & Layouts
import { ProtectedRoute, AdminRoute, FormStepGuard, LoadingScreen } from "./components/RouteGuards";
import { DashboardLayout } from "./layouts/DashboardLayout";

function App() {
  const { initializeAuth, initialized } = useAuthStore();

  useEffect(() => {
    // Synchronize Firebase Auth listener
    const unsubscribe = initializeAuth();
    return () => unsubscribe();
  }, [initializeAuth]);

  if (!initialized) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-50 transition-colors duration-200 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />

      <Routes>
        {/* Public Onboarding routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Applicant Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <UserDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Console Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminRoute>
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              </AdminRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/application/:id"
          element={
            <ProtectedRoute>
              <AdminRoute>
                <DashboardLayout>
                  <AdminApplicationDetail />
                </DashboardLayout>
              </AdminRoute>
            </ProtectedRoute>
          }
        />

        {/* Protected Multi-step Onboarding Flow */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <FormStepGuard step={1}>
                <LoanType />
              </FormStepGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/personal-info"
          element={
            <ProtectedRoute>
              <FormStepGuard step={2}>
                <PersonalInfo />
              </FormStepGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/kyc"
          element={
            <ProtectedRoute>
              <FormStepGuard step={3}>
                <KYC />
              </FormStepGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/address"
          element={
            <ProtectedRoute>
              <FormStepGuard step={4}>
                <Address />
              </FormStepGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/employment"
          element={
            <ProtectedRoute>
              <FormStepGuard step={5}>
                <Employment />
              </FormStepGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/co-applicant"
          element={
            <ProtectedRoute>
              <FormStepGuard step={6}>
                <CoApplicant />
              </FormStepGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/documents"
          element={
            <ProtectedRoute>
              <FormStepGuard step={7}>
                <Documents />
              </FormStepGuard>
            </ProtectedRoute>
          }
        />
        <Route
          path="/review"
          element={
            <ProtectedRoute>
              <FormStepGuard step={8}>
                <Review />
              </FormStepGuard>
            </ProtectedRoute>
          }
        />

        {/* Fallback to Dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </div>
  );
}

export default App;