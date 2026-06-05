import { useAppData } from "../context/AppContext";
import { Navigate, Outlet, useLocation } from "react-router-dom";

const ProtectedRoute = () => {
  const { isAuth, user, loading } = useAppData();
  const location = useLocation();

  // 1. Wait for auth state to finish loading
  if (loading) return null;

  // 2. Not logged in? Kick to login.
  if (!isAuth) {
    return <Navigate to="/login" replace />;
}

if (user?.role === null && location.pathname !== "/select-role") {
    return <Navigate to="/select-role" replace />;
}

if (user?.role !== null && location.pathname === "/select-role") {
    return <Navigate to="/" replace />;
}

  // 5. Authorized and correctly routed? Let them through.
  return <Outlet />;
};

export default ProtectedRoute;