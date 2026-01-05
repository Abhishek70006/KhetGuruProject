import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SignInForm() {
  const [mobile, setMobile] = useState("");
  const [pin, setPin] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    // Static credentials for now
    const staticMobile = "9876543210";
    const staticPin = "1234";

    if (mobile === staticMobile && pin === staticPin) {
      localStorage.setItem("token", "dummy_token_123");
      navigate("/");
    } else {
      alert("Invalid Mobile Number or PIN");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 w-full max-w-sm">
        <h2 className="text-2xl font-semibold text-center text-gray-800 dark:text-white mb-6">
          Sign In
        </h2>
        <form onSubmit={handleLogin} className="space-y-4">
          {/* Mobile Number */}
          <div>
            <label className="block text-gray-700 dark:text-gray-300 mb-1">
              Mobile Number
            </label>
            <input
              type="tel"
              maxLength="10"
              placeholder="Enter your mobile number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring focus:ring-blue-400 dark:bg-gray-700 dark:text-white"
            />
          </div>

          {/* 4-digit PIN */}
          <div>
            <label className="block text-gray-700 dark:text-gray-300 mb-1">
              PIN
            </label>
            <input
              type="password"
              maxLength="4"
              placeholder="Enter 4-digit PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring focus:ring-blue-400 dark:bg-gray-700 dark:text-white"
            />
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
