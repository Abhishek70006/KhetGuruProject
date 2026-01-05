import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { Copy, Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Select from "react-select";

import { useNavigate } from "react-router-dom";
import {
  fetchCropQuestionCategories,
  toggleCropQuestionCategoryStatus,
  GetAllActiveCropMaster,
  GetAllCropCategoriesInQuestions,
} from "../../../services/Common";

export default function CropQuestionCategoryTable() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);

  //  const [crops, setCrops] = useState<any[]>([]);

  const [showFilterModal, setShowFilterModal] = useState(false);
  const [crops, setCrops] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Fetch table data
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetchCropQuestionCategories(
        currentPage,
        rowsPerPage,
        searchTerm
      );
      const result = res.data;
      setData(result.data || []);
      setTotal(result.totalRecords);
      setTotalPages(result.totalPages);
    } catch (error) {
      console.error("❌ Fetch error:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, rowsPerPage, searchTerm]);

  const handleSearch = async () => {
    setSelectedCrop(""); // clear filter selection
    setSelectedCategory("");
    setCurrentPage(1);
    setLoading(true);

    try {
      // If search text is empty, send empty string to fetch all
      const searchValue = searchText.trim() || "";

      const res = await fetchCropQuestionCategories(
        1, // reset page to 1
        rowsPerPage,
        searchValue
      );
      setData(res.data.data || []);
      setTotal(res.data.totalRecords);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error("❌ Search fetch error:", err);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (searchText.trim() === "") {
      setSearchTerm(""); // reset search term
      setCurrentPage(1);
      fetchData(); // fetch all data
    }
  }, [searchText]);

  // Navigation
  const handleNavigate = (mode, item) => {
    navigate(
      `/admin/crop-question-category-form/0/${item.Crop_QuestionCategory_ID}`,
      {
        state: { mode, data: item },
      }
    );
  };

  // Toggle status
  const handleToggleStatus = async (Crop_QuestionCategory_ID, Is_Active) => {
    const newStatus = Is_Active === 1 ? 0 : 1;
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: `You want to ${
        newStatus ? "Activate" : "Inactivate"
      } this category?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: `Yes, ${newStatus ? "Activate" : "Inactivate"}`,
    });

    if (confirm.isConfirmed) {
      try {
        const res = await toggleCropQuestionCategoryStatus(
          Crop_QuestionCategory_ID,
          newStatus,
          "admin"
        );
        Swal.fire("Success", res.data.message, "success");
        fetchData();
      } catch (err) {
        Swal.fire("Warning", "Failed to update status", "error");
      }
    }
  };

  // Open filter modal
  const openFilterModal = async () => {
    try {
      const res = await GetAllActiveCropMaster();
      // res.data.data contains the array
      setCrops(res.data?.data || []);
      setShowFilterModal(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCropChange = async (cropId) => {
    setSelectedCrop(cropId);
    setSelectedCategory(""); // reset category

    if (cropId) {
      try {
        const res = await GetAllCropCategoriesInQuestions({
          Crop_list_ID: cropId,
        });
        // res.data.data contains the array
        setCategories(res.data?.data || []);
      } catch (err) {
        console.error(err);
        setCategories([]);
      }
    } else {
      setCategories([]);
    }
  };

  const applyFilter = async () => {
    if (selectedCrop && selectedCategory) {
      setShowFilterModal(false);
      setCurrentPage(1);
      setLoading(true);

      try {
        const res = await fetchCropQuestionCategories(
          currentPage,
          rowsPerPage,
          "",
          {
            Crop_list_ID: selectedCrop,
            Crop_Category_ID: selectedCategory,
          }
        );
        setData(res.data.data || []);
        setTotal(res.data.totalRecords);
        setTotalPages(res.data.totalPages);
      } catch (err) {
        console.error("❌ Filter fetch error:", err);
      }

      setLoading(false);
    } else {
      Swal.fire("Warning", "Please select both crop and category", "warning");
    }
  };

  return (
    <div>
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="rounded-xl border bg-white shadow-lg overflow-hidden">
          <div style={{ backgroundColor: "#2F3E55" }} className="px-6 py-4">
            <h2 className="text-xl font-bold text-white">
              Crop Question Category
            </h2>
          </div>

          <div className="p-6">
            {/* Search & Rows & Filter */}
            <div className="mb-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="flex w-full lg:w-1/2">
                <input
                  type="text"
                  placeholder="Search category name..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="w-full px-4 py-3 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <button
                  onClick={handleSearch}
                  className="px-6 py-3 bg-[#2F3E55] text-white rounded-r-lg hover:bg-[#3F506B] transition"
                >
                  Search
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button onClick={openFilterModal} className="p-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="50"
                    height="54"
                    viewBox="0 0 24 24"
                    fill="#006400" // dark green
                  >
                    <path d="M3 4h18l-7 8v6l-4 2v-8L3 4z" />
                  </svg>
                </button>
                <span className="text-lg text-black">Show:</span>
                <select
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
                >
                  {[50, 100, 150, 200].map((size) => (
                    <option key={size} value={size}>
                      {size} rows
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableCell
                      isHeader
                      className="text-center font-semibold w-20"
                    >
                      S.No
                    </TableCell>

                    <TableCell isHeader className="font-semibold">
                      Crop Name
                    </TableCell>
                    <TableCell isHeader className="font-semibold">
                      Stages Name
                    </TableCell>
                    <TableCell isHeader className="text-center font-semibold">
                      Status
                    </TableCell>
                    <TableCell isHeader className="text-center font-semibold">
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-8 text-gray-500"
                      >
                        Loading data...
                      </td>
                    </tr>
                  ) : data.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-8 text-gray-500"
                      >
                        No records found.
                      </td>
                    </tr>
                  ) : (
                    data.map((item, index) => (
                      <TableRow
                        key={item.Crop_QuestionCategory_ID}
                        className="hover:bg-gradient-to-r from-[#E8EBF0] to-[#F2F4F8] transition"
                      >
                        <TableCell className="py-4 px-6 text-right">
                          {(currentPage - 1) * rowsPerPage + index + 1}
                        </TableCell>

                        <TableCell className="text-left py-4 px-6">
                          {item.crop_master?.Crop_Name || "-"}
                        </TableCell>
                        <TableCell className="text-left py-4 px-6">
                          {item.CropCategory?.Crop_Category_Name || "-"}
                        </TableCell>
                        <TableCell className="text-center">
                          <button
                            onClick={() =>
                              handleToggleStatus(
                                item.Crop_QuestionCategory_ID,
                                item.Is_Active
                              )
                            }
                            className={`px-2 py-0.5 text-white font-semibold transition text-xs rounded-sm ${
                              item.Is_Active === 1
                                ? "bg-[#157347] hover:bg-[#16A03E]"
                                : "bg-[#BB2D3B] hover:bg-[#FF5C5C]"
                            }`}
                          >
                            {item.Is_Active === 1 ? "Active" : "Inactive"}
                          </button>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"
                              onClick={() => handleNavigate("copy", item)}
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              className="p-2 text-green-600 hover:bg-green-100 rounded-lg"
                              onClick={() => handleNavigate("edit", item)}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between gap-2 w-full sm:w-auto overflow-x-auto scrollbar-hide px-1 mt-6 px-2">
              <div className="text-sm text-gray-600">
                Showing {(currentPage - 1) * rowsPerPage + 1} to{" "}
                {Math.min(currentPage * rowsPerPage, total)} of {total} results
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="px-4 py-2 border rounded-lg disabled:opacity-50"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-2 border rounded-lg ${
                        page === currentPage ? "bg-blue-600 text-white" : ""
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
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
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="py-4 text-center text-lg text-gray-800">
        Powered by{" "}
        <span className="font-semibold text-black">GeeCom India</span>
        <br />
        <span className="font-semibold text-black text-gray-600">
          {" "}
          © Copyright {new Date().getFullYear()}
        </span>
      </div>

      {/* Filter Modal */}
      {showFilterModal && (
        <div
          className="fixed inset-0 flex justify-center items-center z-50 pt-20 pointer-events-none border border-gray-900"
          style={{ borderWidth: "3px" }}
        >
          <div className="bg-white p-6 rounded-lg w-96 pointer-events-auto shadow-lg border border-black">
            <h2 className="text-lg font-bold mb-4">
              Filter by Crop & Category
            </h2>

            {/* Crop Section */}
            <div className="p-4 border border-gray-900 rounded-md mb-4 shadow-md">
              <label className="block mb-2 font-medium text-gray-700">
                Select Crop
              </label>
              <Select
                value={
                  selectedCrop
                    ? {
                        value: selectedCrop,
                        label: crops.find(
                          (c) => c.Crop_list_ID === selectedCrop
                        )?.Crop_Name,
                      }
                    : null
                }
                onChange={(option) =>
                  handleCropChange(option ? option.value : "")
                }
                options={crops.map((crop) => ({
                  value: crop.Crop_list_ID,
                  label: crop.Crop_Name,
                }))}
                placeholder="-- Select Crop --"
                isClearable
              />
            </div>

            {/* Category Section */}
            <div className="p-4 border border-gray-900 rounded-md mb-4 shadow-md">
              <label className="block mb-2 font-medium text-gray-700">
                Select Category
              </label>
              <Select
                value={
                  selectedCategory
                    ? {
                        value: selectedCategory,
                        label: categories.find(
                          (cat) => cat.Crop_Stages_ID === selectedCategory
                        )?.Crop_Category_Name,
                      }
                    : null
                }
                onChange={(option) =>
                  setSelectedCategory(option ? option.value : "")
                }
                options={categories.map((cat) => ({
                  value: cat.Crop_Stages_ID,
                  label: cat.Crop_Category_Name,
                }))}
                placeholder="-- Select Category --"
                isClearable
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-between gap-3">
              <button
                onClick={() => {
                  setSelectedCrop("");
                  setSelectedCategory("");
                  setCurrentPage(1);
                  setSearchTerm("");
                  fetchData();
                }}
                className="px-4 py-2 border rounded-lg bg-gray-200 hover:bg-gray-300"
              >
                Clear Filter
              </button>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowFilterModal(false)}
                  className="px-4 py-2 border border-black rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={applyFilter}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
