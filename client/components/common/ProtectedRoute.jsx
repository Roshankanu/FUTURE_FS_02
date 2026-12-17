import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { homePathFor } from "../../utils/roles";

// allowedRoles: e.g. ["admin"] or ["user"]. Omit to allow any logged-in role.
const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, loading, role } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-600">Checking authentication...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Logged in, but this page belongs to the other role
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={homePathFor(role)} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;