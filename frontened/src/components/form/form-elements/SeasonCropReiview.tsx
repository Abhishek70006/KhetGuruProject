// import React, { useState, useEffect } from "react";
// import Select from "react-select";

// const FilterForm = () => {
//   // 🔹 Generate Year options 2025-2035
//   const yearOptions = Array.from({ length: 11 }, (_, i) => ({
//     value: 2025 + i,
//     label: `${2025 + i}`,
//   }));

//   const monthOptions = [
//     { value: 1, label: "January" },
//     { value: 2, label: "February" },
//     { value: 3, label: "March" },
//     { value: 4, label: "April" },
//     { value: 5, label: "May" },
//     { value: 6, label: "June" },
//     { value: 7, label: "July" },
//     { value: 8, label: "August" },
//     { value: 9, label: "September" },
//     { value: 10, label: "October" },
//     { value: 11, label: "November" },
//     { value: 12, label: "December" },
//   ];

//   const [selectedYear, setSelectedYear] = useState(null);
//   const [selectedMonth, setSelectedMonth] = useState(null);

//   // 🔹 Load saved selections from localStorage on mount
//   useEffect(() => {
//     const savedYear = localStorage.getItem("selectedYear");
//     const savedMonth = localStorage.getItem("selectedMonth");

//     if (savedYear) {
//       setSelectedYear({ value: parseInt(savedYear), label: savedYear });
//     }
//     if (savedMonth) {
//       const monthLabel = monthOptions.find(
//         (m) => m.value === parseInt(savedMonth)
//       )?.label;
//       if (monthLabel) {
//         setSelectedMonth({ value: parseInt(savedMonth), label: monthLabel });
//       }
//     }
//   }, []);

//   const handleSave = () => {
//     if (selectedYear) localStorage.setItem("selectedYear", selectedYear.value);
//     if (selectedMonth)
//       localStorage.setItem("selectedMonth", selectedMonth.value);

//     console.log("Saved filters to localStorage:", selectedYear, selectedMonth);
//    Navigate("/admin/")
//   };

//   return (
//     <div className="p-6 bg-white rounded shadow space-y-4 max-w-md mx-auto mt-10">
//       <Select
//         options={yearOptions}
//         value={selectedYear}
//         onChange={setSelectedYear}
//         placeholder="Select Year"
//       />
//       <Select
//         options={monthOptions}
//         value={selectedMonth}
//         onChange={setSelectedMonth}
//         placeholder="Select Month"
//       />
//       <button
//         type="button"
//         className="px-4 py-2 bg-green-700 text-white rounded"
//         onClick={handleSave}
//       >
//         Save Selection
//       </button>
//     </div>
//   );
// };

// export default FilterForm;

import React, { useState } from "react";
import Select from "react-select";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const FilterForm = () => {
  const navigate = useNavigate();

  // 🔹 Generate Year options 2025-2035
  const yearOptions = Array.from({ length: 11 }, (_, i) => ({
    value: 2025 + i,
    label: `${2025 + i}`,
  }));

  const monthOptions = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  const [selectedYear, setSelectedYear] = useState<any>(null);
  const [selectedMonth, setSelectedMonth] = useState<any>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedYear || !selectedMonth) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please select both Year and Month ❌",
      });
      return;
    }

    // ✅ Save to localStorage
    localStorage.setItem("selectedYear", selectedYear.value);
    localStorage.setItem("selectedMonth", selectedMonth.value);

    navigate("/admin/Seasonal-Crop");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="relative w-full max-w-5xl bg-white/90 rounded-2xl shadow-lg p-6 border border-black">
        <div>
          <h2 className="text-xl font-bold text-green-800 mb-6 mt-5 text-center">
            वर्ष एवं माह चुनें (Select Year & Month)
          </h2>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Year Select */}
          <div className="p-4 bg-white rounded-md border border-green-200 shadow-sm">
            <label className="font-semibold text-green-800 block mb-1 text-lg">
              वर्ष (Year)<span className="text-red-500">*</span>
            </label>
            <Select
              options={yearOptions}
              value={selectedYear}
              onChange={setSelectedYear}
              placeholder="Select Year"
            />
          </div>

          {/* Month Select */}
          <div className="p-4 bg-white rounded-md border border-green-200 shadow-sm">
            <label className="font-semibold text-green-800 block mb-1 text-lg">
              माह (Month)<span className="text-red-500">*</span>
            </label>
            <Select
              options={monthOptions}
              value={selectedMonth}
              onChange={setSelectedMonth}
              placeholder="Select Month"
            />
          </div>

          {/* Save Button */}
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

export default FilterForm;
