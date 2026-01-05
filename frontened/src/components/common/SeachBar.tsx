import React, { useState, useRef } from "react";
import { FaMicrophone } from "react-icons/fa";
import { BiSearch } from "react-icons/bi";
import geecomLogo from "../../assests/images/KhetGurenew.png";

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onend: () => void;
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  readonly length: number;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SearchBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleSearch: () => void;
}

const SearchBar = ({ searchQuery, setSearchQuery, handleSearch }: SearchBarProps) => {
  const [isListening, setIsListening] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const handleVoiceSearch = () => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Speech Recognition आपके ब्राउज़र में उपलब्ध नहीं है।");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      setShowPopup(false);
      return;
    }

    const SpeechRecognition = window.webkitSpeechRecognition as unknown as {
      new (): SpeechRecognition;
    };
    const recognition = new SpeechRecognition();
    recognition.lang = "hi-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognitionRef.current = recognition;

    recognition.start();
    setIsListening(true);
    setShowPopup(true);

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);
    };

    recognition.onend = () => {
      setIsListening(false);
      setShowPopup(false);
    };
  };

  return (
    <div className="relative flex items-center w-full max-w-2xl mx-auto">
      {/* Search Bar Container */}
      <div className="flex items-center w-full rounded-full shadow-md border-2 border-gray-700 px-2 sm:px-4 h-14 sm:h-16">
        {/* Logo */}
        <div className="w-8 h-8 sm:w-12 sm:h-12 flex items-center justify-center rounded-full mr-2 sm:mr-3">
          <img
            src={geecomLogo}
            alt="GeeCom Logo"
            className="w-8 h-8 sm:w-12 sm:h-12 object-contain"
          />
        </div>

        {/* Input */}
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="अपने प्रश्नों का उत्तर यहाँ से खोजें....."
          className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-600 text-sm sm:text-base"
        />

        {/* Search Button */}
        <button
          onClick={handleSearch}
          className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center ml-1 sm:ml-2 bg-transparent"
        >
          <BiSearch className="text-xl sm:text-3xl text-black" />
        </button>

        {/* Mic Button */}
        <button
          onClick={handleVoiceSearch}
          className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center ml-1 sm:ml-2 bg-transparent"
        >
          <FaMicrophone
            className={`text-lg sm:text-2xl ${
              isListening ? "text-green-500" : "text-black"
            }`}
          />
        </button>
      </div>

      {/* बोलो Popup - Positioned to the right of search bar */}
      {showPopup && (
        <div className="absolute left-full ml-4 top-1/2 transform -translate-y-1/2 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg whitespace-nowrap">
          बोलो...
        </div>
      )}
    </div>
  );
};

export default SearchBar;