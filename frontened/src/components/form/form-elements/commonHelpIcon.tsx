import { useState } from "react";
import { Info, X } from "lucide-react";

interface HelpPopoverProps {
  text: string;
}

export default function HelpPopover({ text }: HelpPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        className="ml-1 text-red-500 hover:text-red-700 focus:outline-none"
      >
        <Info className="w-4 h-4" />
      </button>

      {isOpen && (
        <div className="absolute z-50 top-[-10px] left-6 w-64 bg-white text-sm text-gray-800 border border-gray-300 rounded shadow-lg p-3 transition-all duration-150">
          <div className="flex justify-between items-start gap-2">
            <p className="leading-snug">{text}</p>
            <button
              type="button"
              className="text-gray-500 hover:text-red-500"
              onClick={() => setIsOpen(false)}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
