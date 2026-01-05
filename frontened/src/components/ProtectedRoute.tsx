// // src/components/PrivateRoute.jsx

// import { Navigate, Outlet } from "react-router-dom";

// export default function PrivateRoute() {
//   const isAuthenticated = !!localStorage.getItem("token");
//   // You can replace localStorage with your auth context or Redux state

//   return isAuthenticated ? <Outlet /> : <Navigate to="/admin/login" replace />;
// }

// PrivateRouteAdmin.jsx
// PrivateRoute.tsx (Admin-only)
import { Navigate, Outlet } from "react-router-dom";

export default function PrivateRoute() {
  const token = localStorage.getItem("token");
  const role = Number(localStorage.getItem("Role_ID"));

  // ✅ Only Admins (Role_ID = 3)
  return token && role === 3 ? (
    <Outlet />
  ) : (
    <Navigate to="/admin/login" replace />
  );
}
