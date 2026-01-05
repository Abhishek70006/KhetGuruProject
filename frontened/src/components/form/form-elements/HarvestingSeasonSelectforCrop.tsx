import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Select from "react-select";
import { getYearSeasonDescriptions } from "../../../services/Common";

const HarvestingSeasonSelectforCrop = () => {
  const navigate = useNavigate();
  const [selectedOption, setSelectedOption] = useState(null);
  const [options, setOptions] = useState([]);

  // Fetch Year-Season list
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

  // Handle Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedOption) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please select a Season.",
      });
      return;
    }

    // Save selection in localStorage
    localStorage.setItem("seasonId", selectedOption.value);

    navigate("/admin/Harvesting-data");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div
        className="relative w-full max-w-5xl bg-white/90 rounded-2xl shadow-lg p-6 border border-black 
                  max-h-[80vh] overflow-y-auto"
      >
        <div>
          <h2 className="text-xl font-bold text-green-800 mb-6 mt-5 text-center">
            वर्ष एवं सीजन चुनें (Select Year & Season)
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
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
            <button
              type="submit"
              className="px-6 py-2 bg-green-700 text-white rounded-lg font-medium hover:bg-green-800 transition"
            >
              Next
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HarvestingSeasonSelectforCrop;
