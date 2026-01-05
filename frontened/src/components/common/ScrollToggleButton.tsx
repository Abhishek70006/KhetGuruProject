import React, { useState, useEffect } from "react";
import { IoChevronDownCircle, IoChevronUpCircle } from "react-icons/io5";

interface ScrollToggleButtonProps {
  size?: number; // button size (px)
  color?: string; // bg color
}

const ScrollToggleButton: React.FC<ScrollToggleButtonProps> = ({
  size = 50,
  color = "bg-blue-600",
}) => {
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollTop = window.scrollY;
          const nearTop = scrollTop <= 50;

          setAtTop(nearTop);

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // run once on mount

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleClick = () => {
    if (atTop) {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "smooth",
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <button
      onClick={handleClick}
      aria-label={atTop ? "Scroll to bottom" : "Scroll to top"}
      className={`
        fixed flex items-center justify-center rounded-full shadow-lg text-white 
        hover:opacity-90 transition z-50 ${color}
        bottom-20 right-2     // 📱 mobile
        sm:bottom-5 sm:right-2 // 💻 tablet/desktop
      `}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        fontSize: `${size * 0.5}px`,
      }}
      title={atTop ? "Scroll to Bottom" : "Scroll to Top"}
    >
      {atTop ? (
        <IoChevronDownCircle size={size * 0.6} />
      ) : (
        <IoChevronUpCircle size={size * 0.6} />
      )}
    </button>
  );
};

export default ScrollToggleButton;
