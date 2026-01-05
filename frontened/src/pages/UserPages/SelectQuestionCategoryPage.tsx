import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  GetAllCropQuestionCategories,
  fetchPopDocuments,
  UpdateMessageReadStatus,
} from "../../services/Common";
import Swal from "sweetalert2";

import logo from "../../assests/images/KhetGurunew.png";
import clickhere1 from "../../assests/images/clickhere1.png";
import { Mail, X, LogOut } from "lucide-react";
import folder from "../../assests/images/folder-directory-files-icon.svg";
import video from "../../assests/images/video.svg";
import gallery from "../../assests/images/gallery-svgrepo-com.svg";
import ScrollToggleButton from "../../components/common/ScrollToggleButton";

import {
  ArrowLeft,
  Grid3X3,
  List,
  Sprout,
  FileText,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Image,
  Video,
  ExternalLink,
} from "lucide-react";
import Footer from "../../components/common/Footer";

// ✅ Corrected interface based on your API
interface Category {
  Crop_QuestionCategory_ID: number;
  Crop_list_ID: number;
  Crop_Stages_ID: number;
  Is_Active: number;
  CropCategory: {
    Crop_Stages_ID: number;
    Crop_Category_Name: string;
    Crop_Category_Image: string | null;
    Sort_Order: number;
  };
  crop_master: {
    Crop_list_ID: number;
    Crop_Name: string;
  };
}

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

interface MasterMessage {
  Subject: string;
  Message_Text: string;
}

