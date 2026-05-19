import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function ProtectedRoute({ children, role }) {
  const { token, user } = useAuth();

  if (!token) return <Navigate to="/login" replace />;
 
  if (!user) return null;

  const userRole = (user.role || "").toUpperCase();
  const requiredRole = (role || "").toUpperCase();

  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to={userRole === "ADMIN" ? "/dashboard/admin" : "/dashboard"} replace />;
  }

  return children;
}