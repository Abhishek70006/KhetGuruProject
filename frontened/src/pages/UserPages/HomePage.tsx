import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Navbar from "../../components/common/Navbar";
import SearchBar from "../../components/common/SeachBar";
import fasallogo from "../../assests/images/complete information of crop.svg";
import details from "../../assests/images/basicinfo.svg";
import farmerdetailslogo from "../../assests/images/crop production information.svg";
import farmeraddress from "../../assests/images/Add address.svg";
import crop from "../../assests/images/estimated quantity of crop.svg";
import harvesting from "../../assests/images/harvesting.svg";
import Seasonal from "../../assests/images/Seasonal.svg";
import faq from "../../assests/images/faq-icon.svg";
import mahila from "../../assests/images/mahila.svg";
import ScrollToggleButton from "../../components/common/ScrollToggleButton";

import { motion } from "framer-motion";

import {
  fetchUnreadMessagesCount,
  getUniversalSearch,
  insertAddopMaster,
  didYouMean,
  GetAllActiveCropMaster,
} from "../../services/Common";
import Footer from "../../components/common/Footer";

const HomePage = () => {
  const navigate = useNavigate();

  const storedUser = localStorage.getItem("user");
  const userId = storedUser ? JSON.parse(storedUser).User_ID : null;

  const [searchQuery, setSearchQuery] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [didYouMeanText, setDidYouMeanText] = useState("");
  const [hasSuggested, setHasSuggested] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ Crops

  const [crops, setCrops] = useState([]);
  const [loadingCrops, setLoadingCrops] = useState(true);
  const [showAllCrops, setShowAllCrops] = useState(false);
  const [expandedCrops, setExpandedCrops] = useState({});
  const [initialCropCount, setInitialCropCount] = useState(2); // ✅ New

  // ✅ Handle responsive crop count
  useEffect(() => {
    const updateCropCount = () => {
      if (window.innerWidth >= 768) {
        setInitialCropCount(3); // Desktop view
      } else {
        setInitialCropCount(2); // Mobile view
      }
    };

    updateCropCount();
    window.addEventListener("resize", updateCropCount);

    return () => window.removeEventListener("resize", updateCropCount);
  }, []);

  // ✅ Get crops to display

  // add inside your HomePage component, just before the `return (...)`

  const dataCollectionItems = [
    {
      title: "मूल जानकारी",
      subtitle: "(Basic Information)",
      path: userId ? `/farmer/${userId}` : "/",
      icon: details, // ✅ use imported svg
    },
    {
      title: "पता जोड़ें",
      subtitle: "(Add Address)",
      path: "/farmer",
      icon: farmeraddress,
    },
    {
      title: "खेत का विवरण",
      subtitle: "(Farmer Land Details)",
      path: "/farmer/land-information",
      icon: farmeraddress,
    },
    {
      title: "अनुमानित उत्पादन",
      subtitle: "(Estimated Production)",
      path: "/yearseason",
      icon: crop, // ✅ use imported svg
    },
    {
      title: "फसल कटाई और वास्तविक उत्पादन",
      subtitle: "(Harvesting & Actual Production)",
      path: "/Year-season-Actual",
      icon: harvesting, // ✅ use imported svg
    },
    {
      title: "आपूर्ति - बारहमासी / मौसमी फसल",
      subtitle: "(Supply - Perennial / Seasonal Crop)",
      path: "/seasonalcrop",
      icon: Seasonal,
    },
  ];

  const [showDropdown, setShowDropdown] = useState(false);

  // ✅ Fetch unread messages
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const response = await fetchUnreadMessagesCount({ User_ID: userId });
        if (response.data?.status === 200) {
          setUnreadCount(Number(response.data.data) || 0);
        }
      } catch (error) {
        console.error("Failed to fetch unread messages:", error);
      }
    };

    if (userId) fetchUnreadCount();
  }, [userId]);

  // ✅ Fetch all crops
  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const res = await GetAllActiveCropMaster();
        if (res.data.success) {
          setCrops(res.data.data);
        }
      } catch (error) {
        console.error("Error fetching crops:", error);
      } finally {
        setLoadingCrops(false);
      }
    };
    fetchCrops();
  }, []);

  // ✅ Did You Mean
  useEffect(() => {
    if (!searchQuery.trim()) {
      setDidYouMeanText("");
      setHasSuggested(false);
      return;
    }

    if (hasSuggested) return;

    const timer = setTimeout(async () => {
      try {
        const suggestionRes = await didYouMean({ query: searchQuery });

        if (suggestionRes.data?.success && suggestionRes.data.suggestion) {
          setDidYouMeanText(suggestionRes.data.suggestion);
          setHasSuggested(true);
        } else {
          setDidYouMeanText("");
        }
      } catch (error) {
        console.error("DidYouMean check failed:", error);
        setDidYouMeanText("");
      }
    }, 1400);

    return () => clearTimeout(timer);
  }, [searchQuery, hasSuggested]);

  // ✅ Voice Search
  const handleVoiceSearch = () => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Voice recognition not supported in this browser");
      return;
    }

    const SpeechRecognition = window.webkitSpeechRecognition;
    const recog = new SpeechRecognition();
    recog.lang = "hi-IN";
    recog.start();
    recog.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);
    };
  };

  const handleSearch = async () => {
    const query = searchQuery.trim();
    if (!query) return;

    if (!userId) {
      Swal.fire({
        icon: "warning",
        title: "Not Logged In",
        text: "Please login first to search.",
        confirmButtonText: "OK",
      }).then(() => navigate("/"));
      return;
    }

    try {
      setLoading(true);

      const res = await getUniversalSearch({
        page: 1,
        limit: 100,
        search: query,
        Is_Active: 1, // ✅ Only active results
      });

      if (res.data?.status === 200 && res.data.data.length > 0) {
        setSearchResults(res.data.data);

        // ✅ Navigate with results
        navigate("/crop/search", {
          state: { searchQuery: query, data: res.data.data },
        });
      } else {
        // ✅ No results found
        if (query.length < 10) {
          Swal.fire({
            icon: "info",
            title: "No Results",
            text: "कोई परिणाम नहीं मिला। कृपया और स्पष्ट प्रश्न दर्ज करें।",
            confirmButtonText: "OK",
          });
          return;
        }

        // ✅ Insert new question
        try {
          await insertAddopMaster({
            User_ID: userId,
            Addop_Question_By_Farmer: query,
          });

          Swal.fire({
            icon: "info",
            title: "No Results",
            html: `आपके प्रश्न का उत्तर अभी उपलब्ध नहीं है, कृपया 48 घंटे बाद जांच करें। <br/><br/> 
          (The answer to your question is not available at the moment, please check back after 48 hours.)`,
            confirmButtonText: "OK",
          });
        } catch (insertError: any) {
          console.error("Failed to save question:", insertError);

          if (
            insertError.response?.data?.success === false &&
            insertError.response.data.message === "This question already exists"
          ) {
            Swal.fire({
              icon: "info",
              title: "प्रश्न पहले से मौजूद है",
              html: `यह प्रश्न पहले से ही हमारे सिस्टम में दर्ज है। <br/><br/>
            (This question already exists in our system.)`,
              confirmButtonText: "OK",
            });
          } else {
            Swal.fire({
              icon: "error",
              title: "Error",
              text:
                insertError.response?.data?.message ||
                "Failed to save your question",
              confirmButtonText: "OK",
            });
          }
        }
      }
      setSearchQuery("");
    } catch (error) {
      console.error("❌ Universal search failed:", error);
      Swal.fire({
        icon: "error",
        title: "Search Failed",
        text: "Something went wrong while fetching FAQs",
      });
    } finally {
      setLoading(false);
    }
  };

  // ✅ Toggle function for showing/hiding all crops
  const toggleShowAllCrops = () => {
    setShowAllCrops(!showAllCrops);
    // Reset all expanded crops when toggling view
    setExpandedCrops({});
  };

  // ✅ Toggle individual crop expansion
  const toggleCropExpansion = (cropId) => {
    setExpandedCrops((prev) => {
      const newExpanded = { ...prev };

      // If clicking on already expanded crop, collapse it
      if (newExpanded[cropId]) {
        delete newExpanded[cropId];
      } else {
        // Close all other expanded crops and open this one
        Object.keys(newExpanded).forEach((key) => {
          delete newExpanded[key];
        });
        newExpanded[cropId] = true;
      }

      return newExpanded;
    });
  };

  useEffect(() => {
    // Yaha sirf wahi keys clear karo jo autofill cause kar rahe hain
    localStorage.removeItem("seasonId");
    localStorage.removeItem("cropId");
    localStorage.removeItem("yearId");
  }, []);
  // ✅ Handle card click - show all crops or collapse to show only 2
  const handleCardClick = (e) => {
    // Prevent card click when clicking on buttons or individual crop cards
    if (e.target.closest("button") || e.target.closest("[data-crop-card]")) {
      return;
    }

    if (showAllCrops) {
      // If showing all crops, collapse to show only 2
      setShowAllCrops(false);
      setExpandedCrops({});
    } else {
      // If showing only 2, expand to show all
      setShowAllCrops(true);
    }
  };

  // ✅ Get crops to display (2 by default, all when toggled)
  const cropsToDisplay = showAllCrops
    ? crops
    : crops.slice(0, initialCropCount);

  return (
    <>
      <div className=" bg-[#E4F5D5]">
        {/* ✅ Sticky Navbar */}
        <div className="sticky top-0 s bg-[#E4F5D5]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 bg-green-200">
            <Navbar userId={userId} unreadCount={unreadCount} />
          </div>
        </div>

        <div className="sticky top-16 md:top-[96px] z-[900]  bg-[#E4F5D5]">
          <div className="max-w-6xl mx-auto px-6 py-4 bg-[#E9FEEF]">
            <SearchBar
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              handleSearch={handleSearch}
              handleVoiceSearch={handleVoiceSearch}
            />
            {didYouMeanText && didYouMeanText !== searchQuery && (
              <p
                className="mt-2 text-sm text-gray-600 cursor-pointer text-center"
                onClick={() => {
                  setSearchQuery(didYouMeanText);
                  setHasSuggested(false);
                }}
              >
                क्या आप यह कहना चाह रहे थे?{" "}
                <span className="text-green-700 font-semibold hover:underline">
                  {didYouMeanText}
                </span>
              </p>
            )}
          </div>
        </div>
        {/* ✅ Crops Card */}
        <div className="max-w-6xl mx-auto">
          {loadingCrops ? (
            <p className="text-center text-gray-500">Loading crops...</p>
          ) : crops.length === 0 ? (
            <p className="text-center text-red-500">No crops found.</p>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-green-200 shadow-xl rounded-2xl px-6 py-6 hover:shadow-2xl transition-all duration-500"
              onClick={handleCardClick}
            >
              {/* ✅ Header Section */}
              <div className="flex justify-between items-center">
                {/* Left Spacer (equal space like button width) */}
                <div className="w-10 md:w-12"></div>

                {/* Center content */}
                <div className="flex items-center gap-3 flex-1 justify-center">
                  <img
                    src={mahila}
                    alt="Crop Logo"
                    className="w-20 h-20 object-contain rounded-full mr-2"
                  />
                  <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-900">
                    फसल की सम्पूर्ण जानकारी
                  </h2>
                  <img
                    src={fasallogo}
                    alt="Crop Logo"
                    className="w-20 h-20 object-contain rounded-full"
                  />
                </div>
                <ScrollToggleButton />

                {/* Right button */}
                {crops.length > 2 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleShowAllCrops();
                    }}
                    className="p-2 rounded-full hover:bg-green-300 transition-colors duration-300"
                  >
                    <motion.svg
                      initial={false}
                      animate={{ rotate: showAllCrops ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      className="w-6 h-6 text-gray-700"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </motion.svg>
                  </button>
                )}
              </div>

              {/* ✅ Divider */}
              <hr className="border-t border-gray-400/50 my-4" />

              {/* ✅ Crops Grid */}
              <motion.div
                initial={false}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="grid grid-cols-2 md:grid-cols-3 gap-6"
              >
                {cropsToDisplay.map((crop) => (
                  <motion.div
                    key={crop.Crop_list_ID}
                    data-crop-card="true"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/crop/crop-category/${crop.Crop_list_ID}`, {
                        state: { crop },
                      });
                    }}
                    className="bg-[#E9FEEF] flex flex-col items-center p-4 rounded-2xl shadow-md hover:shadow-xl transition duration-300 cursor-pointer"
                  >
                    {/* ✅ Image */}
                    <div className="bg-gray-50 rounded-xl flex items-center justify-center overflow-hidden mb-3 w-28 h-28 shadow-sm">
                      {crop.Crop_Image ? (
                        <img
                          src={crop.Crop_Image}
                          alt={crop.Crop_Name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="text-5xl">🌱</span>
                      )}
                    </div>

                    {/* ✅ Name */}
                    <h3 className="text-[#0A361F] font-semibold text-center text-base md:text-lg">
                      {crop.Crop_Name}
                    </h3>
                  </motion.div>
                ))}
              </motion.div>

              {/* ✅ Show More/Less Button */}
              {crops.length > 2 && (
                <div className="md:text-end text-center mt-6">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleShowAllCrops();
                    }}
                    className="bg-[#0A361F] hover:bg-green-800 text-white px-8 py-3 rounded-full font-semibold text-lg shadow-lg transition-all duration-500 ease-in-out"
                  >
                    {showAllCrops ? "कम दिखाएं" : "और फसल देखें"}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </div>

        {/* ✅ New FAQ Card */}
        <div className="max-w-6xl mx-auto px-1 mt-3 mb-3">
          <div
            className="bg-gradient-to-br bg-[#F6FAFD] rounded-2xl shadow-lg p-4 sm:p-6 cursor-pointer hover:shadow-xl transition-all duration-300"
            onClick={() => navigate("/crop/new-question-answer-faq")}
          >
            <div className="flex items-center gap-3">
              {/* <span className="text-xl sm:text-2xl"> */}{" "}
              <img
                src={faq}
                alt="faq"
                className="w-17 h-17 object-contain rounded-full bg-white"
              />
              {/* </span> */}
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                  नए जोड़े गए प्रश्न एवं उनके उत्तर
                </h2>
                <p className="sm:text-lg font-semibold text-gray-900">
                  (Newly added questions and their answers)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ✅ फसल उत्पादन की जानकारी Card */}
        <div className="max-w-6xl mx-auto px-1 mt-3 md:mb-20 mb-5">
          <div className="bg-gradient-to-br bg-[#FDECD4] rounded-2xl shadow-lg p-4 sm:p-6">
            <div
              className="cursor-pointer"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-xl sm:text-2xl">
                  {" "}
                  <img
                    src={farmerdetailslogo}
                    alt="faq"
                    className="w-20 h-20 object-contain rounded-full"
                  />
                </span>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                    फसल उत्पादन की जानकारी
                  </h2>
                  <p className="sm:text-lg font-bold text-gray-900">
                    (Crop production information)
                  </p>
                </div>
                <div className="ml-auto">
                  <svg
                    className={`w-5 h-5 transition-transform duration-300 ${
                      showDropdown ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* ✅ Dropdown Items */}
            {showDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                {dataCollectionItems.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(item.path);
                    }}
                    className="bg-white rounded-xl p-3 sm:p-4 shadow-md border border-orange-200 
               hover:shadow-lg transition-all cursor-pointer hover:scale-[1.02] 
               flex items-center gap-3"
                  >
                    {" "}
                    {item.icon && (
                      <img
                        src={item.icon}
                        alt={`${item.title} icon`}
                        className="w-15 h-15 sm:w-15 sm:h-15 object-contain"
                      />
                    )}
                    <h4 className="font-semibold text-gray-900 text-sm sm:text-base">
                      {item.title}
                    </h4>
                    <h4 className="sm:text-base font-semibold text-gray-900 mt-1">
                      {item.subtitle}
                    </h4>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
        <hr className="border-t border-[#E4F5D5]" />
        <div>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 bg-[#E9FEEF]">
            <Footer />
          </div>
        </div>
      </div>
    </>
  );
};

export default HomePage;
