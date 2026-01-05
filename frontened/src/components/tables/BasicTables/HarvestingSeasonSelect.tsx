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
import { getFarmersCrops } from "../../../services/Common"; // adjust path
interface Crop {
  Estimation_Production_ID: number;
  Crop: string;
  Variety: string;
  Quality: string;
  Area: number;
  Area_Unit: string;
  Qty_Unit: string;
  Estimation_From: number;
  Estimation_To: number;
  Actual_Production?: number | null;
  Sell_Qty?: number | null;
  Self_Consumption?: number | null;
  Available_Surpluss?: number | null;
  Rate?: number | null;
  Remarks?: string;
}

interface Farmer {
  User_ID: number;
  User_Name: string;
  Mobile_Number: string;
  Address: {
    Block_Tehsil?: string;
    District: string;
    State: string;
    PinCode: number;
  };
  crops: Crop[];
}
// ---- NEW INTERFACE FOR FLATTENED DATA ----
interface FarmerCropRow {
  farmer: Farmer;
  crop: Crop;
}

export default function HarvestingSeasonSelect() {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFarmer, setSelectedFarmer] = useState<Farmer | null>(null);
  const navigate = useNavigate();

  const [selectedCrop, setSelectedCrop] = useState<{
    farmer: Farmer;
    crop: Crop;
  } | null>(null);

  const [searchText, setSearchText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);

  // --- INSIDE COMPONENT ---
  // Flatten crops into single list
  const flattenedCrops: FarmerCropRow[] = farmers.flatMap((farmer) =>
    farmer.crops.map((crop) => ({ farmer, crop }))
  );

  // Filter by search + Actual_Production check
  const filteredCrops = flattenedCrops.filter(
    ({ farmer, crop }) =>
      (farmer.User_Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        farmer.Mobile_Number.includes(searchTerm) ||
        crop.Crop.toLowerCase().includes(searchTerm.toLowerCase())) &&
      crop.Actual_Production !== null &&
      crop.Actual_Production !== undefined
  );

  // Pagination
  const totalPages = Math.ceil(filteredCrops.length / rowsPerPage);
  const displayedCrops = filteredCrops.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const exportToExcel = () => {
    // Flatten crops (same logic you already have)
    const flattenedCrops = farmers.flatMap((farmer) =>
      farmer.crops.map((crop) => ({
        Farmer_Name: farmer.User_Name,
        Mobile_Number: farmer.Mobile_Number,
        Crop: crop.Crop,
        Variety: crop.Variety,
        Quality: crop.Quality,
        Area: `${crop.Area} ${crop.Area_Unit}`,
        Estimation_From: crop.Estimation_From,
        Estimation_To: crop.Estimation_To,
        Actual_Production: crop.Actual_Production,
        Sell_Qty: crop.Sell_Qty,
        Self_Consumption: crop.Self_Consumption,
        Available_Surpluss: crop.Available_Surpluss,
        Rate: crop.Rate,
        Remarks: crop.Remarks,
      }))
    );

    // Convert to worksheet
    const worksheet = XLSX.utils.json_to_sheet(flattenedCrops);

    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "FarmerCrops");

    // Export file
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, `FarmerCrops_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  useEffect(() => {
    const fetchFarmers = async () => {
      setLoading(true);

      try {
        // Get the selected season ID from localStorage
        const seasonId = localStorage.getItem("seasonId");

        if (!seasonId) {
          Swal.fire({
            icon: "warning",
            title: "Season not selected",
            text: "Please select a Year & Season first.",
          });
          setLoading(false);
          return;
        }

        const res = await getFarmersCrops({ Year_Season_ID: seasonId });

        if (res.data.success) {
          setFarmers(res.data.data || []);
        } else {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: res.data.message || "Failed to fetch farmers data.",
          });
        }
      } catch (err) {
        console.error(err);
        Swal.fire({
          icon: "error",
          title: "Fetch Error",
          text: "Failed to fetch farmers data.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchFarmers();
  }, []);

  // Filtered farmers by search
  const filteredFarmers = farmers.filter(
    (farmer) =>
      farmer.User_Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      farmer.Mobile_Number.includes(searchTerm)
  );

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
        onClick={() => navigate("/admin/crop-season-select")}
        type="button"
        className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-brown-600 text-white rounded-lg font-medium hover:bg-brown-700 transition text-center mb-4"
        style={{ backgroundColor: "#8B5E3C" }}
      >
        Back
      </button>
      <div className="rounded-xl border bg-white shadow-lg overflow-hidden">
        <div className="px-6 py-4 bg-[#2F3E55]">
          <h2 className="text-xl font-bold text-white">Farmers List</h2>
        </div>

        <div className="p-6">
          {/* Search & Rows */}
          <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex w-full sm:w-1/2">
              <input
                type="text"
                placeholder="Search by Name or Mobile..."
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
            {/* Button aligned right */}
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
                    Name
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    Mobile Number
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    Crop
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    Variety
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    Quality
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
                    <td colSpan={9} className="text-center py-8 text-gray-500">
                      Loading data...
                    </td>
                  </tr>
                ) : displayedCrops.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-8 text-gray-500">
                      No records found.
                    </td>
                  </tr>
                ) : (
                  displayedCrops.map(({ farmer, crop }, index) => (
                    <TableRow
                      key={crop.Estimation_Production_ID}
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
                        {crop.Crop}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {crop.Variety}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {crop.Quality}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {crop.Area} {crop.Area_Unit}
                      </TableCell>
                      <TableCell className="text-center py-4 px-2">
                        <button
                          onClick={() => setSelectedCrop({ farmer, crop })}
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
            {/* <div className="text-sm text-gray-600">
              Showing {(currentPage - 1) * rowsPerPage + 1} to{" "}
              {Math.min(currentPage * rowsPerPage, filteredFarmers.length)} of{" "}
              {filteredFarmers.length} results
            </div> */}
            <div className="text-sm text-gray-600">
              Showing {(currentPage - 1) * rowsPerPage + 1} to{" "}
              {Math.min(currentPage * rowsPerPage, filteredCrops.length)} of{" "}
              {filteredCrops.length} crops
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
      {selectedCrop && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-[#D4EBF2] shadow-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto relative rounded-lg">
            <h3 className="text-2xl font-bold mb-4 text-center text-gray-800 border-b pb-2">
              {selectedCrop.crop.Crop} - Details
            </h3>

            <div className="space-y-2 text-gray-800 text-lg">
              <div>
                <strong>Variety:</strong> {selectedCrop.crop.Variety}
              </div>
              <div>
                <strong>Quality:</strong> {selectedCrop.crop.Quality}
              </div>
              <div>
                <strong>Area:</strong> {selectedCrop.crop.Area}{" "}
                {selectedCrop.crop.Area_Unit}
              </div>
              <div>
                <strong>Estimated Production:</strong>{" "}
                {selectedCrop.crop.Estimation_From} -{" "}
                {selectedCrop.crop.Estimation_To} {selectedCrop.crop.Qty_Unit}
              </div>
              <div>
                <strong>Actual Production:</strong>{" "}
                {selectedCrop.crop.Actual_Production || "-"}
              </div>
              <div>
                <strong>Self Consumption:</strong>{" "}
                {selectedCrop.crop.Self_Consumption || "-"}
              </div>
              <div>
                <strong>Sold Quantity:</strong>{" "}
                {selectedCrop.crop.Sell_Qty || "-"}
              </div>
              <div>
                <strong>Rate:</strong> {selectedCrop.crop.Rate || "-"}
              </div>
              <div>
                <strong>Available Balance:</strong>{" "}
                {selectedCrop.crop.Available_Surpluss || "-"}
              </div>
              <div>
                <strong>Remarks:</strong> {selectedCrop.crop.Remarks || "-"}
              </div>
            </div>

            <button
              onClick={() => setSelectedCrop(null)}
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
