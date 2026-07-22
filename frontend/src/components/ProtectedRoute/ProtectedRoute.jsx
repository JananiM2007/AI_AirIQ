import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

/**
 * Wrap any route element that requires an authenticated session.
 * Optionally restrict to a specific role ("citizen" | "admin").
 *
 * Usage:
 *   <Route path="/citizen-dashboard" element={
 *     <ProtectedRoute role="citizen"><CitizenDashboard /></ProtectedRoute>
 *   } />
 */
function ProtectedRoute({ children, role }) {

  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        Checking your session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/login" replace />;
  }

  return children;

}

export default ProtectedRoute;
