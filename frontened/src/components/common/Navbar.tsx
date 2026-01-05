import React from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Mail } from "lucide-react";
import Swal from "sweetalert2";
import logo from "../../assests/images/khetgurunew.png";

const Navbar = ({ userId, unreadCount }) => {
  const navigate = useNavigate();

  // ✅ Logout handler
  const handleLogout = () => {
    Swal.fire({
      title: "क्या आप लॉगआउट करना चाहते हैं?",
      text: "आप लॉगआउट हो जाएंगे।",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "हाँ, लॉगआउट करें",
      cancelButtonText: "नहीं",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("user");
        localStorage.removeItem("loginTime");
        localStorage.removeItem("lastActivity");

        navigate("/"); // सीधे redirect
      }
    });
  };

  // ✅ Messages handler
  const handleMessagesClick = () => {
    if (userId) {
      navigate(`/message/${userId}`);
    } else {
      Swal.fire({
        icon: "warning",
        title: "लॉगिन आवश्यक",
        text: "कृपया पहले लॉगिन करें।",
      }).then(() => navigate("/"));
    }
  };

  return (
    <div className="sticky top-0 z-50  rounded-t-2xl">
      <div className="w-full px-4 py-2 flex items-center justify-between">
        {/* ✅ Logo (clickable & bigger) */}
        <div
          className="flex items-center cursor-pointer"
          onClick={() => navigate("/Home")}
        >
          <img
            src={logo}
            alt="Logo"
            className="h-14 sm:h-20 w-auto object-contain"
          />
        </div>

        {/* ✅ Title (optional) */}
        <div className="flex-1 text-center"></div>

        {/* ✅ Right Icons */}
        <div className="flex items-center gap-3">
          {/* Messages Button */}
          <button
            onClick={handleMessagesClick}
            className="relative p-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 transition"
          >
            <Mail className="w-6 h-6 text-white" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="p-2.5 rounded-lg bg-red-600 hover:bg-red-700 transition"
          >
            <LogOut className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
