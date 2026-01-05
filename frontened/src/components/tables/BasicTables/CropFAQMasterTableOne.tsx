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
  GetQuestionAnswersMaster,
  ActiveInactiveQuestionAnswerMaster,
  GetAllActiveCropMaster,
  GetAllActiveCropQuestionCategoryMaster,
} from "../../../services/Common";

import sanitizeHtml from "sanitize-html";

interface CropQA {
  Crop_QuestionAnswer_ID: number;
  Crop_list_ID: number;
  Crop_QuestionCategory_ID: number;
  Question_Text: string;
  Answer_Text: string;
  ImageUrl?: string;
  VideoUrl?: string;
  Is_Active: number;
  CropMaster?: {
    Crop_list_ID: number;
    Crop_Name: string;
  };
  CropQuestionCategory?: {
    Crop_QuestionCategory_ID: number;
    Crop_Stages_ID: number;
    CropCategory?: {
      Crop_Category_Name: string;
    };
    Crop_Category_Name?: string; // fallback अगर nested ना हो
  };
}

export default function CropQuestionAnswerTable() {
  const navigate = useNavigate();
  const [data, setData] = useState<CropQA[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [crops, setCrops] = useState([]);

  // const [showFilterModal, setShowFilterModal] = useState(false);
  //  const [showFilterModal, setShowFilterModal] = useState(false);
  //  const [crops, setCrops] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await GetQuestionAnswersMaster({
        page: currentPage,
        limit: rowsPerPage,
        search: searchTerm,
        ...(selectedCrop && { Crop_list_ID: selectedCrop }),
        ...(selectedCategory && { Crop_QuestionCategory_ID: selectedCategory }), // ✅ fixed
      });

      if (res && res.data) {
        const result = res.data;
        setData(result.data || []);
        setTotal(result.total || 0);
        setTotalPages(result.totalPages || 0);
      } else {
        setData([]);
        setTotal(0);
        setTotalPages(0);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, rowsPerPage, searchTerm]);

  const handleSearch = () => {
    setSearchTerm(searchText.trim());
    setCurrentPage(1);
  };

  useEffect(() => {
    if (searchText.trim() === "") {
      setSearchTerm("");
      setCurrentPage(1);
    }
  }, [searchText]);

  const handleToggleStatus = async (id: number, isActive: number) => {
    const newStatus = isActive === 1 ? 0 : 1;

    // ✅ Confirmation popup
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: `You want to ${
        newStatus ? "Activate" : "Inactivate"
      } this question-answer?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: `Yes, ${newStatus ? "Activate" : "Inactivate"}`,
      cancelButtonText: "Cancel",
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      allowOutsideClick: false,
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await ActiveInactiveQuestionAnswerMaster({
        Crop_QuestionAnswer_ID: id,
        Is_Active: newStatus,
        Add_Update_By_User: "admin",
      });

      // ✅ Success message with dynamic text
      await Swal.fire({
        title: "Success",
        text: `The question-answer has been successfully ${
          newStatus ? "Activated" : "Inactivated"
        }.`,
        icon: "success",
        allowOutsideClick: false,
      });

      fetchData(); // refresh table
    } catch (err) {
      console.error("Update status error:", err);
      Swal.fire("Error", "Failed to update status", "error");
    }
  };

  // New state for popup
  const [popupContent, setPopupContent] = useState<{
    title: string;
    text: string;
  } | null>(null);

  // Function to render text with read more (opens popup)
  const [expandedItems, setExpandedItems] = useState<{ [id: number]: boolean }>(
    {}
  );
  // Function define karo
  const handleNavigation = (mode: "copy" | "edit", item: CropQA) => {
    navigate(`/admin/crop-FAQ/0/${item.Crop_QuestionAnswer_ID}`, {
      state: { mode, data: item },
    });
  };

  const toggleExpand = (id: number) => {
    setExpandedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderTextWithReadMore = (htmlText: string, title: string) => {
    if (!htmlText) return "NA";

    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = htmlText;
    const plainText = tempDiv.textContent || tempDiv.innerText || "";

    const words = plainText.split(" ");
    const maxWords = 4; // 👈 5–6 words tak hi dikhayenge
    const preview =
      words.length > maxWords
        ? words.slice(0, maxWords).join(" ") + "..."
        : plainText;

    return (
      <div>
        <span>{preview}</span>
        {words.length > maxWords && (
          <button
            className="ml-2 text-blue-600 underline text-sm"
            onClick={() =>
              setPopupContent({
                title,
                text: sanitizeHtml(htmlText),
              })
            }
          >
            Read More
          </button>
        )}
      </div>
    );
  };

  useEffect(() => {
    if (!popupContent) return;

    const handleScroll = () => {
      setPopupContent(null);
    };

    window.addEventListener("scroll", handleScroll);

    // cleanup
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [popupContent]);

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

  // 🔹 Crop Change पर categories लाना
  const handleCropChange = async (cropId: string) => {
    setSelectedCrop(cropId);
    setSelectedCategory(""); // reset category

    if (cropId) {
      try {
        const res = await GetAllActiveCropQuestionCategoryMaster(cropId); // ✅ सिर्फ id पास करो
        setCategories(res.data?.data || []);
      } catch (err) {
        console.error("Category fetch error:", err);
        setCategories([]);
      }
    } else {
      setCategories([]);
    }
  };

  // 🔹 Filter Apply
  const applyFilter = async () => {
    if (!selectedCrop || !selectedCategory) {
      Swal.fire("Warning", "Please select both crop and category", "warning");
      return;
    }

    setShowFilterModal(false);
    setCurrentPage(1);
    setLoading(true);

    try {
      const res = await GetQuestionAnswersMaster({
        page: 1,
        limit: rowsPerPage,
        search: "",
        Crop_list_ID: selectedCrop,
        Crop_QuestionCategory_ID: selectedCategory,
      });

      setData(res.data?.data || []);
      setTotal(res.data?.total || 0);
      setTotalPages(res.data?.totalPages || 0);
    } catch (err) {
      console.error("❌ Filter fetch error:", err);
    }

    setLoading(false);
  };

  return (
    <div>
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="rounded-xl border bg-white shadow-lg overflow-hidden">
          <div style={{ backgroundColor: "#2F3E55" }} className="px-6 py-4">
            <h2 className="text-xl font-bold text-white">Crop Q&A Master</h2>
          </div>

          <div className="p-6">
            {/* Search & Rows */}
            <div className="mb-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="flex w-full lg:w-1/2">
                <input
                  type="text"
                  placeholder="Search questions..."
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
                  <TableRow className="bg-gray-50 h-10 border border-2">
                    <TableCell
                      isHeader
                      className="text-center font-semibold w-20 text-lg"
                    >
                      S.No
                    </TableCell>

                    <TableCell isHeader className=" text-lg font-semibold">
                      Crop
                    </TableCell>
                    <TableCell isHeader className=" text-lg font-semibold">
                      Category
                    </TableCell>
                    <TableCell isHeader className=" text-lg font-semibold">
                      Question
                    </TableCell>
                    <TableCell isHeader className=" text-lg font-semibold">
                      Answer
                    </TableCell>
                    <TableCell isHeader className="text-lg font-semibold">
                      Image
                    </TableCell>
                    <TableCell isHeader className=" text-lg font-semibold">
                      Video
                    </TableCell>
                    <TableCell
                      isHeader
                      className=" text-lg text-center font-semibold"
                    >
                      Status
                    </TableCell>
                    <TableCell
                      isHeader
                      className="text-center font-semibold text-lg"
                    >
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center py-8 text-gray-500"
                      >
                        Loading data...
                      </td>
                    </tr>
                  ) : data.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center py-8 text-gray-500"
                      >
                        No records found.
                      </td>
                    </tr>
                  ) : (
                    data.map((item, index) => (
                      <TableRow
                        key={item.Crop_QuestionAnswer_ID}
                        className="hover:bg-gradient-to-r from-[#E8EBF0] to-[#F2F4F8] transition"
                      >
                        <TableCell className="py-4 px-6 text-right">
                          {(currentPage - 1) * rowsPerPage + index + 1}
                        </TableCell>

                        <TableCell className="text-left py-4 px-6">
                          {item.CropMaster?.Crop_Name || "NA"}
                        </TableCell>

                        <TableCell className="text-left py-4 px-6">
                          {item.CropQuestionCategory?.CropCategory
                            ?.Crop_Category_Name || "NA"}
                        </TableCell>

                        {/* <TableCell className="py-4 px-6">
                        {renderTextWithReadMore(
                          item.Question_Text,
                          item.Crop_QuestionAnswer_ID
                        )}
                      </TableCell>

                      <TableCell className="py-4 px-6">
                        {renderTextWithReadMore(
                          item.Answer_Text,
                          item.Crop_QuestionAnswer_ID
                        )}
                      </TableCell> */}
                        <TableCell className="py-4 px-6 text-left">
                          {renderTextWithReadMore(
                            item.Question_Text,
                            "Question"
                          )}
                        </TableCell>

                        <TableCell className="py-4 px-6 text-left">
                          {renderTextWithReadMore(item.Answer_Text, "Answer")}
                        </TableCell>

                        <TableCell className="py-4 px-6">
                          {item.ImageUrl ? (
                            <a
                              href={item.ImageUrl}
                              target="_blank"
                              className="text-blue-600 underline"
                            >
                              View
                            </a>
                          ) : (
                            "N/A"
                          )}
                        </TableCell>
                        <TableCell className="py-4 px-6">
                          {item.VideoUrl ? (
                            <a
                              href={item.VideoUrl}
                              target="_blank"
                              className="text-blue-600 underline"
                            >
                              Watch
                            </a>
                          ) : (
                            "N/A"
                          )}
                        </TableCell>

                        <TableCell className="text-center">
                          <button
                            onClick={() =>
                              handleToggleStatus(
                                item.Crop_QuestionAnswer_ID,
                                item.Is_Active
                              )
                            }
                            className={`px-2 py-0.5 text-white font-semibold transition text-xs rounded-sm
                      ${
                        item.Is_Active === 1
                          ? "bg-[#157347] hover:bg-[#16A03E]" // Active: green
                          : "bg-[#BB2D3B] hover:bg-[#FF5C5C]" // Inactive: red
                      }`}
                          >
                            {item.Is_Active === 1 ? "Active" : "Inactive"}
                          </button>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"
                              onClick={() => handleNavigation("copy", item)}
                            >
                              <Copy className="w-4 h-4" />
                            </button>

                            <button
                              className="p-2 text-green-600 hover:bg-green-100 rounded-lg"
                              onClick={() => handleNavigation("edit", item)}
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
        {popupContent && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50">
            <div className="bg-white border border-gray-300 rounded-xl shadow-2xl max-w-2xl w-full p-6 relative">
              <button
                onClick={() => setPopupContent(null)}
                className="absolute top-3 right-3 text-gray-600 hover:text-red-600"
              >
                ✕
              </button>
              <h3 className="text-lg font-bold mb-4">{popupContent.title}</h3>
              <div
                className="max-h-96 overflow-y-auto whitespace-pre-wrap text-gray-700"
                dangerouslySetInnerHTML={{ __html: popupContent.text }}
              />
            </div>
          </div>
        )}
      </div>
      {/* 🔹 Footer Section (Powered by) */}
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
          className="fixed inset-0 flex justify-center items-center z-50 pointer-events-none border border-gray-900"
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
                        label:
                          categories.find(
                            (cat) =>
                              cat.Crop_QuestionCategory_ID === selectedCategory
                          )?.CropCategory?.Crop_Category_Name || "NA",
                      }
                    : null
                }
                onChange={(option) =>
                  setSelectedCategory(option ? option.value : "")
                }
                options={categories.map((cat) => ({
                  value: cat.Crop_QuestionCategory_ID,
                  label: cat.CropCategory?.Crop_Category_Name || "NA",
                }))}
                placeholder="-- Select Category --"
                isClearable
                isDisabled={!selectedCrop} // ✅ disabled until crop is selected
              />
            </div>
            {/* Buttons */}
            <div className="flex justify-between gap-3">
              <button
                onClick={async () => {
                  setSelectedCrop("");
                  setSelectedCategory("");
                  setCurrentPage(1);
                  setSearchText("");
                  setSearchTerm("");
                  setLoading(true);

                  try {
                    const res = await GetQuestionAnswersMaster({
                      page: 1,
                      limit: rowsPerPage,
                      search: "",
                    });

                    setData(res.data?.data || []);
                    setTotal(res.data?.total || 0);
                    setTotalPages(res.data?.totalPages || 0);
                  } catch (err) {
                    console.error("❌ Clear filter fetch error:", err);
                    setData([]);
                    setTotal(0);
                    setTotalPages(0);
                  }

                  setLoading(false);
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
