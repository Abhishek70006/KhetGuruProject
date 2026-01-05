import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Swal from "sweetalert2";
import { LogOut, MessageSquare } from "lucide-react";
import SearchBar from "../../../components/common/SeachBar";
import logo from "../../assests/images/KhetGure (2) (1).png";

interface CommonNavbarProps {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  handleSearch: () => void;
  handleVoiceSearch: () => void;
  unreadCount?: number;
}

const CommonNavbar: React.FC<CommonNavbarProps> = ({
  searchQuery,
  setSearchQuery,
  handleSearch,
  handleVoiceSearch,
  unreadCount = 0,
}) => {
  const navigate = useNavigate();

  // ✅ Logout handler
  const handleLogout = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, Logout",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("user");
        Swal.fire("Logged Out!", "You have been logged out.", "success").then(
          () => navigate("/")
        );
      }
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white/80 backdrop-blur-md border-b border-green-100 sticky top-0 z-20 shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        {/* Logo & Title */}
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => navigate("/")}
        >
          <img
            src={logo}
            alt="Logo"
            className="h-14 sm:h-16 object-contain"
          />
          <div>
            <h1 className="text-xl font-bold text-gray-800">खेत गुरु</h1>
            <p className="text-sm text-gray-600">Khet Guru</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 justify-center px-6">
          <SearchBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            handleSearch={handleSearch}
            handleVoiceSearch={handleVoiceSearch}
          />
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          {/* Messages */}
          <div
            onClick={() => navigate("/messages")}
            className="relative cursor-pointer hover:bg-green-100 rounded-full p-2 transition"
          >
            <MessageSquare className="w-6 h-6 text-green-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-xl shadow-sm hover:bg-red-600 transition"
          >
            <LogOut className="w-5 h-5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 pb-3">
        <SearchBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          handleSearch={handleSearch}
          handleVoiceSearch={handleVoiceSearch}
        />
      </div>
    </motion.div>
  );
};

export default CommonNavbar;
