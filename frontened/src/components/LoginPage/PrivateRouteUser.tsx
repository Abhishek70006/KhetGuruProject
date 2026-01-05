
import { Navigate, Outlet } from "react-router-dom";

export default function PrivateRouteUser() {
  const userData = localStorage.getItem("user");
  const user = userData ? JSON.parse(userData) : null;

  const isAuthenticated = !!user;
  const role = user?.Role_ID;

  // Allow Role_ID 1 (normal user) AND 3 (admin) to access user routes
  return isAuthenticated && (role === 1 || role === 3) ? (
    <Outlet />
  ) : (
    <Navigate to="/" replace />
  );
}
