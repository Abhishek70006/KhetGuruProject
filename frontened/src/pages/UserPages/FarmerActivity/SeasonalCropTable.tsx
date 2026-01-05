import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCropProductionRecords,
  activeInactiveSeasonalCrop,
  fetchUnreadMessagesCount,
} from "../../../services/Common";
import Swal from "sweetalert2";
import { HiOutlineClipboardDocument, HiOutlinePencil } from "react-icons/hi2";
import Navbar from "../../../components/common/Navbar";
import Footer from "../../../components/common/Footer";

// ✅ Month & Week Options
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

const weekOptions = [
  { value: 1, label: "पहला सप्ताह (1st Week) - तारीख 1 से 5" },
  { value: 2, label: "दूसरा सप्ताह (2nd Week) - तारीख 6 से 10" },
  { value: 3, label: "तीसरा सप्ताह (3rd Week) - तारीख 11 से 15" },
  { value: 4, label: "चौथा सप्ताह (4th Week) - तारीख 16 से 20" },
  { value: 5, label: "पाँचवाँ सप्ताह (5th Week) - तारीख 21 से 25" },
  { value: 6, label: "छठा सप्ताह (6th Week) - तारीख 26 से 31" },
];

// ✅ Helper functions
const getMonthLabel = (id: number) => {
  const m = monthOptions.find((month) => month.value === id);
  return m ? m.label : "-";
};

const getWeekLabel = (id: number) => {
  const w = weekOptions.find((week) => week.value === id);
  return w ? w.label : "-";
};

