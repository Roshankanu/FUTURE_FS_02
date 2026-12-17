import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "../context/AuthContext";
import { useAuth } from "../hooks/useAuth";
import { homePathFor } from "../utils/roles";

const Login = lazy(() => import("../pages/auth/Login"));
const Signup = lazy(() => import("../pages/auth/Signup"));
const PublicLead = lazy(() => import("../pages/leads/PublicLead"));
const MyLeads = lazy(() => import("../pages/leads/MyLeads"));
const LeadDetails = lazy(() => import("../pages/leads/LeadDetails"));
const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));
const ProtectedRoute = lazy(() => import("../components/common/ProtectedRoute"));
const DashboardLayout = lazy(() => import("../pages/dashboard/DashboardLayout"));
const Leads = lazy(() => import("../pages/leads/Leads"));

// "/" sends each person to the right place for their role
function HomeRedirect() {
  const { isAuthenticated, loading, role } = useAuth();

  if (loading) return null;

  return (
    <Navigate to={isAuthenticated ? homePathFor(role) : "/login"} replace />
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense
          fallback={
            <div
              role="status"
              className="flex min-h-screen items-center justify-center text-sm font-medium text-slate-500"
            >
              Loading workspace…
            </div>
          }
        >
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/public-lead" element={<PublicLead />} />

            {/* User area */}
            <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
              <Route path="/my-leads" element={<MyLeads />} />
            </Route>

            {/* Admin area */}
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/leads" element={<Leads />} />
                <Route path="/leads/new" element={<Leads />} />
                <Route path="/leads/:id" element={<LeadDetails />} />
              </Route>
            </Route>

            <Route path="/" element={<HomeRedirect />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;