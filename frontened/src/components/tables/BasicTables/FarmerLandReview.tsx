import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { useEffect, useState } from "react";
import MoreInfo from "../../../assests/images/INFO-removebg-preview.png";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { useNavigate } from "react-router-dom";
import { getAllFarmersAndUsersLandDetails } from "../../../services/Common"; // adjust path

// -------- INTERFACES --------
interface Land {
  Land_ID: number;
  Land_Name: string;
  Land_Area: number;
  Area_Unit: string;
  Latitude?: number | null;
  Longitude?: number | null;
  Is_Active: number;
}

interface FarmerLand {
  User_ID: number;
  User_Name: string;
  Mobile_Number: string;
  lands: Land[];
}

interface FarmerLandRow {
  farmer: FarmerLand;
  land: Land;
}

export default function FarmerLandReview() {
  const [farmers, setFarmers] = useState<FarmerLand[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedLand, setSelectedLand] = useState<{
    farmer: FarmerLand;
    land: Land;
  } | null>(null);

  const [searchText, setSearchText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();

  // ---- FLATTEN DATA ----
  const flattenedLands: FarmerLandRow[] = farmers.flatMap((farmer) =>
    farmer.lands.map((land) => ({ farmer, land }))
  );

  // ---- FILTER ----
  const filteredLands = flattenedLands.filter(
    ({ farmer, land }) =>
      farmer.User_Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      farmer.Mobile_Number.includes(searchTerm) ||
      land.Land_Name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ---- PAGINATION ----
  const totalPages = Math.ceil(filteredLands.length / rowsPerPage);
  const displayedLands = filteredLands.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // ---- EXPORT TO EXCEL ----
  const exportToExcel = () => {
    const data = flattenedLands.map(({ farmer, land }) => ({
      Farmer_Name: farmer.User_Name,
      Mobile_Number: farmer.Mobile_Number,
      Land_Name: land.Land_Name,
      Land_Area: `${land.Land_Area} ${land.Area_Unit}`,
      Latitude: land.Latitude,
      Longitude: land.Longitude,
      Is_Active: land.Is_Active ? 1 : 0,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "FarmerLands");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, `FarmerLands_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // ---- FETCH API ----
  useEffect(() => {
    const fetchLands = async () => {
      setLoading(true);
      try {
        const res = await getAllFarmersAndUsersLandDetails({
          page: 1,
          limit: 500,
        });

        if (res.data.success) {
          setFarmers(res.data.data || []);
        } else {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: res.data.message || "Failed to fetch farmer lands.",
          });
        }
      } catch (err) {
        console.error(err);
        Swal.fire({
          icon: "error",
          title: "Fetch Error",
          text: "Failed to fetch farmer lands.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchLands();
  }, []);

  // ---- SEARCH ----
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

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <button
        onClick={() => navigate("/admin")}
        type="button"
        className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-brown-600 text-white rounded-lg font-medium hover:bg-brown-700 transition text-center mb-4"
        style={{ backgroundColor: "#8B5E3C" }}
      >
        Back
      </button>

      <div className="rounded-xl border bg-white shadow-lg overflow-hidden">
        <div className="px-6 py-4 bg-[#2F3E55]">
          <h2 className="text-xl font-bold text-white">Farmer Land Details</h2>
        </div>

        <div className="p-6">
          {/* Search + Rows */}
          <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex w-full sm:w-1/2">
              <input
                type="text"
                placeholder="Search by Farmer or Land..."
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
                {[100, 200, 250, 300].map((size) => (
                  <option key={size} value={size}>
                    {size} rows
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <div className="flex justify-end p-2">
              <button
                onClick={exportToExcel}
                className="px-4 py-2 text-white rounded-lg shadow bg-[#2F3E55]"
              >
                Export to Excel
              </button>
            </div>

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
                    Farmer Name
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    Mobile Number
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    Land Name
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    Area
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    More Info
                  </TableCell>
                </TableRow>
              </TableHeader>

              <TableBody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-gray-500">
                      Loading data...
                    </td>
                  </tr>
                ) : displayedLands.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-gray-500">
                      No records found.
                    </td>
                  </tr>
                ) : (
                  displayedLands.map(({ farmer, land }, index) => (
                    <TableRow
                      key={land.Land_ID}
                      className={`transition ${
                        index % 2 === 0 ? "bg-white" : "bg-[#D4EBF2]"
                      }`}
                    >
                      <TableCell className="text-center py-4 px-2">
                        {(currentPage - 1) * rowsPerPage + index + 1}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {farmer.User_Name}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {farmer.Mobile_Number}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {land.Land_Name}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {land.Land_Area} {land.Area_Unit}
                      </TableCell>
                      <TableCell className="text-center py-4 px-2">
                        <button
                          onClick={() => setSelectedLand({ farmer, land })}
                          className="inline-flex items-center justify-center"
                        >
                          <img
                            src={MoreInfo}
                            alt="More Info"
                            className="w-8 h-auto object-contain hover:scale-110 transition"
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
          <div className="flex items-center justify-between gap-2 w-full sm:w-auto overflow-x-auto scrollbar-hide px-1 mt-6">
            <div className="text-sm text-gray-600">
              Showing {(currentPage - 1) * rowsPerPage + 1} to{" "}
              {Math.min(currentPage * rowsPerPage, filteredLands.length)} of{" "}
              {filteredLands.length} lands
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

      {/* Modal */}
      {selectedLand && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-[#D4EBF2] shadow-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto relative rounded-lg">
            <h3 className="text-2xl font-bold mb-4 text-center text-gray-800 border-b pb-2">
              {selectedLand.land.Land_Name} - Details
            </h3>

            <div className="space-y-2 text-gray-800 text-lg">
              <div>
                <strong>Farmer:</strong> {selectedLand.farmer.User_Name}
              </div>
              <div>
                <strong>Mobile:</strong> {selectedLand.farmer.Mobile_Number}
              </div>
              <div>
                <strong>Area:</strong> {selectedLand.land.Land_Area}{" "}
                {selectedLand.land.Area_Unit}
              </div>
              <div>
                <strong>Latitude:</strong> {selectedLand.land.Latitude || "-"}
              </div>
              <div>
                <strong>Longitude:</strong> {selectedLand.land.Longitude || "-"}
              </div>
            </div>

            <button
              onClick={() => setSelectedLand(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-red-600 text-3xl font-bold"
            >
              ✖
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
