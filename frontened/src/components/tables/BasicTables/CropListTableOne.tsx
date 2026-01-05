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
import { useNavigate } from "react-router-dom";
import {
  fetchCropMaster,
  toggleCropMasterStatus,
} from "../../../services/Common"; // ✅ Use service functions

interface Crop {
  Crop_list_ID: number;
  Crop_Name: string;
  Crop_Image: any;
  Crop_Description: string;
  Is_Active: number;
}

export default function CropListTableOne() {
  const navigate = useNavigate();
  const [data, setData] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [hoveredImage, setHoveredImage] = useState<string | null>(null);
  const [isStuck, setIsStuck] = useState(false);
  //const [isStuck, setIsStuck] = useState(false);
  const [hoveredLogo, setHoveredLogo] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetchCropMaster(currentPage, rowsPerPage, searchTerm);
      setData(res.data.data || []);
      setTotal(res.data.totalRecords);
      setTotalPages(res.data.totalPages);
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

  const handleNavigate = (mode, item) => {
    navigate(`/admin/crop-master-form/0/${item.Crop_list_ID}`, {
      state: { mode, data: item },
    });
  };

  const handleToggleStatus = async (
    Crop_list_ID: number,
    Is_Active: number
  ) => {
    const newStatus = Is_Active === 1 ? 0 : 1;
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: `You want to ${newStatus ? "Activate" : "Inactivate"} this crop?`,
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
        const res = await toggleCropMasterStatus(
          Crop_list_ID,
          newStatus,
          "admin"
        );
        await Swal.fire({
          title: "Success",
          text: `The crop has been successfully ${
            newStatus ? "Activated" : "Inactivated"
          }.`,
          icon: "success",
          allowOutsideClick: false,
        });
        fetchData();
      } catch (err) {
        Swal.fire("Error", "Failed to update status", "error");
      }
    }
  };
  useEffect(() => {
    const handleScroll = () => {
      if (isStuck) {
        setHoveredImage(null);
        setIsStuck(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isStuck]);

  return (
    <div>
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="rounded-xl border bg-white shadow-lg overflow-hidden">
          {/* Header */}
          <div style={{ backgroundColor: "#2F3E55" }} className="px-6 py-4">
            <h2 className="text-xl font-bold text-white">Crop Master</h2>
          </div>

          <div className="p-6">
            {/* Search & Rows */}
            <div className="mb-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="flex w-full lg:w-1/2">
                <input
                  type="text"
                  placeholder="Search crop name..."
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

                    {/* Crop Image */}
                    <TableCell
                      isHeader
                      className="text-center font-semibold text-lg"
                    >
                      Crop Image
                    </TableCell>

                    <TableCell
                      isHeader
                      className="text-center font-semibold text-lg"
                    >
                      Crop Name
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
                        key={item.Crop_list_ID}
                        className="hover:bg-gradient-to-r from-[#E8EBF0] to-[#F2F4F8] transition"
                      >
                        <TableCell className="text-right py-4 px-6">
                          {(currentPage - 1) * rowsPerPage + index + 1}
                        </TableCell>
                        <TableCell className="text-center py-4 px-6 relative min-w-[80px] min-h-[80px]">
                          {item.Crop_Image ? (
                            <img
                              src={
                                item.Crop_Image.startsWith("http")
                                  ? item.Crop_Image
                                  : // : `http://localhost:5000/uploads/${item.Crop_Image}`
                                    `https://rmspro.geecomindia.in/uploads/${item.Crop_Image}`
                              }
                              alt={item.Crop_Name}
                              className="w-20 h-20 sm:w-16 sm:h-16 md:w-12 md:h-12 object-contain rounded mx-auto cursor-pointer"
                              onMouseEnter={() => {
                                if (!isStuck)
                                  setHoveredImage(
                                    item.Crop_Image.startsWith("http")
                                      ? item.Crop_Image
                                      : // : `http://localhost:5000/uploads/${item.Crop_Image}`
                                        `https://rmspro.geecomindia.in/uploads/${item.Crop_Image}`
                                  );
                              }}
                              onMouseLeave={() => {
                                if (!isStuck) setHoveredImage(null);
                              }}
                              onClick={() => {
                                setIsStuck(true);
                                setHoveredImage(
                                  item.Crop_Image.startsWith("http")
                                    ? item.Crop_Image
                                    : // : `http://localhost:5000/uploads/${item.Crop_Image}`
                                      `https://rmspro.geecomindia.in/uploads/${item.Crop_Image}`
                                );
                              }}
                            />
                          ) : (
                            <span className="text-gray-400">No Image</span>
                          )}
                        </TableCell>

                        <TableCell className="text-left py-4 px-6">
                          {item.Crop_Name}
                        </TableCell>

                        {/* Status */}
                        <TableCell className="text-center">
                          <button
                            onClick={() =>
                              handleToggleStatus(
                                item.Crop_list_ID,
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

                        {/* Actions */}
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
      {hoveredImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <img
            src={hoveredImage}
            alt="Preview"
            className="max-w-[30vw] max-h-[30vh] rounded shadow-lg border-2 border-white cursor-pointer pointer-events-auto"
            onClick={() => {
              setHoveredImage(null);
              setIsStuck(false);
            }}
          />
        </div>
      )}

      {/* Footer */}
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
