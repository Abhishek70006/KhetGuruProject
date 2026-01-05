import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

// ✅ Import services
import {
  GetAllAddopQuestions,
  ToggleAddopQuestionStatus,
  DeleteAddopQuestionById,
  GetAddopQuestionForAnswer,
} from "../../../services/Common";

interface AddopQuestion {
  Addop_ID: number;
  User_ID: number;
  User_Name?: string;
  Addop_Question_By_Farmer: string;
  Is_Not_Resolved: number;
  Is_Active: number;
  Add_By_User: string;
  Update_By_User: string;
}

export default function AddopQuestionMasterTable() {
  const navigate = useNavigate();
  const [data, setData] = useState<AddopQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);

  // 🔹 Fetch Data with Pagination + Search
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await GetAllAddopQuestions({
        page: currentPage,
        limit: rowsPerPage,
        search: searchTerm,
      });

      const result = res.data;
      setData(result.data || []);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch (error) {
      console.error("❌ Fetch error:", error);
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

  // 🔹 Toggle Active / Inactive
  const handleToggleStatus = async (Addop_ID: number, Is_Active: number) => {
    const newStatus = Is_Active === 1 ? 0 : 1;

    // ✅ Confirmation popup
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: `You want to ${
        newStatus ? "Activate" : "Inactivate"
      } this question?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: `Yes, ${newStatus ? "Activate" : "Inactivate"}`,
      cancelButtonText: "Cancel",
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      allowOutsideClick: false,
    });

    if (!confirm.isConfirmed) return; // exit if cancelled

    try {
      await ToggleAddopQuestionStatus({
        Addop_ID,
        Is_Active: newStatus,
        Update_By_User: "admin",
      });

      // ✅ Success message
      await Swal.fire({
        title: "Success",
        text: `The addop-question has been successfully ${
          newStatus ? "Activated" : "Inactivated"
        }.`,
        icon: "success",
        allowOutsideClick: false,
      });

      fetchData(); // refresh table
    } catch (err) {
      Swal.fire("Error", "Failed to update status", "error");
      console.error(err);
    }
  };

  // 🔹 Delete Question
  const handleDelete = async (Addop_ID: number) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "You want to reject this question?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Reject it!",
      cancelButtonText: "Cancel",
      allowOutsideClick: false,
    });

    if (confirm.isConfirmed) {
      try {
        const res = await DeleteAddopQuestionById({ Addop_ID });

        if (res.data.success) {
          await Swal.fire({
            title: "Success",
            text: "The addop-question has been successfully Rejected.",
            icon: "success",
            allowOutsideClick: false,
          });
          fetchData(); // 🔄 Refresh table
        } else {
          Swal.fire("Error", res.data.message, "error");
        }
      } catch (err) {
        Swal.fire("Error", "Failed to delete question", "error");
        console.error("❌ Delete error:", err);
      }
    }
  };

  // 🔹 Add Answer
  const handleAddAnswer = async (Addop_ID: number) => {
    try {
      const res = await GetAddopQuestionForAnswer({ Addop_ID });

      if (res.data.success) {
        const question = res.data.data;

        navigate(`/admin/crop-FAQ/0/0`, {
          state: {
            mode: "add",
            fromAddop: true,
            data: {
              Question_Text: question.Question_Text,
              Crop_list_ID: question.Crop_list_ID,
              Crop_QuestionCategory_ID: question.Crop_QuestionCategory_ID,
            },
          },
        });
      } else {
        Swal.fire("Error", res.data.message, "error");
      }
    } catch (err) {
      console.error("❌ Error in handleAddAnswer:", err);
      Swal.fire("Error", "Something went wrong", "error");
    }
  };
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="rounded-xl border bg-white shadow-lg overflow-hidden">
        {/* Header */}
        <div style={{ backgroundColor: "#2F3E55" }} className="px-6 py-4">
          <h2 className="text-xl font-bold text-white">Newly Added Question</h2>
        </div>

        <div className="p-6">
          {/* Search & Rows */}
          <div className="mb-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex w-full lg:w-1/2">
              <input
                type="text"
                placeholder="Search farmer question..."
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
              <span className="text-sm text-black text-bold">Show:</span>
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
                  <TableCell
                    isHeader
                    className="text-center font-semibold text-lg"
                  >
                    User
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-center font-semibold text-lg"
                  >
                    Farmer Question
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-center font-semibold text-lg"
                  >
                    Add Answer
                  </TableCell>
                  <TableCell
                    isHeader
                    className="text-center font-semibold text-lg"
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
                    <td colSpan={4} className="text-center py-8 text-gray-500">
                      Loading data...
                    </td>
                  </tr>
                ) : data.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-gray-500">
                      No records found.
                    </td>
                  </tr>
                ) : (
                  data.map((item, index) => (
                    <TableRow
                      key={item.Addop_ID}
                      className="hover:bg-gradient-to-r from-[#E8EBF0] to-[#F2F4F8] transition"
                    >
                      <TableCell className="text-right py-4 px-6">
                        {(currentPage - 1) * rowsPerPage + index + 1}
                      </TableCell>
                      <TableCell className="text-left py-4 px-6">
                        {item.User?.User_Name || "—"}
                      </TableCell>
                      <TableCell className="text-left">
                        {item.Addop_Question_By_Farmer.split(" ").length > 7 ? (
                          <>
                            {item.Addop_Question_By_Farmer.split(" ")
                              .slice(0, 7)
                              .join(" ")}
                            ...
                            <button
                              onClick={() =>
                                Swal.fire({
                                  title: "Farmer Question",
                                  html: `<div style="text-align:left; line-height:1.5; font-size:15px; color:#333;">
              ${item.Addop_Question_By_Farmer}
            </div>`,
                                  width: 600,
                                  confirmButtonText: "Close",
                                  confirmButtonColor: "#2F3E55",
                                  allowOutsideClick: false,
                                })
                              }
                              className="text-blue-600 hover:underline ml-2 text-sm"
                            >
                              Read More
                            </button>
                          </>
                        ) : (
                          item.Addop_Question_By_Farmer
                        )}
                      </TableCell>

                      <TableCell className="text-center">
                        <button
                          onClick={() => handleAddAnswer(item.Addop_ID)}
                          className="px-2 py-1 text-white font-semibold text-xs rounded-sm transition bg-[#0d6efd] hover:bg-[#0b5ed7]"
                        >
                          Add Answer
                        </button>
                      </TableCell>
                      <TableCell className="text-center">
                        <button
                          onClick={() =>
                            handleToggleStatus(item.Addop_ID, item.Is_Active)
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
                          {/* Reject Button */}
                          <button
                            onClick={() => handleDelete(item.Addop_ID)} // 🔹 New reject function
                            className="px-2 py-1 text-white font-semibold text-xs rounded-sm transition bg-[#BB2D3B] hover:bg-[#FF5C5C]"
                          >
                            Reject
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
          <div className="flex items-center justify-between gap-2 w-full sm:w-auto overflow-x-auto scrollbar-hide mt-6 px-2">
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
    </div>
  );
}
