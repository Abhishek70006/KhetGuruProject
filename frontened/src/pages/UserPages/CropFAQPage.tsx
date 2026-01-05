import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  GetQuestionAnswersMaster,
  fetchCropQuestionCategories,
} from "../../services/Common";
import ScrollToggleButton from "../../components/common/ScrollToggleButton";
import {
  Image as ImageIcon,
  PlayCircle,
  ChevronDown,
  ChevronUp,
  Volume2,
  VolumeX,
  ArrowLeft,
  Loader2,
  MessageCircle,
  LogOut,
} from "lucide-react";
import SearchBar from "../../components/common/SeachBar";
import logo from "../../assests/images/khetgurunew.png";
import Footer from "../../components/common/Footer";
import Swal from "sweetalert2";

const CropFAQPage = () => {
  const { cropId, categoryId } = useParams();
  const navigate = useNavigate();

  const [faqs, setFaqs] = useState<any[]>([]);
  const [originalFaqs, setOriginalFaqs] = useState<any[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cropName, setCropName] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState(""); // new state
  const [recordsPerPage] = useState(100);
  const [visibleCount, setVisibleCount] = useState(100);

  // ✅ Speech synthesis state
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);

  // ✅ Remove HTML tags
  const stripHTML = (str: string) => {
    if (!str) return "";

    // Remove HTML tags
    let cleaned = str.replace(/<[^>]*>/g, "").trim();

    // Browser ka DOMParser use karke HTML entities decode
    const txt = document.createElement("textarea");
    txt.innerHTML = cleaned;
    return txt.value;
  };
  // ✅ Fetch FAQs
  const fetchFAQs = async () => {
    try {
      setLoading(true);
      const res = await GetQuestionAnswersMaster({
        page: 1,
        limit: 20,
        search: "",
        Crop_list_ID: cropId,
        Crop_QuestionCategory_ID: categoryId,
      });

      if (res.data?.status === 200 && Array.isArray(res.data.data)) {
        const activeFaqs = res.data.data.filter(
          (faq: any) => faq.Is_Active === 1 && faq.Is_Addop === 0
        );

        setFaqs(activeFaqs);
        setOriginalFaqs(activeFaqs);

        // if (activeFaqs.length > 0) {
        //   setCropName(activeFaqs[0]?.CropMaster?.Crop_Name || "");
        //   setCategoryName(
        //     activeFaqs[0]?.CropQuestionCategory?.CropCategory
        //       ?.Crop_Category_Name || ""
        //   );
        // } else {
        //   setCropName("");
        //   setCategoryName("");
        // }
      } else {
        setFaqs([]);
        setOriginalFaqs([]);
      }
    } catch (error) {
      console.error("❌ Error fetching FAQs:", error);
      setFaqs([]);
      setOriginalFaqs([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch Category Description
  // Fetch Category Description
  const fetchCategoryDescription = async () => {
    try {
      const res = await fetchCropQuestionCategories(1, 10, "", {
        Crop_list_ID: cropId,
      });

      if (res.data?.success && Array.isArray(res.data.data)) {
        const category = res.data.data.find(
          (c: any) => c.Crop_QuestionCategory_ID.toString() === categoryId
        );
        setCategoryDescription(
          category?.CropCategory?.Crop_Category_Description || ""
        );
        setCategoryName(category?.CropCategory?.Crop_Category_Name || "");
      }
    } catch (error) {
      console.error("❌ Error fetching category description:", error);
      setCategoryDescription("");
      setCategoryName("");
    }
  };

  useEffect(() => {
    fetchCategoryDescription();
  }, [cropId, categoryId]);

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
        navigate("/");
      }
    });
  };

  // ✅ Load voices once
  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      setVoices(v);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  useEffect(() => {
    fetchCategoryDescription();
    fetchFAQs();
  }, [cropId, categoryId]);

  // ✅ Restore original FAQs on clear
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFaqs(originalFaqs);
    }
  }, [searchQuery, originalFaqs]);

  // ✅ Search
  const handleSearch = () => {
    if (searchQuery.trim() === "") {
      setFaqs(originalFaqs);
    } else {
      const q = searchQuery.trim().toLowerCase();
      const filtered = originalFaqs.filter((faq) => {
        const questionText = stripHTML(faq?.Question_Text || "").toLowerCase();
        const answerText = stripHTML(faq?.Answer_Text || "").toLowerCase();
        return questionText.includes(q) || answerText.includes(q);
      });
      setFaqs(filtered);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSearch();
  };

  // ✅ Toggle Speech
  // const handleToggleSpeech = (
  //   questionText: string,
  //   answerText: string,
  //   index: number
  // ) => {
  //   const isCurrentlyPlayingThis = isPlaying && playingIndex === index;

  //   if (isCurrentlyPlayingThis) {
  //     window.speechSynthesis.cancel();
  //     setIsPlaying(false);
  //     setPlayingIndex(null);
  //   } else {
  //     window.speechSynthesis.cancel();

  //     const textToSpeak = `${stripHTML(questionText)}. ${stripHTML(
  //       answerText
  //     )}`;
  //     const utterance = new SpeechSynthesisUtterance(textToSpeak);

  //     let selectedVoice =
  //       voices.find((v) => v.lang === "hi-IN") ||
  //       voices.find((v) => v.lang === "en-IN") ||
  //       voices.find((v) => v.name.toLowerCase().includes("hindi"));

  //     if (selectedVoice) utterance.voice = selectedVoice;
  //     else utterance.lang = "hi-IN";

  //     utterance.onstart = () => {
  //       setIsPlaying(true);
  //       setPlayingIndex(index);
  //     };
  //     utterance.onend = () => {
  //       setIsPlaying(false);
  //       setPlayingIndex(null);
  //     };
  //     utterance.onerror = () => {
  //       setIsPlaying(false);
  //       setPlayingIndex(null);
  //     };

  //     window.speechSynthesis.speak(utterance);
  //   }
  // };

  const handleToggleSpeech = (
    questionText: string,
    answerText: string,
    index: number
  ) => {
    const isCurrentlyPlaying = isPlaying && playingIndex === index;

    if (isCurrentlyPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setPlayingIndex(null);
    } else {
      window.speechSynthesis.cancel();

      const fullText = `${stripHTML(questionText)}. ${stripHTML(answerText)}`;

      // 🔹 Split text into smaller chunks (~200 chars each)
      const chunkSize = 200;
      const chunks: string[] = [];
      for (let i = 0; i < fullText.length; i += chunkSize) {
        chunks.push(fullText.slice(i, i + chunkSize));
      }

      let currentChunk = 0;

      const speakChunk = () => {
        if (currentChunk >= chunks.length) {
          setIsPlaying(false);
          setPlayingIndex(null);
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunks[currentChunk]);

        // Select Hindi voice if available
        let selectedVoice =
          voices.find((v) => v.lang === "hi-IN") ||
          voices.find((v) => v.lang === "en-IN") ||
          voices.find((v) => v.name.toLowerCase().includes("hindi"));

        if (selectedVoice) utterance.voice = selectedVoice;
        else utterance.lang = "hi-IN";

        utterance.onstart = () => {
          setIsPlaying(true);
          setPlayingIndex(index);
        };

        utterance.onend = () => {
          currentChunk++;
          speakChunk(); // recursive call for next chunk
        };

        utterance.onerror = () => {
          setIsPlaying(false);
          setPlayingIndex(null);
        };

        window.speechSynthesis.speak(utterance);
      };

      speakChunk();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      {/* ✅ Navbar */}
      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 bg-green-200">
          <div className="bg-green-200 backdrop-blur-sm border-b border-green-100 sticky top-0 z-20">
            <div className="max-w-7xl mx-auto px-6 py-4">
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={logo}
                    alt="Logo"
                    className="h-16 sm:h-22 xs:h-16 object-contain cursor-pointer"
                    onClick={() => navigate(-1)}
                  />
                </div>

                <div className="absolute left-1/2 transform -translate-x-1/2 text-center">
                  <h1 className="text-2xl font-bold text-gray-800">
                    प्रश्न एवं उत्तर
                  </h1>
                  <p className="text-gray-600">(Question And Answer)</p>
                </div>

                <div className="flex items-center gap-4">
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
      </div>

      {/* ✅ Page Content */}
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="mb-8 max-w-2xl mx-auto mt-[.5cm]">
            <SearchBar
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              handleSearch={handleSearch}
              handleKeyDown={handleKeyDown}
            />
          </div>
          <div className="flex justify-between items-center mb-6">
            {/* 🔙 Back Button - Left Side */}
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 bg-red-100 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>

            {/* 🔽 Scroll Button - Right Side */}
            <ScrollToggleButton />
          </div>
          {/* Category Description */}
          <div className="flex-grow flex flex-col items-center px-6 py-4">
            {categoryDescription ? (
              <>
                <p className="text-gray-800 text-2xl font-semibold text-center">
                  {categoryName ? `${categoryName} - ` : ""}विवरण
                </p>

                <div className="mt-2 text-gray-700 text-lg text-center">
                  {/* Truncated text */}
                  {categoryDescription.split(" ").length > 4
                    ? `${categoryDescription
                        .split(" ")
                        .slice(0, 4)
                        .join(" ")}...`
                    : categoryDescription}
                </div>

                {/* Buttons in a separate flex container */}
                <div className="mt-2 flex flex-col-3 sm:flex-row sm:items-center sm:justify-center gap-2">
                  {categoryDescription.split(" ").length > 4 && (
                    <button
                      onClick={() =>
                        Swal.fire({
                          title: "पूर्ण विवरण",
                          html: `<div style="text-align:justify; font-size:16px; line-height:1.5; color:#333;">${categoryDescription}</div>`,
                          confirmButtonText: "बंद करें",
                        })
                      }
                      className="text-green-600 font-semibold hover:underline"
                    >
                      और पढ़ें
                    </button>
                  )}

                  {/* 🔊 सुनो button */}
                  <button
                    onClick={() =>
                      handleToggleSpeech(categoryDescription, "", -1)
                    }
                    className={`inline-flex items-center gap-1 px-3 py-1 text-white text-sm font-bold rounded-xl transition-colors ${
                      isPlaying && playingIndex === -1
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-green-600 hover:bg-green-700"
                    }`}
                  >
                    {isPlaying && playingIndex === -1 ? (
                      <>
                        <VolumeX className="w-4 h-4" />
                        रोकें
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" />
                        सुनें
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <p className="text-gray-500 text-lg">कोई विवरण उपलब्ध नहीं है।</p>
            )}
          </div>

          {!loading && faqs.length > 0 && (
            <div className="mb-6 text-center">
              <div className="inline-flex items-center gap-2 bg-green-50 px-4 py-2 rounded-xl">
                <MessageCircle className="w-5 h-5 text-green-600" />
                <span className="text-xl font-medium text-green-800">
                  कुल {faqs.length} प्रश्न उपलब्ध हैं
                </span>
              </div>
            </div>
          )}
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-green-600" />
              <span className="ml-2 text-gray-600">लोड हो रहा है...</span>
            </div>
          ) : faqs.length === 0 ? (
            <div className="text-center py-16">
              <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                कोई सक्रिय प्रश्न नहीं मिला
              </h3>
            </div>
          ) : (
            <div className="space-y-4">
              {faqs.map((faq, idx) => {
                const questionText = faq?.Question_Text || "";
                const answerText = faq?.Answer_Text || "";
                const isOpen = openIndex === idx;
                const isCurrentlyPlaying = playingIndex === idx;

                return (
                  <div
                    key={faq?.Crop_QuestionAnswer_ID ?? idx}
                    className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200"
                  >
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="w-full flex justify-between items-start p-6 text-left hover:bg-gray-50 rounded-t-2xl transition-colors"
                    >
                      <div className="flex-1 pr-4">
                        <h3 className="font-semibold text-gray-800 text-xl leading-relaxed">
                          <span className="text-green-700 font-medium">
                            प्रश्न(Question):{" "}
                          </span>
                          <span
                            dangerouslySetInnerHTML={{
                              __html: faq?.Question_Text || "",
                            }}
                          />
                        </h3>
                      </div>
                      <div className="flex-shrink-0 ml-2">
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-gray-500" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-gray-500" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-6 pb-6 border-t border-gray-100">
                        <div className="pt-1">
                          {/* ✅ Listen/Stop button */}

                          {/* ✅ Answer */}
                          <p className="text-gray-700 mt-1 text-xl leading-relaxed">
                            <span className="text-green-700 font-semibold">
                              उत्तर(Answer):{" "}
                            </span>
                            <span
                              dangerouslySetInnerHTML={{
                                __html: faq?.Answer_Text || "",
                              }}
                            />
                          </p>
                          <div className="mt-4">
                            {/* सुनो button अब left side */}
                            <div className="flex flex-col md:flex-row md:items-center gap-2 mt-4">
                              {/* 🎵 सुनो / रोकें button */}
                              <button
                                onClick={() =>
                                  handleToggleSpeech(
                                    questionText,
                                    answerText,
                                    idx
                                  )
                                }
                                className={`self-start inline-flex items-center gap-2 px-4 py-3 text-white text-base md:text-lg font-bold rounded-xl transition-colors ${
                                  isCurrentlyPlaying
                                    ? "bg-red-600 hover:bg-red-700"
                                    : "bg-green-600 hover:bg-green-700"
                                }`}
                              >
                                {isCurrentlyPlaying ? (
                                  <>
                                    <VolumeX className="w-6 h-6 md:w-7 md:h-7" />
                                    रोकें
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-6 h-6 md:w-7 md:h-7" />
                                    सुनें
                                  </>
                                )}
                              </button>

                              {/* 📷 + 🎥 Group */}
                              <div className="flex flex-wrap items-center gap-2">
                                {faq?.ImageUrl && (
                                  <a
                                    href={faq.ImageUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 px-3 py-3 bg-blue-100 text-blue-700 text-base md:text-lg font-bold rounded-lg hover:bg-blue-200 transition-colors"
                                  >
                                    <ImageIcon className="w-6 h-6 md:w-7 md:h-7" />
                                    <span>फोटोग्राफ</span>
                                  </a>
                                )}

                                {faq?.VideoUrl && (
                                  <a
                                    href={faq.VideoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 px-3 py-3 bg-red-100 text-red-700 text-base md:text-lg font-bold rounded-lg hover:bg-red-200 transition-colors"
                                  >
                                    <PlayCircle className="w-6 h-6 md:w-7 md:h-7" />
                                    <span>वीडियो</span>
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              {faqs.length > recordsPerPage && (
                <div className="flex justify-center mt-6 pb-8">
                  <button
                    onClick={() =>
                      setVisibleCount((prev) =>
                        prev === faqs.length
                          ? recordsPerPage
                          : Math.min(prev + recordsPerPage, faqs.length)
                      )
                    }
                    className="bg-[#0A361F] hover:bg-green-800 text-white px-8 py-3 rounded-full font-semibold text-lg shadow-lg"
                  >
                    {visibleCount === faqs.length
                      ? "कम करें"
                      : "और प्रश्न एवं उत्तर दिखाएं"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 bg-[#E9FEEF]">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default CropFAQPage;
