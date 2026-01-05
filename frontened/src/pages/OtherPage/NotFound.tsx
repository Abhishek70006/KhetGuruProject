import { useEffect, useState } from "react";
import Lottie from "lottie-react";
import { useLocation, Link } from "react-router-dom";

export default function NotFound() {
  const [animationData, setAnimationData] = useState(null);
  const [homePath, setHomePath] = useState("/");
  const location = useLocation();

  useEffect(() => {
    fetch("https://assets6.lottiefiles.com/packages/lf20_qp1q7mct.json")
      .then((res) => res.json())
      .then((data) => setAnimationData(data));

    try {
      // Read from consistent storage (same as PrivateRoute)
      const role = Number(localStorage.getItem("Role_ID"));
      const currentPath = location.pathname;

      if (role === 1) {
        // Normal user → always go to user home
        setHomePath("/home");
      } else if (role === 3) {
        // Admin → decide based on current path
        if (currentPath.startsWith("/admin")) {
          setHomePath("/admin/dashboard");
        } else {
          setHomePath("/home");
        }
      } else {
        setHomePath("/"); // fallback
      }
    } catch {
      setHomePath("/"); // fallback if storage corrupted
    }
  }, [location.pathname]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center">
      {animationData && (
        <Lottie
          animationData={animationData}
          loop
          autoplay
          style={{ width: 300, height: 300 }}
        />
      )}
      <h1 className="mt-6 text-4xl font-bold text-red-600">Oops! 404</h1>
      <p className="mt-4 text-gray-600 dark:text-gray-400">
        This page wandered off... and it’s not coming back 😅
      </p>

      {/* ✅ Use Link instead of <a> to avoid reload */}
      <Link
        to={homePath}
        className="mt-6 inline-block rounded bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
      >
        Back to Home
      </Link>
    </div>
  );
}
