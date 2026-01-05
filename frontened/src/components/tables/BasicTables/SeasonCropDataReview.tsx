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
import { getSeasonalCropAll } from "../../../services/Common"; // path adjust karo

interface Crop {
  Other_Crop_Production_ID: number;
  Year: number;
  Month_ID: number;
  Weak_ID: number;
  Crop: { Crop_ID: number; Crop_Name: string };
  Variety: { Variety_ID: number; Variety_Name: string };
  Quality: { Product_Quality_ID: number; Product_Quality_Name: string };
  Available_Qty: number;
  Qty_Unit: { Qty_Unit_ID: number; Qty_Unit_Name: string };
  Rate: number;
  Review_Completed: number;
  Remarks?: string | null;
  Is_Active: number;
}

interface Farmer {
  User_ID: number;
  User_Name: string;
  crops: Crop[];
}

interface FarmerCropRow {
  farmer: Farmer;
  crop: Crop;
}

export default function SeasonCropDataReview() {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<FarmerCropRow | null>(null);
  const [searchText, setSearchText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();

  // Flatten all crops for rendering
  const flattenedCrops: FarmerCropRow[] = farmers.flatMap((farmer) =>
    farmer.crops.map((crop) => ({ farmer, crop }))
  );

  // Filter by search term
  const filteredCrops = flattenedCrops.filter(
    ({ farmer, crop }) =>
      farmer.User_Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      crop.Crop.Crop_Name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredCrops.length / rowsPerPage);
  const displayedCrops = filteredCrops.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Export to Excel
  const exportToExcel = () => {
    const dataToExport = flattenedCrops.map(({ farmer, crop }) => ({
      Farmer_Name: farmer.User_Name,
      Crop: crop.Crop.Crop_Name,
      Variety: crop.Variety.Variety_Name,
      Quality: crop.Quality.Product_Quality_Name,
      Available_Qty: crop.Available_Qty,
      Qty_Unit: crop.Qty_Unit.Qty_Unit_Name,
      Rate: crop.Rate,
      Year: crop.Year,
      Month_ID: crop.Month_ID,
      Week_ID: crop.Weak_ID,
      Remarks: crop.Remarks || "-",
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "OtherCropProduction");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(
      blob,
      `OtherCropProduction_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  useEffect(() => {
    const fetchFarmers = async () => {
      setLoading(true);

      try {
        const year = localStorage.getItem("selectedYear");
        const month = localStorage.getItem("selectedMonth");

        if (!year || !month) {
          Swal.fire({
            icon: "warning",
            title: "Selection Missing",
            text: "Please select Year & Month first.",
          });
          setLoading(false);
          return;
        }

        const res = await getSeasonalCropAll({ Year: year, Month_ID: month });

        if (res.data.success) {
          setFarmers(res.data.data || []);
        } else {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: res.data.message || "Failed to fetch farmer crops data.",
          });
        }
      } catch (err) {
        console.error(err);
        Swal.fire({
          icon: "error",
          title: "Fetch Error",
          text: "Failed to fetch farmer crops data.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchFarmers();
  }, []);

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
        onClick={() => navigate("/admin/season-select")}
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
                placeholder="Search by Name or Crop..."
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
                {[50, 100, 200].map((size) => (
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
                    Name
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
                    Available Qty
                  </TableCell>
                  <TableCell isHeader className="text-center font-semibold">
                    Rate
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
                ) : displayedCrops.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-gray-500">
                      No records found.
                    </td>
                  </tr>
                ) : (
                  displayedCrops.map(({ farmer, crop }, index) => (
                    <TableRow
                      key={crop.Other_Crop_Production_ID}
                      className={`${
                        index % 2 === 0 ? "bg-white" : "bg-[#D4EBF2]"
                      } transition`}
                    >
                      <TableCell className="text-center py-4 px-2">
                        {(currentPage - 1) * rowsPerPage + index + 1}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {farmer.User_Name}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {crop.Crop.Crop_Name}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {crop.Variety.Variety_Name}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {crop.Quality.Product_Quality_Name}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {crop.Available_Qty} {crop.Qty_Unit.Qty_Unit_Name}
                      </TableCell>
                      <TableCell className="text-left py-4 px-2">
                        {crop.Rate}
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

      {/* Modal */}
      {selectedCrop && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-[#D4EBF2] shadow-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto relative rounded-lg">
            <h3 className="text-2xl font-bold mb-4 text-center text-gray-800 border-b pb-2">
              {selectedCrop.crop.Crop.Crop_Name} - Details
            </h3>

            <div className="space-y-2 text-gray-800 text-lg">
              <div>
                <strong>Year:</strong> {selectedCrop.crop.Year}
              </div>
              <div>
                <strong>Month:</strong> {selectedCrop.crop.Month_ID}
              </div>
              <div>
                <strong>Week:</strong> {selectedCrop.crop.Weak_ID}
              </div>
              <div>
                <strong>Variety:</strong>{" "}
                {selectedCrop.crop.Variety.Variety_Name}
              </div>
              <div>
                <strong>Quality:</strong>{" "}
                {selectedCrop.crop.Quality.Product_Quality_Name}
              </div>
              <div>
                <strong>Available Quantity:</strong>{" "}
                {selectedCrop.crop.Available_Qty}{" "}
                {selectedCrop.crop.Qty_Unit.Qty_Unit_Name}
              </div>
              <div>
                <strong>Rate:</strong> {selectedCrop.crop.Rate}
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
