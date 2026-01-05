import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Image,
  Video,
  ExternalLink,
  ArrowLeft,
  Grid3X3,
  List,
} from "lucide-react";
import logo from "../../assests/images/KhetGure.jpg";
import { fetchPopDocuments } from "../../services/Common"; // adjust the path

interface CropData {
  Crop_List_ID: number;
  Crop_Name: string;
  Crop_Image: string;
}

interface PopDocument {
  Pop_ID: number;
  Crop_ID: number;
  Crop_Name: string;
  Pop_Title: string;
  VideoLink1: string | null;
  VideoLink2: string | null;
  ImageLink1: string | null;
  ImageLink2: string | null;
  DocumentLink1: string | null;
  DocumentLink2: string | null;
  DocumentLink3: string | null;
  Is_Active: number;
  Add_By_User: string;
  createdAt: string;
  updatedAt: string;
  Crop_Image?: string | null;
  crop?: CropData;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  total: number;
  currentPage: number;
  totalPages: number;
  data: PopDocument[];
}

const PackageOfPractices: React.FC = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<PopDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [viewMode, setViewMode] = useState("grid");

  // Fetch documents from API
  const fetchDocuments = async (page: number = 1) => {
    try {
      setLoading(true);
      setError(null);

      const res = await fetchPopDocuments({
        page,
        limit: 10,
        search: "",
        isActive: 1,
      });

      const result: ApiResponse = res.data;

      if (result.success) {
        setDocuments(result.data);
        setCurrentPage(result.currentPage);
        setTotalPages(result.totalPages);
        setTotal(result.total);
      } else {
        setError(result.message || "Failed to fetch documents");
      }
    } catch (err) {
      setError("Error loading documents");
      console.error("Error fetching POP documents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments(currentPage);
  }, [currentPage]);

  // Handle link clicks
  const handleLinkClick = (url: string | null) => {
    if (url) {
      window.open(url, "_blank");
    }
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Get crop name - check both direct property and nested crop object
  const getCropName = (document: PopDocument): string => {
    return document.Crop_Name || document.crop?.Crop_Name || "N/A";
  };

  const getCropImage = (document: PopDocument): string => {
    const image = document.Crop_Image || document.crop?.Crop_Image;
    return image
      ? // ? `http://localhost:5000/uploads/${image}`
        `https://rmspro.geecomindia.in/uploads/${image}`
      : "/placeholder.png";
  };

  // Render link buttons for both views
  const renderLinkButtons = (document: PopDocument, isListView = false) => (
    <div className={`space-y-2 ${isListView ? "flex flex-wrap gap-2" : ""}`}>
      {/* Video Links */}
      <button
        onClick={() =>
          document.VideoLink1 && handleLinkClick(document.VideoLink1)
        }
        disabled={!document.VideoLink1}
        className={`${
          isListView ? "flex-1 min-w-[120px]" : "w-full"
        } flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
          document.VideoLink1
            ? "bg-red-100 text-red-700 hover:bg-red-200 hover:shadow-md cursor-pointer"
            : "bg-gray-100 text-gray-400 cursor-not-allowed"
        }`}
      >
        <Video className="w-4 h-4" />
        <span>Video 1</span>
        {document.VideoLink1 && <ExternalLink className="w-3 h-3" />}
      </button>

      {document.VideoLink2 && (
        <button
          onClick={() => handleLinkClick(document.VideoLink2)}
          className={`${
            isListView ? "flex-1 min-w-[120px]" : "w-full"
          } flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 bg-red-100 text-red-700 hover:bg-red-200 hover:shadow-md cursor-pointer`}
        >
          <Video className="w-4 h-4" />
          <span>Video 2</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      )}

      {/* Document Links */}
      <button
        onClick={() =>
          document.DocumentLink1 && handleLinkClick(document.DocumentLink1)
        }
        disabled={!document.DocumentLink1}
        className={`${
          isListView ? "flex-1 min-w-[120px]" : "w-full"
        } flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
          document.DocumentLink1
            ? "bg-blue-100 text-blue-700 hover:bg-blue-200 hover:shadow-md cursor-pointer"
            : "bg-gray-100 text-gray-400 cursor-not-allowed"
        }`}
      >
        <FileText className="w-4 h-4" />
        <span>Document 1</span>
        {document.DocumentLink1 && <ExternalLink className="w-3 h-3" />}
      </button>

      {document.DocumentLink2 && (
        <button
          onClick={() =>
            document.DocumentLink2 && handleLinkClick(document.DocumentLink2)
          }
          className={`${
            isListView ? "flex-1 min-w-[120px]" : "w-full"
          } flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 bg-blue-100 text-blue-700 hover:bg-blue-200 hover:shadow-md cursor-pointer`}
        >
          <FileText className="w-4 h-4" />
          <span>Document 2</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      )}

      {document.DocumentLink3 && (
        <button
          onClick={() =>
            document.DocumentLink3 && handleLinkClick(document.DocumentLink3)
          }
          className={`${
            isListView ? "flex-1 min-w-[120px]" : "w-full"
          } flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 bg-blue-100 text-blue-700 hover:bg-blue-200 hover:shadow-md cursor-pointer`}
        >
          <FileText className="w-4 h-4" />
          <span>Document 3</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      )}

      {/* Image Links */}
      <button
        onClick={() =>
          document.ImageLink1 && handleLinkClick(document.ImageLink1)
        }
        disabled={!document.ImageLink1}
        className={`${
          isListView ? "flex-1 min-w-[120px]" : "w-full"
        } flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
          document.ImageLink1
            ? "bg-green-100 text-green-700 hover:bg-green-200 hover:shadow-md cursor-pointer"
            : "bg-gray-100 text-gray-400 cursor-not-allowed"
        }`}
      >
        <Image className="w-4 h-4" />
        <span>Image 1</span>
        {document.ImageLink1 && <ExternalLink className="w-3 h-3" />}
      </button>

      {document.ImageLink2 && (
        <button
          onClick={() => handleLinkClick(document.ImageLink2)}
          className={`${
            isListView ? "flex-1 min-w-[120px]" : "w-full"
          } flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 bg-green-100 text-green-700 hover:bg-green-200 hover:shadow-md cursor-pointer`}
        >
          <Image className="w-4 h-4" />
          <span>Image 2</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      )}
    </div>
  );

  // Loading skeleton
  const LoadingSkeleton = () => (
    <div
      className={`max-w-6xl mx-auto px-6 ${
        viewMode === "grid"
          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          : "space-y-4"
      }`}
    >
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className={`bg-white rounded-2xl shadow-lg border border-gray-200 ${
            viewMode === "list" ? "p-4 flex items-center gap-4" : "p-6"
          }`}
        >
          <div className="animate-pulse">
            <div
              className={`bg-gray-200 rounded-full mb-4 ${
                viewMode === "list" ? "w-16 h-16" : "w-16 h-16 mx-auto"
              }`}
            ></div>
            {viewMode === "grid" && (
              <>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded mb-4"></div>
                <div className="space-y-2">
                  <div className="h-8 bg-gray-200 rounded"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </div>
              </>
            )}
            {viewMode === "list" && (
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded"></div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-green-100 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <div className="flex items-center gap-3">
              <img
                src={logo}
                alt="Logo"
                className="h-16 sm:h-22 xs:h-16 object-contain cursor-pointer"
                onClick={() => navigate("/Home")}
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  सल उत्पादन की विधियाँ
                </h1>
                <p className="text-gray-600">(Package of Practices of Crops)</p>
              </div>
            </div>
          </div>

          {/* View Mode Toggle Button */}
          <button
            onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            {viewMode === "grid" ? (
              <List className="w-5 h-5 text-gray-600" />
            ) : (
              <Grid3X3 className="w-5 h-5 text-gray-600" />
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-8 py-8">
        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 max-w-6xl mx-auto mx-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-red-500" />
              <div>
                <h3 className="font-semibold text-red-800">
                  Error Loading Documents
                </h3>
                <p className="text-red-600">{error}</p>
              </div>
            </div>
            <button
              onClick={() => fetchDocuments(currentPage)}
              className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && <LoadingSkeleton />}

        {/* Documents Grid/List */}
        {!loading && !error && documents.length > 0 && (
          <div
            className={`max-w-6xl mx-auto px-6 ${
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
                : "space-y-4"
            }`}
          >
            {documents.map((document) => {
              if (viewMode === "list") {
                return (
                  <div
                    key={document.Pop_ID}
                    className="group bg-white rounded-2xl p-4 shadow-lg border border-gray-200 transition-all duration-300 hover:shadow-xl hover:border-green-300 flex items-center gap-4"
                  >
                    {/* Crop Image - List View */}
                    <div className="w-20 h-20 rounded-full overflow-hidden bg-green-50 group-hover:bg-green-100 flex items-center justify-center flex-shrink-0">
                      <img
                        src={getCropImage(document)}
                        alt={getCropName(document)}
                        className="w-16 h-16 object-contain"
                        onError={(e) =>
                          (e.currentTarget.src = "/placeholder.png")
                        }
                      />
                    </div>

                    {/* Content - List View */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-gray-800 text-lg mb-1 truncate group-hover:text-green-700">
                        {document.Pop_Title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3 truncate">
                        {getCropName(document)}
                      </p>
                      {renderLinkButtons(document, true)}
                    </div>
                  </div>
                );
              }

              // Grid View (Original)
              return (
                <div
                  key={document.Pop_ID}
                  className="group bg-white rounded-2xl p-6 shadow-lg border border-gray-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-green-300"
                >
                  {/* Logo/Icon at top */}
                  <div className="w-55 h-50 mb-4 mx-auto rounded-2xl overflow-hidden bg-green-35 group-hover:bg-green-100 flex items-center justify-center">
                    <img
                      src={getCropImage(document)}
                      alt={getCropName(document)}
                      className="w-full h-full object-contain p-2"
                      onError={(e) =>
                        (e.currentTarget.src = "/placeholder.png")
                      }
                    />
                  </div>

                  {/* Document Title */}
                  <h3 className="font-bold text-gray-800 text-center text-sm leading-tight min-h-[40px] flex items-center justify-center">
                    {document.Pop_Title}
                  </h3>

                  {/* Crop Name */}
                  <div className="font-bold text-gray-800 mb-3 text-center text-sm leading-tight min-h-[40px] flex items-center justify-center">
                    <div className="flex items-center justify-center gap-1">
                      <span className="truncate">{getCropName(document)}</span>
                    </div>
                  </div>

                  {/* Link Buttons */}
                  {renderLinkButtons(document)}
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && documents.length === 0 && (
          <div className="text-center py-16 px-6">
            <div className="p-4 bg-gray-100 rounded-full w-16 h-16 mx-auto mb-4">
              <FileText className="w-8 h-8 text-gray-400 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No Documents Found
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              There are no package of practices documents available at the
              moment.
            </p>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 px-6">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-3 rounded-xl border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNumber;
              if (totalPages <= 5) {
                pageNumber = i + 1;
              } else if (currentPage <= 3) {
                pageNumber = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNumber = totalPages - 4 + i;
              } else {
                pageNumber = currentPage - 2 + i;
              }

              return (
                <button
                  key={pageNumber}
                  onClick={() => handlePageChange(pageNumber)}
                  className={`px-4 py-3 rounded-xl border transition-colors ${
                    currentPage === pageNumber
                      ? "bg-green-600 text-white border-green-600"
                      : "border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-3 rounded-xl border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PackageOfPractices;
