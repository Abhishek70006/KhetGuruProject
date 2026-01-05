import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { Copy, Pencil, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import {
  fetchPopMasters,
  togglePopMasterStatus,
} from "../../../services/Common";

import helpicon from "../../../assests/images/INFO-removebg-preview.png";

// ✅ Updated interface
interface PopMaster {
  Pop_ID: number;
  Crop_ID: number;
  Pop_Title: string;
  DocumentLink1?: string;
  DocumentLink2?: string;
  DocumentLink3?: string;
  ImageLink1?: string;
  ImageLink2?: string;
  ImageLink3?: string;
  VideoLink1?: string;
  VideoLink2?: string;
  VideoLink3?: string;
  Is_Active: number;
  crop?: {
    Crop_ID: number;
    Crop_Name: string;
  };
}

export default function PopMasterTable() {
  const navigate = useNavigate();
  const [data, setData] = useState<PopMaster[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PopMaster | null>(null);

  // Popup state - Updated to match first code
  const [popupContent, setPopupContent] = useState<{
    title: string;
    links: string[];
  } | null>(null);

  // ✅ Fetch POP Masters
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetchPopMasters({
        page: currentPage,
        limit: rowsPerPage,
        search: searchTerm,
      });
      setData(res.data.data || []);
      setTotal(res.data.totalRecords || 0);
      setTotalPages(res.data.totalPages || 0);
    } catch (error) {
      console.error("❌ Fetch error:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, rowsPerPage, searchTerm]);

  // ✅ Handle search input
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

  // ✅ Define the handler function
  const handlePopAction = (mode: "edit" | "copy", item: any) => {
    navigate(`/admin/pop-master-form/0/${item.Pop_ID}`, {
      state: { mode, data: item },
    });
  };

  // ✅ Render buttons

  // ✅ Toggle POP Master status
  const handleToggleStatus = async (Pop_ID: number, Is_Active: number) => {
    const newStatus = Is_Active === 1 ? 0 : 1;
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: `You want to ${newStatus ? "Activate" : "Inactivate"} this POP?`,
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
        const res = await togglePopMasterStatus(Pop_ID, newStatus);
        await Swal.fire({
          title: "Success",
          text: `The pop has been successfully ${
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

  // Close popup on scroll - Added from first code
  useEffect(() => {
    if (!popupContent) return;
    const handleScroll = () => setPopupContent(null);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [popupContent]);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="rounded-xl border bg-white shadow-lg overflow-hidden">
        <div style={{ backgroundColor: "#2F3E55" }} className="px-6 py-4">
          <h2 className="text-xl font-bold text-white">
            Package of Practises Master
          </h2>
        </div>

        <div className="p-6">
          {/* Search & Rows */}
          <div className="mb-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex w-full lg:w-1/2">
              <input
                type="text"
                placeholder="Search by crop or title..."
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

          {/* Table Section */}
          <div className="border border-gray-200 rounded-lg">
            <div className="w-full overflow-x-auto">
              <div className="min-w-full">
                <Table className="w-full divide-y divide-gray-200">
                  <TableHeader>
                    <TableRow className="bg-gray-50 sticky top-0 z-10 text-lg">
                      {[
                        "S.No",
                        "Crop Name",
                        "POP Title",
                        "Images",
                        "Videos",
                        "Documents",
                        "More Info",
                        "Status",
                        "Actions",
                      ].map((head) => (
                        <TableCell
                          key={head}
                          isHeader
                          className="text-center font-semibold px-6 py-3 whitespace-nowrap min-w-[120px]"
                        >
                          {head}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell className="py-20 text-center col-span-9">
                          Loading data...
                        </TableCell>
                      </TableRow>
                    ) : data.length === 0 ? (
                      <TableRow>
                        <TableCell className="py-20 text-center col-span-9">
                          No POP records found
                        </TableCell>
                      </TableRow>
                    ) : (
                      data.map((item, index) => {
                        // Get first available links
                        const firstImageLink =
                          item.ImageLink1 ||
                          item.ImageLink2 ||
                          item.ImageLink3 ||
                          null;
                        const firstVideoLink =
                          item.VideoLink1 ||
                          item.VideoLink2 ||
                          item.VideoLink3 ||
                          null;
                        const firstDocumentLink =
                          item.DocumentLink1 ||
                          item.DocumentLink2 ||
                          item.DocumentLink3 ||
                          null;

                        return (
                          <TableRow
                            key={item.Pop_ID}
                            className="hover:bg-gradient-to-r from-[#E8EBF0] to-[#F2F4F8] transition"
                          >
                            {/* S.No */}
                            <TableCell className="text-right py-4 px-6">
                              {(currentPage - 1) * rowsPerPage + index + 1}
                            </TableCell>

                            {/* Crop Name */}
                            <TableCell className="text-left">
                              {item.crop?.Crop_Name || "—"}
                            </TableCell>

                            {/* POP Title */}
                            <TableCell className="text-left">
                              {item.Pop_Title || "—"}
                            </TableCell>

                            {/* Images */}
                            <TableCell className="text-center">
                              {firstImageLink ? (
                                <a
                                  href={firstImageLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline text-blue-500"
                                >
                                  Image Link
                                </a>
                              ) : (
                                <span className="text-gray-400">No Image</span>
                              )}
                            </TableCell>

                            {/* Videos */}
                            <TableCell className="text-center">
                              {firstVideoLink ? (
                                <a
                                  href={firstVideoLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline text-blue-500"
                                >
                                  Video Link
                                </a>
                              ) : (
                                <span className="text-gray-400">No Video</span>
                              )}
                            </TableCell>

                            {/* Documents */}
                            <TableCell className="text-center">
                              {firstDocumentLink ? (
                                <a
                                  href={firstDocumentLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline text-blue-500"
                                >
                                  Document Link
                                </a>
                              ) : (
                                <span className="text-gray-400">
                                  No Document
                                </span>
                              )}
                            </TableCell>

                            {/* More Info Icon */}
                            {/* More Info Icon */}
                            <TableCell>
                              <div className="flex justify-center items-center">
                                <img
                                  src={helpicon}
                                  alt="Help Icon"
                                  className="cursor-pointer w-7 h-7 hover:scale-110 transition-transform duration-200"
                                  onClick={() => {
                                    setSelectedItem(item);
                                    setIsOpen(true);
                                  }}
                                />
                              </div>

                              {/* Popup Modal */}
                              {/* Popup Modal */}
                              {isOpen &&
                                selectedItem?.Pop_ID === item.Pop_ID && (
                                  <div
                                    id="default-modal"
                                    className="fixed inset-0 z-[999999] flex items-center justify-center bg-black bg-opacity-80"
                                  >
                                    <div className="relative p-4 w-full max-w-2xl max-h-full">
                                      <div className="relative bg-white rounded-lg shadow-lg">
                                        {/* Header */}
                                        <div className="flex items-center justify-between p-4 md:p-5 border-b rounded-t border-gray-200">
                                          <h3 className="text-xl font-semibold text-gray-900">
                                            More Information
                                          </h3>
                                          <button
                                            onClick={() => setIsOpen(false)}
                                            type="button"
                                            className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 inline-flex justify-center items-center"
                                          >
                                            ✕
                                          </button>
                                        </div>

                                        {/* Body */}
                                        <div className="p-4 md:p-5 space-y-6">
                                          {/* ========== IMAGE LINKS ========== */}
                                          {(() => {
                                            const allImages = [
                                              {
                                                num: 1,
                                                url: selectedItem?.ImageLink1,
                                              },
                                              {
                                                num: 2,
                                                url: selectedItem?.ImageLink2,
                                              },
                                              {
                                                num: 3,
                                                url: selectedItem?.ImageLink3,
                                              },
                                            ].filter((l) => l.url);

                                            if (allImages.length > 1) {
                                              return (
                                                <div>
                                                  <p className="font-medium text-gray-700 mb-2">
                                                    🖼 Extra Image Links:
                                                  </p>
                                                  <ul className="list-disc ml-5 space-y-1">
                                                    {allImages
                                                      .slice(1)
                                                      .map((img, idx) => (
                                                        <li key={idx}>
                                                          <span className="font-semibold">
                                                            Image Link {img.num}
                                                            :
                                                          </span>{" "}
                                                          <a
                                                            href={img.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-600 hover:underline break-words"
                                                          >
                                                            {img.url}
                                                          </a>
                                                        </li>
                                                      ))}
                                                  </ul>
                                                </div>
                                              );
                                            }
                                            return null;
                                          })()}

                                          {/* ========== VIDEO LINKS ========== */}
                                          {(() => {
                                            const allVideos = [
                                              {
                                                num: 1,
                                                url: selectedItem?.VideoLink1,
                                              },
                                              {
                                                num: 2,
                                                url: selectedItem?.VideoLink2,
                                              },
                                              {
                                                num: 3,
                                                url: selectedItem?.VideoLink3,
                                              },
                                            ].filter((l) => l.url);

                                            if (allVideos.length > 1) {
                                              return (
                                                <div>
                                                  <p className="font-medium text-gray-700 mb-2">
                                                    🎥 Extra Video Links:
                                                  </p>
                                                  <ul className="list-disc ml-5 space-y-1">
                                                    {allVideos
                                                      .slice(1)
                                                      .map((video, idx) => (
                                                        <li key={idx}>
                                                          <span className="font-semibold">
                                                            Video Link{" "}
                                                            {video.num}:
                                                          </span>{" "}
                                                          <a
                                                            href={video.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-600 hover:underline break-words"
                                                          >
                                                            {video.url}
                                                          </a>
                                                        </li>
                                                      ))}
                                                  </ul>
                                                </div>
                                              );
                                            }
                                            return null;
                                          })()}

                                          {/* ========== DOCUMENT LINKS ========== */}
                                          {(() => {
                                            const allDocs = [
                                              {
                                                num: 1,
                                                url: selectedItem?.DocumentLink1,
                                              },
                                              {
                                                num: 2,
                                                url: selectedItem?.DocumentLink2,
                                              },
                                              {
                                                num: 3,
                                                url: selectedItem?.DocumentLink3,
                                              },
                                            ].filter((l) => l.url);

                                            if (allDocs.length > 1) {
                                              return (
                                                <div>
                                                  <p className="font-medium text-gray-700 mb-2">
                                                    📄 Extra Document Links:
                                                  </p>
                                                  <ul className="list-disc ml-5 space-y-1">
                                                    {allDocs
                                                      .slice(1)
                                                      .map((doc, idx) => (
                                                        <li key={idx}>
                                                          <span className="font-semibold">
                                                            Document Link{" "}
                                                            {doc.num}:
                                                          </span>{" "}
                                                          <a
                                                            href={doc.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-600 hover:underline break-words"
                                                          >
                                                            {doc.url}
                                                          </a>
                                                        </li>
                                                      ))}
                                                  </ul>
                                                </div>
                                              );
                                            }
                                            return null;
                                          })()}

                                          {/* If nothing left */}
                                          {[
                                            selectedItem?.ImageLink1,
                                            selectedItem?.ImageLink2,
                                            selectedItem?.ImageLink3,
                                            selectedItem?.VideoLink1,
                                            selectedItem?.VideoLink2,
                                            selectedItem?.VideoLink3,
                                            selectedItem?.DocumentLink1,
                                            selectedItem?.DocumentLink2,
                                            selectedItem?.DocumentLink3,
                                          ].filter(Boolean).length <= 1 && (
                                            <p className="text-gray-500 text-center">
                                              No additional information
                                              available.
                                            </p>
                                          )}
                                        </div>

                                        {/* Footer */}
                                        <div className="flex items-center justify-end p-4 md:p-5 border-t border-gray-200 rounded-b">
                                          <button
                                            onClick={() => setIsOpen(false)}
                                            type="button"
                                            className="px-5 py-2.5 bg-blue-700 text-white rounded-lg hover:bg-blue-800 focus:ring-4 focus:ring-blue-300"
                                          >
                                            Close
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )}
                            </TableCell>

                            {/* Status */}
                            <TableCell className="text-center py-4 px-6">
                              <button
                                onClick={() =>
                                  handleToggleStatus(
                                    item.Pop_ID,
                                    item.Is_Active
                                  )
                                }
                                className={`px-2 py-1 text-white rounded ${
                                  item.Is_Active === 1
                                    ? "bg-[#157347] hover:bg-[#16A03E]"
                                    : "bg-[#BB2D3B] hover:bg-[#FF5C5C]"
                                }`}
                              >
                                {item.Is_Active === 1 ? "Active" : "Inactive"}
                              </button>
                            </TableCell>

                            {/* Actions */}
                            <TableCell className="text-center py-4 px-6">
                              <div className="flex justify-center gap-2">
                                <button
                                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"
                                  onClick={() => handlePopAction("copy", item)}
                                >
                                  <Copy className="w-4 h-4" />
                                </button>

                                <button
                                  className="p-2 text-green-600 hover:bg-green-100 rounded-lg"
                                  onClick={() => handlePopAction("edit", item)}
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-6">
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

      {/* ✅ Updated Styled Popup - Same as first code */}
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
            <ul className="space-y-3">
              {popupContent.links.map((link, index) => (
                <li key={index}>
                  <button
                    onClick={() => window.open(link, "_blank")}
                    className={`px-4 py-2 rounded text-white shadow 
                      ${
                        popupContent.title === "Documents"
                          ? "bg-blue-600 hover:bg-blue-700"
                          : popupContent.title === "Images"
                          ? "bg-green-600 hover:bg-green-700"
                          : "bg-red-600 hover:bg-red-700"
                      }`}
                  >
                    {popupContent.title} {index + 1}
                  </button>
                </li>
              ))}
            </ul>
          </div>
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
