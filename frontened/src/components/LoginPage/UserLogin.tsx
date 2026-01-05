// //userLogin.tsx;
// import { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import { motion, AnimatePresence } from "framer-motion";
// import { UserLogin } from "../../services/Common"; // ✅ Import API

// const MobileLogin = () => {
//   const [authForm, setAuthForm] = useState({ Mobile_Number: "" });
//   const [error, setError] = useState("");
//   const [isOpen, setIsOpen] = useState(true);
//   const navigate = useNavigate();
//   const logoutTimer = useRef<NodeJS.Timeout | null>(null);

//   const INACTIVITY_LIMIT = 20 * 60 * 1000; // 20 minutes

//   // Reset inactivity timer
//   const resetTimer = () => {
//     if (logoutTimer.current) clearTimeout(logoutTimer.current);
//     logoutTimer.current = setTimeout(logout, INACTIVITY_LIMIT);
//   };

//   // Handle input change
//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const numericValue = e.target.value.replace(/\D/g, "");
//     setAuthForm({ Mobile_Number: numericValue });
//     if (numericValue.length === 10) setError("");
//     resetTimer();
//   };

//   // Logout user
//   const logout = () => {
//     localStorage.removeItem("loginTime");
//     localStorage.removeItem("user");
//     toast.info("Session expired due to inactivity. Please log in again.", {
//       position: "top-right",
//     });
//     navigate("/");
//     setIsOpen(false);
//   };

//   // Handle login
//   const handleLogin = async () => {
//     const mobile = authForm.Mobile_Number;

//     // 🔍 Frontend Validation
//     if (mobile.length !== 10) {
//       setError("Mobile number must be 10 digits.");
//       return;
//     }
//     if (!/^[6-9]/.test(mobile)) {
//       setError("Mobile number should start with 6, 7, 8, or 9.");
//       return;
//     }

//     try {
//         const res = await UserLogin({
//         Mobile_Number: mobile,
//       });

//       if (res.data.success) {
//         const { Role_ID, User_Name, Mobile_Number, User_ID } = res.data.data;

//         localStorage.setItem("loginTime", Date.now().toString());
//         localStorage.setItem(
//           "user",
//           JSON.stringify({ User_ID, User_Name, Mobile_Number, Role_ID })
//         );

//         resetTimer();
//         setError("");

//         toast.success(res.data.message || "✅ Login successful 🎉", {
//           position: "top-right",
//         });
//         navigate("/home");
//         setIsOpen(false);
//       } else {
//         // ❌ Server ka exact msg dikhana
//         toast.error(res.data.message || "Invalid login credentials.", {
//           position: "top-right",
//         });
//       }
//     } catch (err: any) {
//       console.error("Login error:", err);

//       let errorMsg = "Server error. Please try again later.";
//       if (err.response?.data?.message) {
//         errorMsg = err.response.data.message; // backend msg
//       }

//       toast.error(errorMsg, { position: "top-right" });
//     }
//   };

//   // Track user activity for auto-logout
//   useEffect(() => {
//     const user = localStorage.getItem("user");
//     if (!user) return;

//     const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
//     const activityHandler = () => resetTimer();
//     events.forEach((event) => window.addEventListener(event, activityHandler));

//     resetTimer(); // start initial timer

//     return () => {
//       events.forEach((event) =>
//         window.removeEventListener(event, activityHandler)
//       );
//       if (logoutTimer.current) clearTimeout(logoutTimer.current);
//     };
//   }, []);

//   // Handle Enter key
//   const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === "Enter") handleLogin();
//     resetTimer();
//   };

//   return (
//     <AnimatePresence>
//       {isOpen && (
//         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-999999 flex items-start justify-center pt-6">
//           <motion.div
//             initial={{ y: "-100vh", opacity: 0 }}
//             animate={{ y: 0, opacity: 1 }}
//             exit={{ y: "-100vh", opacity: 0 }}
//             transition={{ type: "spring", stiffness: 100, damping: 20 }}
//             className="bg-white p-6 shadow-lg w-full max-w-lg rounded-xl"
//           >
//             <h3 className="text-xl sm:text-2xl font-extrabold text-black mb-4 text-center">
//               जीकॉम इंडिया (GeeCom India)
//             </h3>