const ProductTable: React.FC = () => {
  const [productList, setProductList] = useState<any[]>([]);
  const [searchText, setSearchText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const User_ID = user?.User_ID;
  const [unreadCount, setUnreadCount] = useState(0);

  const navigate = useNavigate();

  // ✅ Fetch products
  const fetchProducts = async (page = 1, limit = rowsPerPage, search = "") => {
    try {
      const res = await getCropProductionRecords({ page, limit, search });
      if (res.data.success) {
        setProductList(res.data.data);
        setCurrentPage(res.data.currentPage);
        setTotalPages(res.data.totalPages);
        setTotal(res.data.totalRecords);
      } else {
        setProductList([]);
        Swal.fire("Error", "No products found", "warning");
      }
    } catch {
      Swal.fire("Error", "Failed to fetch products", "error");
    }
  };

  useEffect(() => {
    fetchProducts(currentPage, rowsPerPage, searchText);
  }, [rowsPerPage, currentPage]);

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

  const handleSearch = () => {
    setCurrentPage(1);

    let finalSearch = searchText.trim();
    if (finalSearch !== "") {
      const monthMatch = monthOptions.find((m) =>
        m.label.toLowerCase().includes(finalSearch.toLowerCase())
      );
      if (monthMatch) finalSearch = monthMatch.label;

      const weekMatch = weekOptions.find((w) =>
        w.label.toLowerCase().includes(finalSearch.toLowerCase())
      );
      if (weekMatch) finalSearch = weekMatch.label;
    }

    fetchProducts(1, rowsPerPage, finalSearch);
  };

  useEffect(() => {
    if (searchText.trim() === "") {
      fetchProducts(1, rowsPerPage, "");
    }
  }, [searchText]);

  const handleCopy = (product: any) => {
    navigate("/seasonalcrop", { state: { mode: "copy", data: product } });
  };

  const handleEdit = (product: any) => {
    navigate("/seasonalcrop", { state: { mode: "edit", data: product } });
  };

  const handleToggleStatus = async (id: number, status: number) => {
    const result = await Swal.fire({
      title: "क्या आप सुनिश्चित हैं? (Are you sure?)",
      text: `क्या आप इस रिकॉर्ड को ${
        status === 1 ? "सक्रिय (activate)" : "निष्क्रिय (deactivate)"
      } करना चाहते हैं?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "हाँ (Yes)",
      cancelButtonText: "नहीं (No)",
    });
    if (!result.isConfirmed) return;

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const res = await activeInactiveSeasonalCrop({
        Other_Crop_Production_ID: id,
        Is_Active: status,
        Update_By_User: user?.User_Name,
      });
      if (res.data.status === 200) {
        Swal.fire(
          "सफल (Success)",
          `फसल ${
            status ? "सक्रिय (Activated)" : "निष्क्रिय (Inactivated)"
          } कर दी गई है।`,
          "success"
        );

        setProductList((prev) =>
          prev.map((p) =>
            p.Other_Crop_Production_ID === id ? { ...p, Is_Active: status } : p
          )
        );
      }
    } catch {
      Swal.fire("Error", "Failed to update status", "error");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cover bg-center bg-[#E4F5D5] relative">
      {/* ✅ Sticky Navbar */}
      <div className="sticky top-0 z-50 bg-[#E4F5D5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 bg-green-200">
          <Navbar userId={User_ID} unreadCount={unreadCount} />
        </div>
      </div>

      {/* ✅ Main Content */}
      <div className="flex-grow">
        <div className="p-4 bg-white rounded-xl shadow-lg max-w-7xl mx-auto mt-4">
          <h2 className="text-xl font-semibold mb-4">
            फसल उत्पादन सूची (Crop Product List)
          </h2>

          {/* 🔍 Search + Rows per page */}
          <div className="mb-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex w-full lg:w-1/2">
              <input
                type="text"
                placeholder="Search..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="w-full px-4 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button
                onClick={handleSearch}
                className="px-6 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 transition"
              >
                Search
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">Show:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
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

          {/* 🟢 Table */}
          <div className="overflow-x-auto max-w-7xl mx-auto">
            <table className="w-full border border-gray-300 text-sm border-collapse">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-3 py-2 border">S.No</th>
                  <th className="px-3 py-2 border">फसल</th>
                  <th className="px-3 py-2 border">महीना</th>
                  <th className="px-3 py-2 border">वर्ष</th>
                  <th className="px-3 py-2 border">सप्ताह</th>
                  <th className="px-3 py-2 border">वेरायटी</th>
                  <th className="px-3 py-2 border">गुणवत्ता</th>
                  <th className="px-3 py-2 border">उपलब्ध मात्रा</th>
                  <th className="px-3 py-2 border">इकाई</th>
                  <th className="px-3 py-2 border">दर</th>
                  <th className="px-3 py-2 border">Status</th>
                  <th className="px-3 py-2 border">Action</th>
                </tr>
              </thead>
              <tbody>
                {productList.length > 0 ? (
                  productList.map((p, index) => (
                    <tr key={p.Other_Crop_Production_ID} className="border">
                      <td className="px-3 py-1 border">
                        {(currentPage - 1) * rowsPerPage + index + 1}
                      </td>
                      <td className="px-3 py-1 border">
                        {p.crops?.Crop_Name || "-"}
                      </td>
                      <td className="px-3 py-1 border">
                        {getMonthLabel(p.Month_ID)}
                      </td>
                      <td className="px-3 py-1 border">{p.Year || "-"}</td>
                      <td className="px-3 py-1 border">
                        {getWeekLabel(p.Weak_ID)}
                      </td>
                      <td className="px-3 py-1 border">
                        {p.variety?.Variety_Name || "-"}
                      </td>
                      <td className="px-3 py-1 border">
                        {p.quality?.Product_Quality_Name || "-"}
                      </td>
                      <td className="px-3 py-1 border">
                        {p.Available_Qty || "-"}
                      </td>
                      <td className="px-3 py-1 border">
                        {p.qtyUnit?.Qty_Unit_Name || "-"}
                      </td>
                      <td className="px-3 py-1 border">{p.Rate || "-"}</td>
                      <td className="px-3 py-1 border">
                        <button
                          onClick={() =>
                            handleToggleStatus(
                              p.Other_Crop_Production_ID,
                              p.Is_Active === 1 ? 0 : 1
                            )
                          }
                          className={`min-w-[100px] px-2 py-1 rounded text-white text-xs ${
                            p.Is_Active === 1
                              ? "bg-green-600 hover:bg-green-700"
                              : "bg-red-600 hover:bg-red-700"
                          }`}
                        >
                          {p.Is_Active === 1 ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-3 py-1 flex gap-2 justify-center">
                        <HiOutlineClipboardDocument
                          className="cursor-pointer text-yellow-500"
                          size={18}
                          onClick={() => handleCopy(p)}
                        />
                        <HiOutlinePencil
                          className="cursor-pointer text-blue-600"
                          size={18}
                          onClick={() => handleEdit(p)}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={12}
                      className="text-center px-4 py-2 border text-gray-500"
                    >
                      No products found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* 🔹 Pagination */}
          <div className="flex items-center justify-between gap-2 w-full sm:w-auto overflow-x-auto scrollbar-hide px-1 mt-6">
            <div className="text-sm text-gray-600">
              Showing {(currentPage - 1) * rowsPerPage + 1} to{" "}
              {Math.min(currentPage * rowsPerPage, total)} of {total} results
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 border rounded-lg disabled:opacity-50"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                <button
                  key={pg}
                  onClick={() => setCurrentPage(pg)}
                  className={`px-3 py-2 border rounded-lg ${
                    pg === currentPage ? "bg-blue-600 text-white" : ""
                  }`}
                >
                  {pg}
                </button>
              ))}
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="px-4 py-2 border rounded-lg disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>

          {/* Back button */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={() => navigate("/seasonalcrop")}
              className="px-6 py-2 bg-[#8B5A2B] text-white rounded-lg font-medium hover:bg-[#754823] transition"
            >
              Back
            </button>
          </div>
        </div>
      </div>

      {/* ✅ Footer */}
      <div className="mt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 bg-[#E9FEEF]">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default ProductTable;
