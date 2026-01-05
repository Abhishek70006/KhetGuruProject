// import { Navigate, useLocation } from "react-router-dom";

// const ProtectedRouteGaurd = ({ children }: { children: JSX.Element }) => {
//   const location = useLocation();
//   const state = location.state;

//   // agar koi state ya required data nahi hai, toh block kar do
//   if (!state || Object.keys(state).length === 0) {
//     return <Navigate to="/home" replace />;
//   }

//   return children;
// };

// export default ProtectedRouteGaurd;
