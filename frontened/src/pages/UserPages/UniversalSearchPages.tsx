import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Image as ImageIcon } from "lucide-react";
import { PlayCircle } from "lucide-react";
import {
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
import logo from "../../assests/images/KhetGurenew.png";
import Swal from "sweetalert2";
import Footer from "../../components/common/Footer";
import ScrollToggleButton from "../../components/common/ScrollToggleButton";

const UniversalSearchPages = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { searchQuery: initialQuery = "", data: initialData = [] } =
    location.state || {};

  const [faqs, setFaqs] = useState<any[]>(initialData);
  const [allFaqs, setAllFaqs] = useState<any[]>(initialData);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  const [recordsPerPage] = useState(10);
  const [visibleCount, setVisibleCount] = useState(10);

  // ✅ Speech state
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Helper: remove HTML tags
  const stripHTML = (str: string) => {
    if (!str) return "";
    let cleaned = str.replace(/<[^>]*>/g, "").trim();
    cleaned = cleaned.replace(/&nbsp;/g, " ");
    return cleaned;
  };

  // Load available voices
  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      setVoices(v);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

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
        navigate("/"); // redirect to login/home
      }
    });
  };

  // Redirect to Home if query empty
  useEffect(() => {
    if (!searchQuery.trim()) navigate("/Home");
  }, [searchQuery, navigate]);

  // Search FAQs
  const handleSearch = () => {
    setVisibleCount(10);
    if (!searchQuery.trim()) {
      navigate("/Home");
      return;
    }
    const query = searchQuery.trim().toLowerCase();
    const filtered = allFaqs.filter((faq) => {
      const questionText = stripHTML(faq?.Question_Text || "").toLowerCase();
      const answerText = stripHTML(faq?.Answer_Text || "").toLowerCase();
      const cropName = faq?.CropMaster?.Crop_Name?.toLowerCase() || "";
      return (
        questionText.includes(query) ||
        answerText.includes(query) ||
        cropName.includes(query)
      );
    });
    setFaqs(filtered);
  };

  // Toggle speech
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
      {/* ✅ Navbar (consistent with other file) */}
      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 bg-green-200">
          <div className="bg-green-200 backdrop-blur-sm border-b border-green-100 sticky top-0 z-20">
            <div className="max-w-7xl mx-auto px-6 py-4">
              <div className="relative flex items-center justify-between">
                {/* Left: Logo */}
                <div className="flex items-center">
                  <img
                    src={logo}
                    alt="Logo"
                    className="h-16 sm:h-22 xs:h-16 object-contain cursor-pointer"
                    onClick={() => navigate("/Home")}
                  />
                </div>

                {/* Center: Title */}
                <div className="absolute left-1/2 transform -translate-x-1/2 text-center">
                  <h1 className="text-2xl font-bold text-gray-800">
                    सभी फसलों के प्रश्न एवं उत्तर
                  </h1>
                  <p className="text-gray-600">
                    All Crops Questions and Answers
                  </p>
                </div>

                {/* Right: Logout */}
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
      </div>

      {/* ✅ Page Content */}
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Search */}
          <div className="mb-8 max-w-2xl mx-auto mt-[.5cm]">
            <SearchBar
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              handleSearch={handleSearch}
              hideButtons={true}
            />
          </div>

          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 bg-red-100 rounded-xl transition-colors mb-5"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <ScrollToggleButton />

          {/* Loader / Empty / List */}
          {loading ? (
            <div className="flex justify-center items-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-green-600" />
              <span className="ml-2 text-gray-600">लोड हो रहा है...</span>
            </div>
          ) : faqs.length === 0 ? (
            <div className="text-center py-16">
              <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                कोई परिणाम नहीं मिला
              </h3>
            </div>
          ) : (
            <>
              <div className="space-y-4 pb-8">
                {faqs.slice(0, visibleCount).map((faq, idx) => {
                  const questionText = stripHTML(faq?.Question_Text || "");
                  const answerText = stripHTML(faq?.Answer_Text || "");
                  const cropName = faq?.CropMaster?.Crop_Name || "Unknown Crop";
                  const isOpen = openIndex === idx;
                  const isCurrentlyPlaying = playingIndex === idx;

                  return (
                    <div
                      key={faq?.Crop_QuestionAnswer_ID ?? idx}
                      className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200"
                    >
                      <button
                        onClick={() => setOpenIndex(isOpen ? null : idx)}
                        className="w-full flex justify-between items-start p-6 text-left hover:bg-gray-50 rounded-t-2xl"
                      >
                        <div>
                          <h3 className="font-semibold text-gray-800 text-xl">
                            <span className="text-green-700">
                              प्रश्न(Question):{" "}
                            </span>
                            <span
                              dangerouslySetInnerHTML={{ __html: questionText }}
                            />
                          </h3>
                          <p className="text-m text-black-500 mt-1">
                            {cropName}
                          </p>
                        </div>
                        {isOpen ? <ChevronUp /> : <ChevronDown />}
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
                                dangerouslySetInnerHTML={{ __html: answerText }}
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
              </div>

              {/* Show More / Show Less */}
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
            </>
          )}
        </div>
      </div>

      {/* ✅ Footer (consistent with other file) */}
      <div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 bg-[#E9FEEF]">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default UniversalSearchPages;