interface UserMessage {
  User_Message_ID: number;
  Is_Read: number;
  masterMessage: MasterMessage;
}
const SelectQuestionCategory: React.FC = () => {
  const navigate = useNavigate();
  const { cropId } = useParams();

  //const [viewMode, setViewMode] = useState<"grid" | "list">("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<PopDocument[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filteredDocs, setFilteredDocs] = useState<PopDocument[]>([]); // new
  const [messages, setMessages] = useState<UserMessage[]>([]);
  const [selectedMsg, setSelectedMsg] = useState<UserMessage | null>(null);
  const [Sort_Order, setSortOrder] = useState<"asc" | "desc">("desc");

  const [selectedCropId, setSelectedCropId] = useState<number | null>(null);

  // जब cropId URL से आए तो उसे state में डाल दो
  useEffect(() => {
    if (cropId) {
      setSelectedCropId(Number(cropId));
    }
  }, [cropId]);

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

  // useEffect(() => {
  //   if (categories.length > 0 && documents.length > 0) {
  //     const cropIds = categories.map((cat) => cat.Crop_list_ID);
  //     const matched = documents.filter(
  //       (doc) =>
  //         (doc.Crop_ID && cropIds.includes(doc.Crop_ID)) ||
  //         (doc.Crop_list_ID && cropIds.includes(doc.Crop_list_ID)) ||
  //         (doc.crop?.Crop_List_ID && cropIds.includes(doc.crop.Crop_List_ID))
  //     );
  //     setFilteredDocs(matched);
  //   } else {
  //     setFilteredDocs([]);
  //   }
  // }, [categories, documents]);

  useEffect(() => {
    if (documents.length > 0) {
      if (categories.length > 0) {
        // अगर category चुनी हुई है तो category से filter
        const cropIds = categories.map((cat) => cat.Crop_list_ID);
        const matched = documents.filter(
          (doc) =>
            (doc.Crop_ID && cropIds.includes(doc.Crop_ID)) ||
            (doc.Crop_list_ID && cropIds.includes(doc.Crop_list_ID)) ||
            (doc.crop?.Crop_List_ID && cropIds.includes(doc.crop.Crop_List_ID))
        );
        setFilteredDocs(matched);
      } else if (selectedCropId) {
        // ❗ अगर category नहीं है, तो crop id से filter करो
        const matched = documents.filter(
          (doc) =>
            doc.Crop_ID === selectedCropId ||
            doc.Crop_list_ID === selectedCropId ||
            doc.crop?.Crop_List_ID === selectedCropId
        );
        setFilteredDocs(matched);
      } else {
        setFilteredDocs([]);
      }
    } else {
      setFilteredDocs([]);
    }
  }, [categories, documents, selectedCropId]);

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
      ? `https://rmspro.geecomindia.in/uploads/${image}`
      : // `https://rmspro.geecomindia.in/uploads/${image}`
        "/placeholder.png";
    //  ? `http://localhost:5000/uploads/${image}`: "/placeholder.png";
  };

  // Render link buttons for both views
  const renderLinkButtons = (document: PopDocument, isListView = false) => (
    <div className={`space-y-2  ${isListView ? "flex flex-wrap gap-1" : ""}`}>
      {/* Video Links */}

      {/* Document Links */}
      <button
        onClick={() =>
          document.DocumentLink1 && handleLinkClick(document.DocumentLink1)
        }
        disabled={!document.DocumentLink1}
        className={`${
          isListView ? "flex-1 min-w-[120px]" : "w-full"
        } flex items-center justify-center gap-1 py-2 px-3 rounded-lg font-medium transition-all duration-200 ${
          document.DocumentLink1
            ? "bg-yellow-200 text-yellow-700 hover:bg-yellow-300 hover:shadow-md cursor-pointer"
            : "bg-gray-100 text-gray-400 cursor-not-allowed"
        }`}
      >
        <img src={folder} alt="Document" className="w-10 h-10 object-contain" />
        <span>{`${getCropName(document)} - POP Document 1`}</span>
        {document.DocumentLink1 && ""}
      </button>

      {document.DocumentLink2 && (
        <button
          onClick={() =>
            document.DocumentLink2 && handleLinkClick(document.DocumentLink2)
          }
          className={`${
            isListView ? "flex-1 min-w-[120px]" : "w-full"
          } flex items-center justify-center gap- py-2 px-3 rounded-lg font-medium transition-all duration-200 bg-yellow-200 text-yellow-700 hover:bg-yellow-300 hover:shadow-md cursor-pointer`}
        >
          <img
            src={folder}
            alt="Document"
            className="w-10 h-10 object-contain"
          />

          <span>{`${getCropName(document)} - POP Document 2`}</span>
        </button>
      )}

      {document.DocumentLink3 && (
        <button
          onClick={() =>
            document.DocumentLink3 && handleLinkClick(document.DocumentLink3)
          }
          className={`${
            isListView ? "flex-1 min-w-[120px]" : "w-full"
          } flex items-center justify-center gap-1 py-2 px-3 rounded-lg font-medium transition-all duration-200 bg-yellow-200 text-yellow-700 hover:bg-yellow-300 hover:shadow-md cursor-pointer`}
        >
          <img
            src={folder}
            alt="Document"
            className="w-10 h-10 object-contain"
          />

          <span>{`${getCropName(document)} - POP Document 3`}</span>
        </button>
      )}
      <button
        onClick={() =>
          document.VideoLink1 && handleLinkClick(document.VideoLink1)
        }
        disabled={!document.VideoLink1}
        className={`${
          isListView ? "flex-1 min-w-[120px]" : "w-full"
        } flex items-center justify-center gap-1 py-2 px-3 rounded-lg  font-medium transition-all duration-200 ${
          document.VideoLink1
            ? "bg-blue-200 text-blue-700 hover:bg-blue-300 hover:shadow-md cursor-pointer"
            : "bg-gray-100 text-gray-400 cursor-not-allowed"
        }`}
      >
        <img src={video} alt="Document" className="w-10 h-10 object-contain" />
        <span>{`${getCropName(document)} - POP Video 1`}</span>
        {document.VideoLink1 && ""}
      </button>

      {document.VideoLink2 && (
        <button
          onClick={() => handleLinkClick(document.VideoLink2)}
          className={`${
            isListView ? "flex-1 min-w-[120px]" : "w-full"
          } flex items-center justify-center gap-1 py-2 px-3 rounded-lg font-medium transition-all duration-200 bg-blue-200 text-blue-700 hover:bg-blue-300 hover:shadow-md cursor-pointer`}
        >
          <img
            src={video}
            alt="Document"
            className="w-10 h-10 object-contain"
          />
          <span>{`${getCropName(document)} -POP Video 2`}</span>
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
        } flex items-center justify-center gap-1 py-2 px-3 rounded-lg font-medium transition-all duration-200 ${
          document.ImageLink1
            ? "bg-orange-200 text-orange-700 hover:bg-orange-300 hover:shadow-md cursor-pointer"
            : "bg-gray-100 text-gray-400 cursor-not-allowed"
        }`}
      >
        <img
          src={gallery}
          alt="Document"
          className="w-10 h-10 object-contain"
        />
        <span>{`${getCropName(document)} - POP Image 1`}</span>
        {document.ImageLink1 && ""}
      </button>

      {document.ImageLink2 && (
        <button
          onClick={() => handleLinkClick(document.ImageLink2)}
          className={`${
            isListView ? "flex-1 min-w-[120px]" : "w-full"
          } flex items-center justify-center gap-1 py-2 px-3 rounded-lg  font-medium transition-all duration-200 bg-orange-200 text-orange-700 hover:bg-orange-300 hover:shadow-md cursor-pointer`}
        >
          <img
            src={gallery}
            alt="Document"
            className="w-10 h-10 object-contain"
          />
          <span>{`${getCropName(document)} -  POP Image 2`}</span>
        </button>
      )}
    </div>
  );

  // Loading skeleton

  // ✅ Update this if your backend URL is different
  // const IMAGE_BASE_URL = "http://localhost:5000/uploads/cropcategory";
  const IMAGE_BASE_URL = "https://rmspro.geecomindia.in/uploads/cropcategory";

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const res = await GetAllCropQuestionCategories({
          page: 1,
          limit: 20,
          Crop_list_ID: cropId,
        });

        if (res.data.success) {
          const activeCategories = res.data.data.filter(
            (cat: Category) => cat.Is_Active === 1
          );
          setCategories(activeCategories);
        }
      } catch (error) {
        console.error("❌ Error fetching categories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [cropId]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const res = await GetAllCropQuestionCategories({
          page: 1,
          limit: 20,
          Crop_list_ID: cropId,
          Sort_Order: Sort_Order,
        });

        if (res.data.success) {
          const activeCategories = res.data.data.filter(
            (cat: Category) => cat.Is_Active === 1
          );

          // ✅ Sort by Sort_Order (ascending)
          activeCategories.sort(
            (a: Category, b: Category) =>
              a.CropCategory.Sort_Order - b.CropCategory.Sort_Order
          );

          setCategories(activeCategories);
        }
      } catch (error) {
        console.error("❌ Error fetching categories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [cropId, Sort_Order]);

  const handleClick = (categoryId: number) => {
    navigate(`/crop/crop-category/crop-faq/${cropId}/${categoryId}`);
  };

  // ✅ Updated image rendering logic
  const renderCategoryImage = (category: Category, isListView: boolean) => {
    const containerClasses = `
      flex items-center justify-center overflow-hidden
      bg-green-100 group-hover:bg-green-200
      ${isListView ? "h-20 " : "h-20 w-20"}
    `;

    const imageName = category?.CropCategory?.Crop_Category_Image;

    if (imageName) {
      return (
        <div className={containerClasses}>
          <img
            src={`${IMAGE_BASE_URL}/${imageName}`}
            alt={category?.CropCategory?.Crop_Category_Name || "Category"}
            className="object-contain mx-auto"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              e.currentTarget.nextElementSibling?.classList.remove("hidden");
            }}
          />
          <span className={`${isListView ? "text-3xl" : "text-5xl"} hidden`}>
            📂
          </span>
        </div>
      );
    } else {
      return (
        <div className={containerClasses}>
          <span className={isListView ? "text-3xl" : "text-5xl"}>📂</span>
        </div>
      );
    }
  };

  // ✅ Logout handler
  const handleLogout = () => {
    Swal.fire({
      title: "क्या आप लॉगआउट करना चाहते हैं?",
      text: "आप लॉगआउट हो जाएंगे।",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "हाँ, लॉगआउट करें",
      cancelButtonText: "नहीं",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("user");
        localStorage.removeItem("loginTime");
        localStorage.removeItem("lastActivity");

        navigate("/"); // सीधे redirect
      }
    });
  };

  // ✅ Messages handler
  const handleMessagesClick = () => {
    if (userId) {
      navigate(`/message/${userId}`);
    } else {
      Swal.fire({
        icon: "warning",
        title: "लॉगिन आवश्यक",
        text: "कृपया पहले लॉगिन करें।",
      }).then(() => navigate("/"));
    }
  };

  // ✅ Update message status
  const handleMarkAsRead = async (msg: UserMessage) => {
    try {
      if (msg.Is_Read === 0) {
        await UpdateMessageReadStatus({
          User_Message_ID: msg.User_Message_ID,
          Is_Read: 1,
          Add_Update_By_User: userId,
        });

        // Update UI locally
        setMessages((prev) =>
          prev.map((m) =>
            m.User_Message_ID === msg.User_Message_ID ? { ...m, Is_Read: 1 } : m
          )
        );
      }

      // ✅ Show message in modal
      setSelectedMsg(msg);
    } catch (err) {
      console.error("Failed to update message status:", err);
    }
  };

  return (
    <div className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 bg-green-200">
        <div className="bg-green-200 backdrop-blur-sm border-b border-green-100 sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              {/* ✅ Left: Logo */}
              <div className="flex items-center">
                <img
                  src={logo}
                  alt="Logo"
                  className="h-16 sm:h-22 xs:h-16 object-contain cursor-pointer"
                  onClick={() => navigate("/Home")}
                />
              </div>

              {/* ✅ Center: Title */}
              <div className="flex-1 text-center">
                <h1 className="text-2xl font-bold text-gray-800">
                  फसल चरण चुनें
                </h1>
                <p className="text-gray-600">(Select a Crop Stage)</p>
              </div>

              {/* ✅ Right: Logout */}
              <div>
                <button
                  onClick={handleLogout}
                  className="p-3 rounded-lg bg-red-600 hover:bg-red-700 transition"
                >
                  <LogOut className="w-6 h-6 text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ScrollToggleButton />

      <div className="space-y-8 py-8 pb-5">
        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 max-w-6xl mx-auto">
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

        {/* POP Documents */}
        {!loading && !error && filteredDocs.length > 0 ? (
          <div className="max-w-7xl mx-auto px-6 space-y-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 bg-red-100 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            {filteredDocs.map((document) => (
              <div
                key={document.Pop_ID}
                className="group bg-white rounded-2xl p-4 shadow-lg border border-gray-200 transition-all duration-300 hover:shadow-xl hover:border-green-300 flex items-center gap-4"
              >
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-800 text-2xl mb-1 truncate group-hover:text-green-700">
                    {document.Pop_Title}
                  </h3>
                  <p className="text-gray-600 text-xl mb-3 truncate">
                    {getCropName(document)}
                  </p>
                  <p className="text-xl">{renderLinkButtons(document, true)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !loading &&
          !error && (
            <div className="text-center py-16 px-6">
              <div className="p-4 bg-gray-100 rounded-full w-16 h-16 mx-auto mb-4">
                <FileText className="w-8 h-8 text-gray-400 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Data Not Found
              </h3>
              <p className="text-gray-600 text-lg font-bold max-w-md mx-auto">
                No matching POP documents found for this crop.
              </p>
            </div>
          )
        )}

        {/* Pagination */}
        {!loading && !error && totalPages > 1 && (
          <div className="flex items-center justify-center gap-1 px-6">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-3 rounded-xl border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNumber;
              if (totalPages <= 5) pageNumber = i + 1;
              else if (currentPage <= 3) pageNumber = i + 1;
              else if (currentPage >= totalPages - 2)
                pageNumber = totalPages - 4 + i;
              else pageNumber = currentPage - 2 + i;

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

      {/* Categories - Always Grid View */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <p className="text-center text-gray-500">Loading categories...</p>
        ) : categories.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <Sprout className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No active categories found
            </h3>
            <p className="text-gray-600 mb-4">
              Currently no active categories available
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {categories.map((category) => (
              <div
                key={category.Crop_QuestionCategory_ID}
                onClick={() => handleClick(category.Crop_QuestionCategory_ID)}
                className="group cursor-pointer"
              >
                <div className="bg-white rounded-xl border border-gray-200 shadow-lg hover:border-green-400 hover:shadow-md transition-all p-4 flex items-center justify-between h-25">
                  {/* Left Image */}
                  <div className="flex items-center flex-shrink-0">
                    {renderCategoryImage(category, false)}
                  </div>

                  {/* Name in Middle */}
                  <div className="ml-4 flex-1 min-w-0">
                    <h3 className="font-bold text-gray-800 text-base text-xl group-hover:text-green-700 whitespace-normal break-words">
                      {category?.CropCategory?.Crop_Category_Name ||
                        "Unnamed Category"}
                    </h3>
                  </div>

                  {/* Icon on Right */}
                  <div className="flex-shrink-0">
                    <img
                      src={clickhere1}
                      alt="Right Icon"
                      className="w-10 h-10 object-contain"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 bg-[#E9FEEF]">
          <Footer />
        </div>
      </div>
    </div>
  );
};
export default SelectQuestionCategory;
