import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import farmer from "../../assests/images/farmergg.png";
import crop from "../../assests/images/crop.svg";
import stages from "../../assests/images/growth.png";

import {
  fetchActiveUsers,
  fetchCropMaster,
  fetchCropQuestionCategories,
} from "../../services/Common";

export default function Home() {
  const [totalCrops, setTotalCrops] = useState(0);
  const [totalActiveUsers, setTotalActiveUsers] = useState(0);
  const [totalActiveQuestionCategories, setTotalActiveQuestionCategories] =
    useState(0);

  const navigate = useNavigate();
  const [userName, setUserName] = useState("");

  const logout = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out of the admin panel.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, logout",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("loginTime");
        localStorage.removeItem("token");
        toast.info("Session expired. Please log in again.", {
          position: "top-right",
        });
        navigate("/admin/login");
      }
    });
  };

  // Get username
  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    if (storedName) {
      setUserName(storedName);
    }
  }, []);

  // Fetch Active Users
  useEffect(() => {
    fetchActiveUsers()
      .then((res) => {
        setTotalActiveUsers(res.data.total);
      })
      .catch((err) => {
        console.error("Failed to fetch active users:", err);
      });
  }, []);

  // Fetch Crops & Categories
  useEffect(() => {
    fetchCropMaster(1, 1000)
      .then((res) => {
        setTotalCrops(res.data.data.length);
      })
      .catch((err) => {
        console.error("Failed to fetch crops:", err);
      });

    fetchCropQuestionCategories(1, 1000)
      .then((res) => {
        setTotalActiveQuestionCategories(res.data.data.length);
      })
      .catch((err) => {
        console.error("Failed to fetch active categories:", err);
      });
  }, []);

  const stats = [
    {
      title: "Farmers",
      value: totalActiveUsers,
      icon: farmer,
      path: "/admin/User-tables",
    },
    {
      title: "Total Crops",
      value: totalCrops,
      icon: crop,
      path: "/admin/crop-master-table",
    },
    {
      title: "Active Crop Stages Assignment",
      value: totalActiveQuestionCategories,
      icon: stages,
      path: "/admin/crop-question-category-table",
    },
  ];

  return (
    <>
      {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-center gap-3 p-4 bg-[#2F3E55] text-white shadow-md">
        <h1 className="text-2xl font-bold tracking-wide">🌱 Admin Dashboard</h1>
        <button
          onClick={logout}
          className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg font-medium transition"
        >
          Logout
        </button>
      </header>

      <title>GeeCom India | किसानों का दोस्त - Admin Dashboard</title>
      <meta
        name="description"
        content="Admin dashboard for managing crops, users, and farmer feedback"
      />

      {/* Welcome Banner */}
      <div className="grid grid-cols-12 gap-4 md:gap-6 p-4">
        <div className="col-span-12 bg-gradient-to-r from-green-100 to-green-50 p-6 rounded-2xl shadow-md">
          <h2 className="text-2xl md:text-3xl font-bold text-green-800">
            Welcome, {userName || "Admin"} 👋
          </h2>
          <p className="text-gray-700 mt-2 text-sm md:text-base">
            Empowering Farmers – Monitor, Manage & Grow!
          </p>
        </div>

        {/* Stats Cards */}
        <div className="col-span-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-4">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              onClick={() => navigate(stat.path)}
              className="bg-green-100 p-6 rounded-2xl shadow hover:shadow-lg hover:scale-105 transition cursor-pointer text-center"
            >
              {/* Centered icon */}
              <div className="mb-3 flex justify-center items-center">
                <img
                  src={stat.icon}
                  alt={stat.title}
                  className="w-12 h-12 object-contain bg-green-100"
                />
              </div>
              <h3 className="text-base font-medium text-gray-600">
                {stat.title}
              </h3>
              <p className="text-2xl font-bold text-green-700 mt-1">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-sm text-gray-500 mt-10 mb-6">
        © {new Date().getFullYear()} Made in India by{" "}
        <span className="font-semibold text-gray-700">GeeCom India</span> –{" "}
        किसानों का दोस्त 🌾 | Admin Panel
      </footer>
    </>
  );
}
