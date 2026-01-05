import React, { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import {
  getEstimations,
  updateEstimation,
  fetchUnreadMessagesCount,
} from "../../../services/Common";
import { useNavigate } from "react-router-dom";
import Navbar from "../../../components/common/Navbar";
import Footer from "../../../components/common/Footer";
interface EstimationRecord {
  Estimation_Production_ID: number;
  crop?: {
    Crop_ID: number;
    Crop_Name: string;
  };
  variety: { Variety_Name: string };
  quality: { Product_Quality_Name: string };
  areaUnit: { Area_Name: string };
  Area: string;
  Estimation_Production_From: string;
  Estimation_Production_To: string;
  qtyUnit: { Qty_Unit_Name: string };
  Actual_Production?: number | null;
  Self_Consumption?: number | null;
  Sell_Qty?: number | null;
  Available_Surpluss?: number | null;
  Rate?: number | null;
  Is_Active: number;
  _original?: EstimationRecord;
}

const LANG = {
  HINDI: "hi",
  ENGLISH: "en",
};

const EditActualaTable = () => {
  const [records, setRecords] = useState<EstimationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [language, setLanguage] = useState(LANG.HINDI);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const User_ID = Number(user?.User_ID);
  const selectedSeasonId = localStorage.getItem("selectedSeasonId"); // get season id

  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const seasonId = localStorage.getItem("seasonId"); // this is Year_Season_ID
  const [errors, setErrors] = useState<{ [key: number]: string }>({});
  //chnage in const withOriginal
  const fetchData = (pageNum = 1) => {
    setLoading(true);
    getEstimations({
      page: pageNum,
      limit: rowsPerPage,
      User_ID: Number(user?.User_ID),
      Year_Season_ID: seasonId,
      search: searchQuery,
    })
      .then((res) => {
        // if (res.data.success) {
        //   // 🔹 Yehaan console.log daalo
        //   console.log("👉 Raw API Data:", res.data.data);

        //   const withOriginal = res.data.data
        //     .filter((row: EstimationRecord) => Number(row.Is_Active) === 1)
        //     .map((row: EstimationRecord) => ({
        //       ...row,
        //       _original: JSON.parse(JSON.stringify(row)),
        //     }));

        //   console.log("👉 After Filter:", withOriginal); // 🔹 Aur ye bhi

        //   setRecords(withOriginal);
        //   setTotalPages(res.data.totalPages || 1);
        //   setTotalRecords(res.data.totalRecords || 0);
        // }
        if (res.data.success) {
          const activeData = res.data.data.filter(
            (row: EstimationRecord) => Number(row.Is_Active) === 1
          );

          const withOriginal = activeData.map((row: EstimationRecord) => ({
            ...row,
            _original: JSON.parse(JSON.stringify(row)),
          }));

          setRecords(withOriginal);

          // ✅ Active data ke hisaab se counts set karo
          setTotalRecords(activeData.length);
          setTotalPages(Math.ceil(activeData.length / rowsPerPage) || 1);
        }
      })
      .catch((err) => console.error("❌ Fetch error:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData(page);
  }, [page, rowsPerPage]); // ✅ jab search ya page change hoga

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

  // ✅ Input change par agar empty ho gaya toh pura data reload
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (value.trim() === "") {
      fetchData(1); // ✅ empty hone par reload
    }
  };
  const handleChange = (
    index: number,
    field: keyof EstimationRecord,
    value: string
  ) => {
    // ✅ Allow empty string for typing
    if (value === "") {
      const updated = [...records];
      updated[index][field] = null;
      // Recalculate Available_Surpluss
      const actual = parseFloat(String(updated[index].Actual_Production)) || 0;
      const self = parseFloat(String(updated[index].Self_Consumption)) || 0;
      const sold = parseFloat(String(updated[index].Sell_Qty)) || 0;
      let surplus = actual - self - sold;

      // ✅ Prevent negative Available_Surpluss
      updated[index].Available_Surpluss = surplus < 0 ? 0 : surplus;
      setRecords(updated);
      return;
    }

    // ✅ Convert to number
    let num = parseFloat(value);

    // ✅ Prevent negative numbers
    if (num < 0) num = 0;

    const updated = [...records];
    updated[index][field] = num;

    // Auto-calc Available Surplus
    const actual = parseFloat(String(updated[index].Actual_Production)) || 0;
    const self = parseFloat(String(updated[index].Self_Consumption)) || 0;
    const sold = parseFloat(String(updated[index].Sell_Qty)) || 0;
    let surplus = actual - self - sold;

    // ✅ Prevent negative Available_Surpluss
    updated[index].Available_Surpluss = surplus < 0 ? 0 : surplus;
    //updated[index].Available_Surpluss = surplus < 0 ? 0 : surplus;

    setRecords(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    //setSaving(true);

    const isValid = validateRows();
    if (!isValid) {
      setSaving(false);
      return;
    }

    // ✅ Sirf wahi rows filter karo jisme change hua hai
    const changedRows = records.filter(
      (row) =>
        JSON.stringify({
          Actual_Production: row.Actual_Production,
          Self_Consumption: row.Self_Consumption,
          Sell_Qty: row.Sell_Qty,
          Available_Surpluss: row.Available_Surpluss,
          Rate: row.Rate,
        }) !==
        JSON.stringify({
          Actual_Production: row._original?.Actual_Production,
          Self_Consumption: row._original?.Self_Consumption,
          Sell_Qty: row._original?.Sell_Qty,
          Available_Surpluss: row._original?.Available_Surpluss,
          Rate: row._original?.Rate,
        })
    );

    if (changedRows.length === 0) {
      Swal.fire({
        icon: "error",
        title: "Error!",
        html: `
      <span style="color: red;">
        कृपया आगे बढ़ने से पहले कम से कम एक फसल रिकॉर्ड जोड़ें या अपडेट करें
        <br />
        (Please add or update at least one crop record before proceeding.)
      </span>
    `,
        confirmButtonText: "OK",
        allowOutsideClick: false,
      });
      setSaving(false);
      return;
    }

    // ✅ Confirmation before save
    const confirmResult = await Swal.fire({
      title: "क्या आप निश्चित हैं? (Are you sure?)",
      text: "क्या आप सप्लाई सबमिट करना चाहते हैं? (Do you want to submit the supply?)",
      showCancelButton: true,
      confirmButtonText: "हाँ(Yes), submit",
      cancelButtonText: "नहीं (No)",
      allowOutsideClick: false,
    });

    if (!confirmResult.isConfirmed) {
      setSaving(false); // stop loader if cancelled
      return;
    }

    try {
      const updatePromises = changedRows.map((row) =>
        updateEstimation({
          Estimation_Production_ID: row.Estimation_Production_ID,
          Actual_Production: row.Actual_Production || null,
          Self_Consumption: row.Self_Consumption || null,
          Sell_Qty: row.Sell_Qty || null,
          Available_Surpluss: row.Available_Surpluss || 0,
          Rate: row.Rate || null,
        })
      );

      await Promise.all(updatePromises);
      const result = await Swal.fire({
        title: "Submitted!",
        text: "The data has been submitted successfully.",
        icon: "success",
        confirmButtonText: "OK",
        allowOutsideClick: false,
      });

      if (result.isConfirmed) {
        navigate("/home"); // ✅ sirf OK click par navigate
      }

      // ✅ Update snapshot after save
      setRecords((prev) =>
        prev.map((row) => ({
          ...row,
          _original: { ...row },
        }))
      );
    } catch (err) {
      console.error("❌ Bulk update error:", err);
      Swal.fire("Error", "Failed to update records.", "error");
    } finally {
      setSaving(false);
    }
  };
  const validateRows = () => {
    let newErrors: { [key: number]: string } = {};

    records.forEach((row, idx) => {
      const actual = row.Actual_Production ?? 0;
      const self = row.Self_Consumption ?? 0;
      const sold = row.Sell_Qty ?? 0;

      if (self + sold > actual) {
        newErrors[idx] =
          "स्वयं उपभोग और बिक्री की मात्रा वास्तविक उत्पादन से अधिक नहीं हो सकती (Self + Sell cannot exceed Actual Production).";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  if (loading) return <p className="text-center py-4">🔄 Loading records...</p>;

  const headers = [
    {
      key: "serial",
      hi: (
        <>
          क्रमांक <br /> (S.No.)
        </>
      ),
      en: "S.No.",
      render: (_: any, idx: number) => idx + 1 + (page - 1) * rowsPerPage,
    },
    {
      key: "crop",
      hi: (
        <>
          फसल <br /> (Crop)
        </>
      ),
      en: "Crop",
      render: (row: EstimationRecord) => row.crop?.Crop_Name || "-",
    },
    {
      key: "variety",
      hi: (
        <>
          किस्म <br /> (Variety)
        </>
      ),
      en: "Variety",
      render: (row: EstimationRecord) => row.variety?.Variety_Name || "-",
    },
    {
      key: "quality",
      hi: (
        <>
          गुणवत्ता <br /> (Quality)
        </>
      ),
      en: "Quality",
      render: (row: EstimationRecord) =>
        row.quality?.Product_Quality_Name || "-",
    },
    {
      key: "estimation",
      hi: (
        <>
          अनुमानित उत्पादन <br /> (Estimated Production)
        </>
      ),
      en: "Estimated Production",
      render: (row: EstimationRecord) =>
        `${row.Estimation_Production_From} – ${row.Estimation_Production_To} / ${row.qtyUnit?.Qty_Unit_Name}`,
    },
    {
      key: "actual",
      hi: (
        <>
          वास्तविक उत्पादन <br /> (Actual Production)
        </>
      ),
      en: "Actual Production",
      render: (row: EstimationRecord, idx: number) => (
        <input
          type="number"
          step="any"
          value={row.Actual_Production ?? ""}
          onChange={(e) =>
            handleChange(idx, "Actual_Production", e.target.value)
          }
          onWheel={(e) => e.currentTarget.blur()} // scroll disable
          className="w-32 p-2 border border-gray-300 rounded text-sm text-center
             [&::-webkit-inner-spin-button]:appearance-none
             [&::-webkit-outer-spin-button]:appearance-none
             [&::-moz-appearance]:textfield"
          placeholder="Enter Actual"
        />
      ),
    },
    {
      key: "selfUse",
      hi: (
        <>
          स्वयं के उपयोग <br /> (Self use)
        </>
      ),
      en: "Self use",
      render: (row: EstimationRecord, idx: number) => (
        <div className="flex flex-col items-center">
          <input
            type="number"
            step="any"
            value={row.Self_Consumption ?? ""}
            onChange={(e) =>
              handleChange(idx, "Self_Consumption", e.target.value)
            }
            onWheel={(e) => (e.target as HTMLInputElement).blur()} // ⛔ disables scroll increment
            className="w-32 p-2 border border-gray-300 rounded text-sm text-center
             [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            placeholder="Enter Self use"
          />
          {errors[idx] && (
            <span className="text-red-500 text-xs mt-1">{errors[idx]}</span>
          )}
        </div>
      ),
    },

    {
      key: "soldBySelf",
      hi: (
        <>
          स्वयं बेच दिया <br /> (Sold by Self)
        </>
      ),
      en: "Sold by Self",
      render: (row: EstimationRecord, idx: number) => (
        <div className="flex flex-col items-center">
          <input
            type="number"
            step="any"
            value={row.Sell_Qty ?? ""}
            onWheel={(e) => (e.target as HTMLInputElement).blur()} // ⛔ disables scroll increment
            onChange={(e) => handleChange(idx, "Sell_Qty", e.target.value)}
            className="w-32 p-2 border border-gray-300 rounded text-sm text-center
             [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            placeholder="Enter Sold"
          />
          {errors[idx] && (
            <span className="text-red-500 text-xs mt-1">{errors[idx]}</span>
          )}
        </div>
      ),
    },
    {
      key: "rate",
      hi: (
        <>
          भाव <br /> (Rate)
        </>
      ),
      en: "Rate",
      render: (row: EstimationRecord, idx: number) => (
        <input
          type="number"
          step="any"
          value={row.Rate ?? ""}
          onChange={(e) => handleChange(idx, "Rate", e.target.value)}
          onWheel={(e) => e.currentTarget.blur()} // scroll disable
          className="w-32 p-2 border border-gray-300 rounded text-sm text-center
             [&::-webkit-inner-spin-button]:appearance-none
             [&::-webkit-outer-spin-button]:appearance-none
             [&::-moz-appearance]:textfield"
          placeholder="Enter Rate"
        />
      ),
    },
    {
      key: "available",
      hi: (
        <>
          शेष उपलब्ध <br /> (Available Balance)
        </>
      ),
      en: "Available Balance",
      render: (row: EstimationRecord) => (
        <span className="inline-block w-32 p-2 border border-gray-300 rounded text-sm text-center bg-gray-50">
          {row.Available_Surpluss ?? 0}
        </span>
      ),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-cover bg-center relative bg-[#E4F5D5]">
      {/* ✅ Sticky Navbar */}
      <div className="sticky top-0 z-50 bg-[#E4F5D5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 bg-green-200">
          <Navbar userId={User_ID} unreadCount={unreadCount} />
        </div>
      </div>

      {/* ✅ Main Content fills height */}
      <div className="flex-1 flex flex-col">
        <div className="flex flex-col w-full max-w-6xl mx-auto p-4 bg-white rounded-lg shadow-md mt-5">
          {/* Breadcrumb */}
          <div className="mb-2 flex flex-col sm:flex-row justify-start gap-3">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <nav className="text-xl font-medium">
                <a
                  href="/home"
                  className="text-green-700 hover:underline  text-2xl"
                >
                  Home
                </a>
                <span className="text-gray-500  text-2xl">
                  {" "}
                  /Actual-Production
                </span>
              </nav>
            </div>
          </div>

          {/* Heading */}
          <h2 className="inline-block  font-bold mb-4 text-left text-gray-800 bg-green-100 py-2 px-3 rounded-md text-2xl">
            कटाई एवं वास्तविक उत्पादन (Harvesting and Actual production)
          </h2>

          {/* Search + Rows per page */}
          <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-3">
            <div className="relative">
              <svg
                onClick={() => fetchData(1)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 cursor-pointer"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 20 20"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"
                />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onKeyDown={(e) => e.key === "Enter" && fetchData(1)}
                placeholder="Search..."
                className="pl-10 pr-4 py-2 w-full border border-gray-400 rounded-full outline-none bg-white text-black placeholder-gray-500 shadow-sm focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-black-600">Show:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setPage(1);
                }}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
              >
                {[10, 25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size} rows
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="table-auto w-full border-collapse">
              <thead className="bg-green-50">
                <tr>
                  {headers.map((head) => (
                    <th
                      key={head.key}
                      className="border border-gray-300 px-3 py-2 text-center whitespace-nowrap font-semibold text-gray-700 text-lg"
                    >
                      {language === LANG.HINDI ? head.hi : head.en}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.map((row, idx) => (
                  <tr
                    key={row.Estimation_Production_ID}
                    className={idx % 2 === 0 ? "bg-gray-50" : "bg-white"}
                  >
                    {headers.map((col) => (
                      <td
                        key={col.key}
                        className="border border-gray-300 px-2 py-2 text-sm text-center"
                      >
                        {typeof col.render === "function"
                          ? col.render(row, idx)
                          : "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-3 w-full">
            <div className="text-sm text-gray-600">
              Showing {(page - 1) * rowsPerPage + 1} to{" "}
              {Math.min(page * rowsPerPage, totalRecords)} of {totalRecords}{" "}
              results
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page === 1}
                className={`px-3 py-1 rounded text-sm ${
                  page === 1
                    ? "bg-gray-200 cursor-not-allowed"
                    : "bg-blue-500 text-white hover:bg-blue-600"
                }`}
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 rounded text-sm ${
                    p === page
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 hover:bg-gray-300"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() =>
                  setPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={page === totalPages}
                className={`px-3 py-1 rounded text-sm ${
                  page === totalPages
                    ? "bg-gray-200 cursor-not-allowed"
                    : "bg-blue-500 text-white hover:bg-blue-600"
                }`}
              >
                Next
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-6 flex flex-col sm:flex-row justify-end gap-3">
            <button
              onClick={() => navigate("/home")}
              className="px-6 py-2 bg-brown-600 text-white rounded-lg font-medium hover:bg-brown-700 transition"
              style={{ backgroundColor: "#8B5E3C" }}
            >
              Back
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className={`bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition text-sm ${
                saving ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {saving ? "Saving..." : "Submit"}
            </button>
          </div>
        </div>
      </div>

      {/* ✅ Footer */}
      <div className="mt-auto  ">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 bg-[#E9FEEF]">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default EditActualaTable;
