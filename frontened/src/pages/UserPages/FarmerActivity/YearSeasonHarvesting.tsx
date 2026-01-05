import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Select from "react-select";
import {
  getYearSeasonDescriptions,
  fetchUnreadMessagesCount,
} from "../../../services/Common";
import logo from "../../../assests/images/khetgurunew.png";
import Navbar from "../../../components/common/Navbar";
import Footer from "../../../components/common/Footer";

const YearSeasonHarvestingForm = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const User_ID = user?.User_ID;
  const [selectedOption, setSelectedOption] = useState(null);
  const [options, setOptions] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // 🔹 Fetch Year-Season list from backend
  // 🔹 Fetch Year-Season list from backend
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const res = await getYearSeasonDescriptions();
        if (res.data.success) {
          const formatted = res.data.data.map((item: any) => ({
            value: item.Year_Season_ID,
            label: item.Description,
          }));
          setOptions(formatted);

          // Agar seasonId hai aur user Menu se nahi aaya → auto-fill
          const savedSeasonId = localStorage.getItem("seasonId");
          if (savedSeasonId) {
            const preselected = formatted.find(
              (opt) => String(opt.value) === String(savedSeasonId)
            );
            if (preselected) {
              setSelectedOption(preselected);
            }
          }
        }
      } catch (error) {
        console.error("Dropdown fetch error:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to load Year & Season list ❌",
        });
      }
    };

    fetchOptions();
  }, []);

  // ✅ Fetch unread messages
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const response = await fetchUnreadMessagesCount({ User_ID: User_ID });
        if (response.data?.status === 200) {
          setUnreadCount(Number(response.data.data) || 0);
        }
      } catch (error) {
        console.error("Failed to fetch unread messages:", error);
      }
    };

    if (User_ID) fetchUnreadCount();
  }, [User_ID]);
  // 🔹 Handle Submit
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!selectedOption) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please select a Season.",
      });
      return;
    }

    // Store selected Year_Season_ID in localStorage
    localStorage.setItem("seasonId", selectedOption.value);

    // Redirect
    navigate("/edit-actuals");
  };
  return (
    <div className="min-h-screen flex flex-col bg-cover bg-center relative bg-[#E4F5D5]">
      {/* ✅ Sticky Navbar */}
      <div className="sticky top-0 z-50 bg-[#E4F5D5] ">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 bg-green-200">
          <Navbar userId={User_ID} unreadCount={unreadCount} />
        </div>
      </div>

      {/* ✅ Main Content */}
      <div className="flex justify-center items-center flex-1 px-4">
        <div className="relative w-full max-w-5xl bg-white/90 rounded-2xl shadow-lg p-6">
          {/* Header */}
          <div>
            <nav className="text-xl font-medium">
              <a
                href="/home"
                className="text-green-700 hover:underline  text-2xl"
              >
                Home
              </a>
              <span className="text-gray-500  text-2xl"> / Menus</span>
            </nav>
            <h2 className="text-xl font-bold text-green-800 mb-6 mt-5">
              वर्ष एवं सीजन चुनें (Select Year & Season)
            </h2>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Season Select */}
            <div className="p-4 bg-white rounded-md border border-green-200 shadow-sm">
              <label className="font-semibold text-green-800 block mb-1 text-lg">
                सीजन (Season)<span className="text-red-500">*</span>
              </label>
              <Select
                options={options}
                value={selectedOption}
                onChange={setSelectedOption}
                placeholder="Select Season"
              />
            </div>

            <div className="flex justify-end gap-3">
              {/* Back Button */}
              <button
                onClick={() => navigate("/home")}
                type="button"
                className="px-6 py-2 bg-brown-600 text-white rounded-lg font-medium hover:bg-brown-700 transition"
                style={{ backgroundColor: "#8B5E3C" }} // Brown shade
              >
                Back
              </button>

              {/* Submit Button */}
              <button
                type="submit"
                className="px-6 py-2 bg-green-700 text-white rounded-lg font-medium hover:bg-green-800 transition"
              >
                Save & Next
              </button>
            </div>
          </form>

          {/* Footer */}
        </div>
      </div>
      <div className=" mt-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 bg-[#E9FEEF]">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default YearSeasonHarvestingForm;
