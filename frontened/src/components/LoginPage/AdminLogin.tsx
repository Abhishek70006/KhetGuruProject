import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";
import { AdminLogin } from "../../services/Common";

const LoginPage = () => {
  const navigate = useNavigate();
  const [mobileNumber, setMobileNumber] = useState("");
  const [userPin, setUserPin] = useState("");
  const [captcha, setCaptcha] = useState(generateCaptcha());
  const [enteredCaptcha, setEnteredCaptcha] = useState("");
  const [showPin, setShowPin] = useState(false); // 👁 state for toggle
  const logoutTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  function generateCaptcha() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let captcha = "";
    for (let i = 0; i < 4; i++) {
      captcha += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return captcha;
  }

  const logout = () => {
    localStorage.removeItem("loginTime");
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    localStorage.removeItem("Role_ID");
    localStorage.removeItem("User_ID");
    toast.info("Session expired due to inactivity. Please log in again.", {
      position: "top-right",
    });
    navigate("/admin/login");
  };

  const handleLogin = async () => {
    // Validate inputs
    if (!mobileNumber.trim() || !userPin.trim()) {
      toast.error("Please enter both Mobile Number and Password.", {
        position: "top-right",
      });
      return;
    }

    if (enteredCaptcha.toUpperCase() !== captcha) {
      toast.error("Incorrect captcha. Please try again.", {
        position: "top-right",
      });
      setEnteredCaptcha("");
      setCaptcha(generateCaptcha());
      return;
    }

    try {
      const res = await AdminLogin({
        Mobile_Number: mobileNumber,
        User_Pin: userPin,
      });

      if (!res.data.success) {
        toast.error(res.data.message || "Invalid Mobile Number or Password.", {
          position: "top-right",
        });
        setEnteredCaptcha("");
        setCaptcha(generateCaptcha());
        return;
      }

      if (userPin.length !== 4) {
        toast.error("Password must be exactly 4 digits.", {
          position: "top-right",
        });
        return;
      }

      const { Role_ID, User_Name, User_ID, token } = res.data.data;

      // Only Role_ID 3 allowed
      if (Role_ID !== 3) {
        toast.error(
          "Access denied. You are not authorized to access this portal.",
          {
            position: "top-right",
          }
        );
        setEnteredCaptcha("");
        setCaptcha(generateCaptcha());
        return;
      }

      // ✅ Successful login
      toast.success("Login successful! 🎉", { position: "top-right" });
      console.log("API Response Data:", res.data.data);

      localStorage.setItem("userName", User_Name || "");
      localStorage.setItem("token", token || "dummy-token");

      const currentTime = Date.now();
      const expiryTime = currentTime + 1 * 60 * 1000; // 1 minute from now

      localStorage.setItem("loginTime", currentTime.toString());
      localStorage.setItem("sessionExpiryTime", expiryTime.toString());
      localStorage.setItem("Role_ID", String(Role_ID ?? ""));
      localStorage.setItem("User_ID", String(User_ID ?? ""));

      // Set session timeout for 1 minute
      if (logoutTimeoutRef.current) clearTimeout(logoutTimeoutRef.current);
      logoutTimeoutRef.current = setTimeout(logout, 1 * 60 * 1000); // 1 minute
      console.log("Token before navigate:", localStorage.getItem("token"));
      navigate("/admin/dashboard");
    } catch (err: any) {
      console.error(err);
      toast.error(
        err.response?.data?.message || "Server error. Please try again later.",
        {
          position: "top-right",
        }
      );
      setEnteredCaptcha("");
      setCaptcha(generateCaptcha());
    }
  };

  useEffect(() => {
    const checkSessionTimeout = () => {
      const expiryTime = localStorage.getItem("sessionExpiryTime");
      const token = localStorage.getItem("token");

      if (!expiryTime || !token) return;

      const currentTime = Date.now();
      const expiryTimeMs = parseInt(expiryTime);

      if (currentTime >= expiryTimeMs) {
        // Session has expired
        console.log(
          "Session expired! Current time:",
          currentTime,
          "Expiry time:",
          expiryTimeMs
        );
        logout();
      }
    };

    // Check session timeout immediately and set up interval to check periodically
    checkSessionTimeout();
    const intervalId = setInterval(checkSessionTimeout, 5000); // Check every 5 seconds for more responsive logout

    return () => {
      clearInterval(intervalId);
      if (logoutTimeoutRef.current) {
        clearTimeout(logoutTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div>
      <div className="bg-gray-100 flex items-center justify-center h-screen">
        <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md border border-gray-200">
          <h1 className="text-3xl font-bold text-gray-800 mb-1">Admin Login</h1>
          <p className="text-gray-500 mb-6">Sign in to your account</p>

          <div className="flex items-center border border-gray-300 rounded-md mb-4 mt-4">
            <span className="bg-gray-100 px-3 py-2 text-gray-500 border-r border-gray-300">
              👤
            </span>
            <input
              type="text"
              placeholder="Enter registered Mobile Number"
              value={mobileNumber}
              onChange={(e) =>
                setMobileNumber(e.target.value.replace(/\D/g, ""))
              }
              maxLength={10}
              className="w-full p-2 focus:outline-none"
            />
          </div>

          {/* PIN Input with Eye toggle */}
          <div className="flex items-center border border-gray-300 rounded-md mb-4 relative">
            <span className="bg-gray-100 px-3 py-2 text-gray-500 border-r border-gray-300">
              🔒
            </span>
            <input
              type={showPin ? "text" : "password"} // 👁 Toggle here
              placeholder="Enter Your 4 Digit Password"
              value={userPin}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "").slice(0, 4);
                setUserPin(value);
              }}
              maxLength={4}
              className="w-full p-2 focus:outline-none pr-10"
            />

            {/* 👁 Toggle button */}
            <button
              type="button"
              onClick={() => setShowPin((prev) => !prev)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-800 focus:outline-none"
            >
              {showPin ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <div className="bg-white shadow-md p-4 mb-4 flex items-center space-x-3 rounded-md">
            <input
              type="text"
              placeholder="Enter Captcha"
              value={enteredCaptcha}
              onChange={(e) => setEnteredCaptcha(e.target.value.toUpperCase())}
              className="border border-gray-300 rounded-md p-2 w-1/2"
            />
            <div
              className="bg-gradient-to-r from-black to-red-600 text-white px-3 py-2 font-bold select-none"
              style={{ userSelect: "none", pointerEvents: "none" }}
            >
              {captcha}
            </div>
            <button
              className="bg-blue-600 text-white px-3 py-2 rounded-md"
              onClick={() => setCaptcha(generateCaptcha())}
            >
              &#x21bb;
            </button>
          </div>

          <button
            onClick={handleLogin}
            className="w-full bg-indigo-700 hover:bg-indigo-800 text-white py-2 rounded-md font-semibold"
          >
            Login
          </button>
        </div>
      </div>

      <div className="py-4 text-center text-xs text-gray-400">
        Powered by{" "}
        <span className="font-semibold text-black">Geecom India</span>
      </div>
    </div>
  );
};

export default LoginPage;