//             <div className="flex flex-col items-center">
//               <label
//                 htmlFor="Mobile_Number"
//                 className="text-black font-bold text-base sm:text-lg w-full text-left mb-1"
//               >
//                 मोबाइल नंबर (Mobile Number)
//                 <span className="text-red-500">*</span>
//               </label>

//               <input
//                 type="text"
//                 placeholder="9893**12"
//                 name="Mobile_Number"
//                 onChange={handleChange}
//                 value={authForm.Mobile_Number}
//                 onKeyDown={handleKeyPress}
//                 maxLength={10}
//                 className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />

//               {error && (
//                 <p className="text-red-500 text-sm mt-1 self-start">{error}</p>
//               )}
//             </div>

//             <div className="flex justify-end mt-6">
//               <button
//                 onClick={handleLogin}
//                 className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-semibold"
//               >
//                 Login
//               </button>
//             </div>
//           </motion.div>
//         </div>
//       )}
//     </AnimatePresence>
//   );
// };

// export default MobileLogin;

// import { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import { motion, AnimatePresence } from "framer-motion";
// import { UserLogin, PinLoginFlag } from "../../services/Common"; // ✅ Import APIs

// const MobileLogin = () => {
//   const [authForm, setAuthForm] = useState({ Mobile_Number: "", User_Pin: "" });
//   const [error, setError] = useState({ mobile: "", pin: "" });
//   const [isOpen, setIsOpen] = useState(true);
//   const [showPinField, setShowPinField] = useState(true); // show/hide PIN field
//   const navigate = useNavigate();
//   const logoutTimer = useRef<NodeJS.Timeout | null>(null);

//   const INACTIVITY_LIMIT = 20 * 60 * 1000; // 20 minutes

//   // Fetch PIN field flag from backend
//   useEffect(() => {
//     const fetchPinFlag = async () => {
//       try {
//         const res = await PinLoginFlag();
//         if (res.data.success) {
//           setShowPinField(res.data.flag === 1);
//         }
//       } catch (err) {
//         console.error("Error fetching PIN flag:", err);
//         setShowPinField(true); // fallback: show PIN if API fails
//       }
//     };
//     fetchPinFlag();
//   }, []);

//   // Reset inactivity timer
//   const resetTimer = () => {
//     if (logoutTimer.current) clearTimeout(logoutTimer.current);
//     logoutTimer.current = setTimeout(logout, INACTIVITY_LIMIT);
//   };

//   // Handle input changes
//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     let newValue = value;

//     if (name === "Mobile_Number") {
//       newValue = value.replace(/\D/g, ""); // digits only
//       if (newValue.length === 10) setError((prev) => ({ ...prev, mobile: "" }));
//     }

//     if (name === "User_Pin") {
//       newValue = value.replace(/\D/g, ""); // digits only
//       if (newValue.length >= 4) setError((prev) => ({ ...prev, pin: "" }));
//     }

//     setAuthForm((prev) => ({ ...prev, [name]: newValue }));
//     resetTimer();
//   };

//   // Logout user
//   const logout = () => {
//     localStorage.removeItem("loginTime");
//     localStorage.removeItem("user");
//     toast.info("Session expired due to inactivity. Please log in again.", {
//       position: "top-right",
//     });
//     navigate("/");
//     setIsOpen(false);
//   };

//   // Handle login
//   const handleLogin = async () => {
//     const { Mobile_Number, User_Pin } = authForm;

