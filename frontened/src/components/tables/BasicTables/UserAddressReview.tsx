import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { useEffect, useState } from "react";
import { fetchUserAddressesWithUser } from "../../../services/Common";
import { Eye } from "lucide-react"; // for view icon
import MoreInfo from "../../../assests/images/INFO-removebg-preview.png";
import helpicon from "../../../assests/images/helpicon.jpg.jpg";
import * as XLSX from "xlsx"; // ✅ Import XLSX
interface UserAddress {
  User_Name: string;
  address_Line1: string;
  address_Line2?: string;
  address_Line3?: string;
  Block_Tehsil?: string;
  Village_City: string;
  District: string;
  State: string;
  PinCode: number;
  Mobile_Number: number;
}

export default function UserAddressReview() {
  const [data, setData] = useState<UserAddress[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);

  const [selectedUser, setSelectedUser] = useState<UserAddress | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetchUserAddressesWithUser(
        currentPage,
        rowsPerPage,
        searchTerm
      );

      const mappedData = (res.data.data || []).map((item: any) => ({
        ...item,
        User_Name: item.user?.User_Name || "",
        Mobile_Number: item.user?.Mobile_Number || "",
      }));

      setData(mappedData);
      setTotal(res.data.totalRecords);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      console.error("❌ Fetch error:", error);
    }
    setLoading(false);
  };
  // ✅ Export to Excel function
  const exportToExcel = () => {
    if (data.length === 0) return;

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "UserAddresses");

    XLSX.writeFile(workbook, "UserAddresses.xlsx");
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, rowsPerPage, searchTerm]);

  // 🔎 Handle search
  const handleSearch = () => {
    if (searchText.trim() !== "") {
      setSearchTerm(searchText.trim());
      setCurrentPage(1);
    } else {
      setSearchTerm("");
      setCurrentPage(1);
    }
  };

  // 🔄 Reset when search box cleared
  useEffect(() => {
    if (searchText.trim() === "") {
      setSearchTerm("");
      setCurrentPage(1);
    }
  }, [searchText]);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="rounded-xl border bg-white shadow-lg overflow-hidden">
        <div className="px-6 py-4 bg-[#2F3E55]">
          <h2 className="text-xl font-bold text-white">User Addresses</h2>
          {/* ✅ Export Excel Button */}
        </div>

        <div className="p-6">
          {/* Search & Rows */}
          <div className="mb-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex w-full lg:w-1/2">
              <input
                type="text"
                placeholder="Search by city, pincode or username..."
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
                {[50, 100, 150, 100].map((size) => (
                  <option key={size} value={size}>
                    {size} rows
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end p-2">
            <button
              onClick={exportToExcel}
              className="px-4 py-2 text-white rounded-lg shadow bg-[#2F3E55]"
            >
              Export to Excel
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 h-10 border border-2">
                  <TableCell
                    isHeader
                    className="text-center font-semibold w-16"
                  >
                    S.No
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    Username
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    Mobile Number
                  </TableCell>

                  <TableCell isHeader className="text-center font-semibold">
                    District
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    State
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    PinCode
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    More Info
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-gray-500">
                      Loading data...
                    </td>
                  </tr>
                ) : data.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-gray-500">
                      No records found.
                    </td>
                  </tr>
                ) : (
                  data.map((item, index) => (
                    <TableRow
                      key={index}
                      className={`transition ${
                        index % 2 === 0 ? "bg-white" : "bg-[#D4EBF2]"
                      }`}
                    >
                      <TableCell className="text-center py-4 px-2">
                        {(currentPage - 1) * rowsPerPage + index + 1}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {item.User_Name}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {item.Mobile_Number}
                      </TableCell>
                      {/* <TableCell className="text-left py-4 px-2">
                        {item.address_Line1}
                      </TableCell> */}
                      <TableCell className="text-left py-4 px-2">
                        {item.District}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {item.State}
                      </TableCell>
                      <TableCell className="text-center py-4 px-2">
                        {item.PinCode}
                      </TableCell>
                      <TableCell className="text-center py-6 px-6">
                        <button
                          onClick={() => setSelectedUser(item)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <img
                            src={MoreInfo}
                            alt="Help"
                            className="w-9 h-9 inline-block"
                          />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between gap-2 mt-4">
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

      {/* Modal / Pop-up for Extra Details */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#D4EBF2] rounded-2xl shadow-2xl p-8 w-[600px] max-h-[80vh] overflow-y-auto relative">
            {/* Title */}
            <h3 className="text-2xl font-bold mb-6 text-center text-gray-800 border-b pb-3">
              Address Details of {selectedUser.User_Name}
            </h3>

            {/* Details Section */}
            <div className="grid grid-cols-2 gap-4 text-base text-gray-700 bg-">
              <div>
                <strong className="block text-gray-900">
                  पता लाइन 1 (Address Line 1)*
                </strong>
                <span>{selectedUser.address_Line1}</span>
              </div>
              <div>
                <strong className="block text-gray-900">
                  पता लाइन 2 (Address Line 2)
                </strong>
                <span>{selectedUser.address_Line2 || "-"}</span>
              </div>
              <div>
                <strong className="block text-gray-900">
                  पता लाइन 3 (Address Line 3)
                </strong>
                <span>{selectedUser.address_Line3 || "-"}</span>
              </div>
              <div>
                <strong className="block text-gray-900">
                  ब्लॉक / तहसील (Block / Tehsil)
                </strong>
                <span>{selectedUser.Block_Tehsil || "-"}</span>
              </div>
              <div>
                <strong className="block text-gray-900">
                  गाँव / शहर (Village / City)*
                </strong>
                <span>{selectedUser.Village_City}</span>
              </div>
              <div>
                <strong className="block text-gray-900">
                  ज़िला (District)
                </strong>
                <span>{selectedUser.District}</span>
              </div>
              <div>
                <strong className="block text-gray-900">राज्य (State)*</strong>
                <span>{selectedUser.State}</span>
              </div>
              <div>
                <strong className="block text-gray-900">
                  पिन कोड (Pin Code)*
                </strong>
                <span>{selectedUser.PinCode}</span>
              </div>
              <div className="col-span-2">
                <strong className="block text-gray-900">
                  मोबाइल नंबर (Mobile Number)*
                </strong>
                <span>{selectedUser.Mobile_Number}</span>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setSelectedUser(null)}
              className="absolute top-3 right-3 text-gray-500 hover:text-red-600 text-xl"
            >
              ✖
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
