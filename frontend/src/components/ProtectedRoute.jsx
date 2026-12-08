
import { Navigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function ProtectedRoute({ children, role }) {
  const { token, user } = useAuth();

  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  if (role && user.role !== role) {
    const dashboard =
      user.role === "admin"
        ? "/admin"
        : user.role === "doctor"
          ? "/doctor"
          : "/my-appointments";

    return <Navigate to={dashboard} replace />;
  }

  return children;
}