//     // Validation
//     if (Mobile_Number.length !== 10) {
//       setError((prev) => ({
//         ...prev,
//         mobile: "Mobile number must be 10 digits.",
//       }));
//       return;
//     }
//     if (!/^[6-9]/.test(Mobile_Number)) {
//       setError((prev) => ({
//         ...prev,
//         mobile: "Mobile number should start with 6, 7, 8, or 9.",
//       }));
//       return;
//     }
//     if (showPinField && User_Pin.length < 4) {
//       setError((prev) => ({ ...prev, pin: "PIN must be at least 4 digits." }));
//       return;
//     }

//     try {
//       const payload = showPinField
//         ? { Mobile_Number, User_Pin }
//         : { Mobile_Number }; // skip PIN if hidden

//       const res = await UserLogin(payload);

//       if (res.data.success) {
//         const { Role_ID, User_Name, Mobile_Number, User_ID } = res.data.data;

//         localStorage.setItem("loginTime", Date.now().toString());
//         localStorage.setItem(
//           "user",
//           JSON.stringify({ User_ID, User_Name, Mobile_Number, Role_ID })
//         );

//         resetTimer();
//         setError({ mobile: "", pin: "" });

//         toast.success(res.data.message || "✅ Login successful 🎉", {
//           position: "top-right",
//         });

//         setTimeout(() => {
//           navigate("/home");
//           setIsOpen(false);
//         }, 3000); // navigate after toast
//       } else {
//         toast.error(res.data.message || "Invalid login credentials.", {
//           position: "top-right",
//           autoClose: 2000, // show error toast for 2s
//         });

//         setTimeout(() => {
//           // expired user token
//           localStorage.removeItem("token");
//           window.location.href = "/";
//         }, 2000); // redirect after toast
//       }
//     } catch (err: any) {
//       console.error("Login error:", err);
//       let errorMsg = "Server error. Please try again later.";
//       if (err.response?.data?.message) errorMsg = err.response.data.message;
//       toast.error(errorMsg, {
//         position: "top-right", // 5 seconds
//       });
//     }
//   };

//   // Track user activity for auto-logout
//   useEffect(() => {
//     const user = localStorage.getItem("user");
//     if (!user) return;

//     const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
//     const activityHandler = () => resetTimer();
//     events.forEach((event) => window.addEventListener(event, activityHandler));

//     resetTimer();

//     return () => {
//       events.forEach((event) =>
//         window.removeEventListener(event, activityHandler)
//       );
//       if (logoutTimer.current) clearTimeout(logoutTimer.current);
//     };
//   }, []);

//   // Handle Enter key
//   const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === "Enter") handleLogin();
//     resetTimer();
//   };

//   return (
//     <AnimatePresence>
//       {isOpen && (
//         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-999999 flex items-start justify-center pt-6">
//           <motion.div
//             initial={{ y: "-100vh", opacity: 0 }}
//             animate={{ y: 0, opacity: 1 }}
//             exit={{ y: "-100vh", opacity: 0 }}
//             transition={{ type: "spring", stiffness: 100, damping: 20 }}
//             className="bg-white p-6 shadow-lg w-full max-w-lg rounded-xl"
//           >
//             <h3 className="text-xl sm:text-2xl font-extrabold text-black mb-4 text-center">
//               जीकॉम इंडिया (GeeCom India)
//             </h3>

//             {/* Mobile Number */}
//             <div className="flex flex-col items-center mb-4">
//               <label
//                 htmlFor="Mobile_Number"
//                 className="text-black font-bold text-base sm:text-lg w-full text-left mb-1"
//               >
//                 मोबाइल नंबर (Mobile Number){" "}
//                 <span className="text-red-500">*</span>
//               </label>
//               <input
//                 type="text"
//                 placeholder="9893**12"
//                 name="Mobile_Number"
//                 onChange={handleChange}
//                 value={authForm.Mobile_Number}
//                 onKeyDown={handleKeyPress}
//                 maxLength={10}
//                 className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
//               />
//               {error.mobile && (
//                 <p className="text-red-500 text-sm mt-1 self-start">
//                   {error.mobile}
//                 </p>
//               )}
//             </div>

