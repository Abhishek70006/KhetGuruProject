import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { Copy, Pencil, Share2 } from "lucide-react";
import whatsappicon from "../../../assests/images/icons8-whatsapp.svg";
import * as XLSX from "xlsx";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import {
  GetUsers,
  ActiveInactiveUser,
  UploadBulkUsers,
} from "../../../services/Common"; // 👈 UploadBulkUsers import

interface User {
  User_ID: number;
  User_Name: string;
  Mobile_Number: string;
  User_Pin: string;
  Father_Name: string;
  Village_Town_City: string;
  Pin_Code: string;
  Email_ID: string;
  WhatsApp_Number: string;
  Excel_Upload_Reference?: string;
  Is_Active: number;
}

export default function UserMasterTable() {
  const navigate = useNavigate();
  const [data, setData] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await GetUsers({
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

  const handleShare = (item: User) => {
    const message = `🙏 नमस्ते महोदय/महोदया,

🔗 **एप्लीकेशन लिंक (Application Link):**  
https://rmspro.geecomindia.in/

📌 **उपयोगकर्ता जानकारी (User Information):**

👤 **उपयोगकर्ता नाम (User Name):** ${item?.User_Name || "-"}  
📱 **मोबाइल नंबर (Mobile Number):** ${item?.Mobile_Number || "-"}  
🔑 **यूज़र पिन (User Pin):** ${item?.User_Pin || "-"}

🙏 धन्यवाद्`;

    Swal.fire({
      title: "Confirm WhatsApp Message",
      text: "Do you want to share this User Info on WhatsApp?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Share",
      cancelButtonText: "No, Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        // clean number → remove spaces, dashes etc.
        const cleanNumber =
          item?.Mobile_Number?.toString().replace(/\D/g, "") || "";

        // format into +91xxxxxxxxxx
        const phoneNumber = cleanNumber.startsWith("91")
          ? `+${cleanNumber}`
          : `+91${cleanNumber}`;

        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

        window.open(whatsappUrl, "_blank");
      } else {
        Swal.fire({
          icon: "info",
          title: "Cancelled",
          text: "WhatsApp sharing was cancelled.",
        });
      }
    });
  };

  // ... inside UserMasterTable component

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

  //  function bana lo
  const handleNavigate = (mode, item) => {
    navigate(`/admin/user-form/0/${item.User_ID}`, {
      state: { mode, data: item },
    });
  };

  const handleToggleStatus = async (User_ID: number, Is_Active: number) => {
    const newStatus = Is_Active === 1 ? 0 : 1;
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: `You want to ${newStatus ? "Activate" : "Inactivate"} this user?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: `Yes, ${newStatus ? "Activate" : "Inactivate"}`,
      allowOutsideClick: false,
      cancelButtonText: "Cancel",
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
    });

    if (confirm.isConfirmed) {
      try {
        const res = await ActiveInactiveUser({
          User_ID,
          Is_Active: newStatus,
          Add_Update_By_User: "admin",
        });

        await Swal.fire({
          title: "Success",
          text: `The user has been successfully ${
            newStatus ? "Activated" : "Inactivated"
          }.`,
          icon: "success",
          allowOutsideClick: false,
        });
        fetchData();
      } catch (err) {
        Swal.fire(
          "Error",
          err.response?.data?.message || "Failed to update status",
          "error"
        );
      }
    }
  };

  // 👉 Excel Upload Handler
  const allowedTypes = [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
  ];
  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const handleExcelFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!allowedTypes.includes(file.type)) {
      Swal.fire("Error", "Only Excel files are allowed", "error");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      Swal.fire("Error", "File size must be under 5MB", "error");
      return;
    }

    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to upload "${file.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Upload",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await UploadBulkUsers(file);

      // अगर invalidPins आए तो warning भी दिखाओ
      if (res.data.invalidPins && res.data.invalidPins.length > 0) {
        Swal.fire({
          icon: "warning",
          title: "Upload Completed with Warnings",
          html: `
          ${res.data.message}<br/><br/>
          Some users have invalid PINs (must be 4 digits):<br/><br/>
          ${res.data.invalidPins
            .map(
              (u: any) =>
                `<b>${u.User_Name || "Unknown"}</b> | ${
                  u.Mobile_Number || "N/A"
                } | PIN: <b>${u.Provided_Pin || "Empty"}</b>`
            )
            .join("<br/>")}
        `,
          confirmButtonText: "OK",
        });
      } else {
        // Normal success
        Swal.fire("Success", res.data.message, "success");
      }

      fetchData(); // refresh table
    } catch (err: any) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to upload file",
        "error"
      );
    }
  };

  return (
    <div>
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="rounded-xl border bg-white shadow-lg overflow-hidden">
          <div style={{ backgroundColor: "#2F3E55" }} className="px-6 py-4">
            <h2 className="text-xl font-bold text-white">Manage Users</h2>
          </div>

          <div className="p-6">
            {/* Search & Rows */}
            <div className="mb-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="flex w-full lg:w-1/2">
                <input
                  type="text"
                  placeholder="Search user name or email..."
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
                <span className="text-sm text-black">Show:</span>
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

            <div className="mt-6 mb-2 flex justify-end">
              <input
                id="Excel_Upload_Reference"
                type="file"
                accept=".xlsx, .xls"
                onChange={handleExcelFileChange}
                className="hidden"
              />
              <label
                htmlFor="Excel_Upload_Reference"
                className="px-4 py-2 bg-[#2F3E55] text-white rounded-lg cursor-pointer hover:[#2F3E55]"
              >
                Upload via Excel
              </label>
            </div>
            {/* Table */}
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50 h-10 border border-2">
                    <TableCell
                      isHeader
                      className="text-center font-semibold w-20"
                    >
                      S.No
                    </TableCell>
                    <TableCell isHeader className="text-center font-semibold">
                      User Name
                    </TableCell>
                    <TableCell isHeader className="text-center font-semibold">
                      Mobile
                    </TableCell>
                    <TableCell isHeader className="text-center font-semibold">
                      User Pin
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
                    <TableRow>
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
                    </TableRow>
                  ) : (
                    data.map((item, index) => (
                      <TableRow
                        key={item.User_ID}
                        className="hover:bg-gradient-to-r from-[#E8EBF0] to-[#F2F4F8] transition"
                      >
                        <TableCell className="py-4 px-6 text-right">
                          {(currentPage - 1) * rowsPerPage + index + 1}
                        </TableCell>
                        <TableCell className="text-left">
                          {item.User_Name}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.Mobile_Number}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.User_Pin ? item.User_Pin : "NA"}
                        </TableCell>
                        <TableCell className="text-center">
                          <button
                            onClick={() =>
                              handleToggleStatus(item.User_ID, item.Is_Active)
                            }
                            className={`px-2 py-0.5 text-white font-semibold transition text-xs rounded-sm
                            ${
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
                            {/* Buttons */}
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

                            <button
                              className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg"
                              onClick={() => handleShare(item)}
                            >
                              <img
                                src={whatsappicon}
                                alt="WhatsApp"
                                className="w-10 h-10"
                              />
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
    </div>
  );
}