//             {/* Conditional PIN Field */}
//             {showPinField && (
//               <div className="flex flex-col items-center mb-4">
//                 <label
//                   htmlFor="User_Pin"
//                   className="text-black font-bold text-base sm:text-lg w-full text-left mb-1"
//                 >
//                   पिन (PIN) <span className="text-red-500">*</span>
//                 </label>
//                 <input
//                   type="password"
//                   placeholder=""
//                   name="User_Pin"
//                   onChange={handleChange}
//                   value={authForm.User_Pin}
//                   onKeyDown={handleKeyPress}
//                   maxLength={4}
//                   className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 {error.pin && (
//                   <p className="text-red-500 text-sm mt-1 self-start">
//                     {error.pin}
//                   </p>
//                 )}
//               </div>
//             )}

//             <div className="flex justify-end mt-6">
//               <button
//                 onClick={handleLogin}
//                 className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-semibold"
//               >
//                 Login
//               </button>
//             </div>
//           </motion.div>
//         </div>
//       )}
//     </AnimatePresence>
//   );
// };

// export default MobileLogin;

// userLogin.tsx;
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { UserLogin, PinLoginFlag } from "../../services/Common";
import { Eye, EyeOff } from "lucide-react";

const MobileLogin = () => {
  const [authForm, setAuthForm] = useState({ Mobile_Number: "", User_Pin: "" });
  const [error, setError] = useState({ mobile: "", pin: "" });
  const [isOpen, setIsOpen] = useState(true);
  const [showPinField, setShowPinField] = useState(true); //
  const [showPin, setShowPin] = useState(false); // 👁 toggle state
  const navigate = useNavigate();
  const logoutTimer = useRef<NodeJS.Timeout | null>(null);

  const INACTIVITY_LIMIT = 240 * 60 * 1000; // 20 minutes

  // Fetch PIN field flag from backend
  useEffect(() => {
    const fetchPinFlag = async () => {
      try {
        const res = await PinLoginFlag();
        if (res.data.success) {
          setShowPinField(res.data.flag === 1);
        }
      } catch (err) {
        console.error("Error fetching PIN flag:", err);
        setShowPinField(true); // fallback: show PIN if API fails
      }
    };
    fetchPinFlag();
  }, []);

  // Reset inactivity timer
  const resetTimer = () => {
    if (logoutTimer.current) clearTimeout(logoutTimer.current);
    logoutTimer.current = setTimeout(logout, INACTIVITY_LIMIT);
  };

  // Handle input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let newValue = value;

    if (name === "Mobile_Number") {
      newValue = value.replace(/\D/g, ""); // digits only
      if (newValue.length === 10) setError((prev) => ({ ...prev, mobile: "" }));
    }

    if (name === "User_Pin") {
      newValue = value.replace(/\D/g, ""); // only digits
      if (newValue.length === 4) {
        setError((prev) => ({ ...prev, pin: "" }));
      }
    }

    setAuthForm((prev) => ({ ...prev, [name]: newValue }));
    resetTimer();
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem("loginTime");
    localStorage.removeItem("user");
    toast.info("Session expired due to inactivity. Please log in again.", {
      position: "top-right",
    });
    navigate("/");
    setIsOpen(false);
  };

  // Handle login
  const handleLogin = async () => {
    const { Mobile_Number, User_Pin } = authForm;

    // Validation
    if (Mobile_Number.length !== 10) {
      setError((prev) => ({
        ...prev,
        mobile: "Mobile number must be 10 digits.",
      }));
      return;
    }
    if (!/^[6-9]/.test(Mobile_Number)) {
      setError((prev) => ({
        ...prev,
        mobile: "Mobile number should start with 6, 7, 8, or 9.",
      }));
      return;
    }
    if (showPinField) {
      if (!/^\d{4}$/.test(User_Pin)) {
        setError((prev) => ({ ...prev, pin: "PIN must be exactly 4 digits." }));
        toast.error("❌ PIN must be exactly 4 digits.", {
          position: "top-right",
        });
        return;
      }
    }

    try {
      const payload = showPinField
        ? { Mobile_Number, User_Pin }
        : { Mobile_Number }; // skip PIN if hidden

      const res = await UserLogin(payload);

      if (res.data.success && res.data.data?.User_ID) {
        const { Role_ID, User_Name, Mobile_Number, User_ID } = res.data.data;

        localStorage.setItem("loginTime", Date.now().toString());
        localStorage.setItem(
          "user",
          JSON.stringify({ User_ID, User_Name, Mobile_Number, Role_ID })
        );

        resetTimer();
        setError({ mobile: "", pin: "" });

        toast.success(res.data.message || "✅ Login successful 🎉", {
          position: "top-right",
        });

        navigate("/home");
        setIsOpen(false);
      } else {
        toast.error(res.data.message || "Invalid login credentials.", {
          position: "top-right",
        });
        setAuthForm((prev) => ({ ...prev, User_Pin: "" }));
      }
    } catch (err: any) {
      console.error("Login error:", err);
      let errorMsg = "Server error. Please try again later.";
      if (err.response?.data?.message) errorMsg = err.response.data.message;

      toast.error(errorMsg, { position: "top-right" });
      setAuthForm((prev) => ({ ...prev, User_Pin: "" }));
    }
  };

  // Track user activity for auto-logout
  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) return;

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    const activityHandler = () => resetTimer();
    events.forEach((event) => window.addEventListener(event, activityHandler));

    resetTimer();

    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, activityHandler)
      );
      if (logoutTimer.current) clearTimeout(logoutTimer.current);
    };
  }, []);

  // Handle Enter key
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleLogin();
    resetTimer();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-999999 flex items-start justify-center pt-6">
          <motion.div
            initial={{ y: "-100vh", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100vh", opacity: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="bg-white p-6 shadow-lg w-full max-w-lg rounded-xl"
          >
            <h3 className="text-xl sm:text-2xl font-extrabold text-black mb-4 text-center">
              जीकॉम इंडिया (GeeCom India)
            </h3>

            {/* Mobile Number */}
            {/* ... same as before ... */}
            <div className="flex flex-col items-center mb-4">
              <label
                htmlFor="Mobile_Number"
                className="text-black font-bold text-base sm:text-lg w-full text-left mb-1"
              >
                मोबाइल नंबर (Mobile Number){" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="9893****12"
                name="Mobile_Number"
                onChange={handleChange}
                value={authForm.Mobile_Number}
                onKeyDown={handleKeyPress}
                maxLength={10}
                className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {error.mobile && (
                <p className="text-red-500 text-sm mt-1 self-start">
                  {error.mobile}
                </p>
              )}
            </div>

            {/* Conditional PIN Field */}
            {showPinField && (
              <div className="flex flex-col items-center mb-4 relative">
                <label
                  htmlFor="User_Pin"
                  className="text-black font-bold text-base sm:text-lg w-full text-left mb-1"
                >
                  पिन (PIN) <span className="text-red-500">*</span>
                </label>
                <input
                  type={showPin ? "text" : "password"} // 👁 toggle
                  placeholder="Enter 4 Digit Pin"
                  name="User_Pin"
                  onChange={handleChange}
                  value={authForm.User_Pin}
                  onKeyDown={handleKeyPress}
                  maxLength={4}
                  className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                />

                {/* 👁 Eye/EyeOff Toggle */}
                <button
                  type="button"
                  onClick={() => setShowPin((prev) => !prev)}
                  className="absolute right-3 top-[43px] text-gray-600 hover:text-gray-800"
                >
                  {showPin ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>

                {error.pin && (
                  <p className="text-red-500 text-sm mt-1 self-start">
                    {error.pin}
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end mt-6">
              <button
                onClick={handleLogin}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-semibold"
              >
                Login
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default MobileLogin;
