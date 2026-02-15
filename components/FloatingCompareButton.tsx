import React, { useState, useRef, useEffect } from 'react';
import { DisplayMode } from '../App';
import { TextIcon, PointerIcon, TextOffIcon } from './icons';

interface FloatingViewToggleProps {
  showTranslation: boolean;
  setShowTranslation: (show: boolean) => void;
  displayMode: DisplayMode;
  setDisplayMode: (mode: DisplayMode) => void;
  floatingFontSize: number;
  setFloatingFontSize: (size: number) => void;
}

const FloatingCompareButton: React.FC<FloatingViewToggleProps> = ({ 
  showTranslation, 
  setShowTranslation, 
  displayMode, 
  setDisplayMode,
  floatingFontSize,
  setFloatingFontSize
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

  const handleSetMode = (mode: 'off' | 'table' | 'floating') => {
    if (mode === 'off') {
      setShowTranslation(false);
    } else if (mode === 'table') {
      setShowTranslation(true);
      setDisplayMode('table');
    } else { // floating
      setShowTranslation(true);
      setDisplayMode('floating');
    }
    setIsOpen(false);
  };
  
  const options = [
    { mode: 'off' as const, text: '원본 이미지 보기', icon: <TextOffIcon className="w-5 h-5 mr-3 flex-shrink-0" /> },
    { mode: 'table' as const, text: '텍스트 번역 켜기', icon: <TextIcon className="w-5 h-5 mr-3 flex-shrink-0" /> },
    { mode: 'floating' as const, text: '플로팅 번역 켜기', icon: <PointerIcon className="w-5 h-5 mr-3 flex-shrink-0" /> },
  ];
  
  const getCurrentMode = () => {
    if (!showTranslation) return options[0];
    if (displayMode === 'table') return options[1];
    return options[2];
  };

  const currentMode = getCurrentMode();

  return (
    <div className="fixed top-20 left-4 z-50 flex flex-col items-start gap-2">
      <div className="relative w-52" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-between w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg shadow-lg transition-all duration-200 ring-2 ring-gray-600 focus:outline-none focus:ring-cyan-500"
          aria-haspopup="true"
          aria-expanded={isOpen}
        >
          <span className="flex items-center truncate">
            {currentMode.icon}
            <span className="truncate">{currentMode.text}</span>
          </span>
          <svg className={`w-4 h-4 ml-2 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
        </button>

        {isOpen && (
          <div className="absolute top-full mt-2 w-52 bg-gray-800 rounded-md shadow-xl border border-gray-700 animate-fade-in-up z-10" role="menu">
            {options.map((option) => (
              <button
                key={option.mode}
                onClick={() => handleSetMode(option.mode)}
                className="w-full text-left flex items-center px-3 py-2 text-sm text-gray-200 hover:bg-cyan-600 hover:text-white rounded-md transition-colors"
                role="menuitem"
              >
                {option.icon}
                {option.text}
              </button>
            ))}
          </div>
        )}
      </div>

      {showTranslation && displayMode === 'floating' && (
        <div className="w-52 bg-gray-700 p-3 rounded-lg shadow-lg ring-2 ring-gray-600 animate-fade-in-up">
          <label htmlFor="font-size-slider" className="block text-sm font-medium text-gray-300 mb-2">
            폰트 크기: <span className="font-bold text-cyan-400">{floatingFontSize}px</span>
          </label>
          <input
            id="font-size-slider"
            type="range"
            min="10"
            max="100"
            value={floatingFontSize}
            onChange={(e) => setFloatingFontSize(Number(e.target.value))}
            className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer slider-thumb"
          />
        </div>
      )}

      <style>{`
        @keyframes fade-in-up {
            from {
                opacity: 0;
                transform: translateY(-10px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        .animate-fade-in-up {
            animation: fade-in-up 0.15s ease-out forwards;
        }
        .slider-thumb::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 16px;
            height: 16px;
            background: #22d3ee; /* cyan-400 */
            cursor: pointer;
            border-radius: 50%;
            margin-top: -7px; /* Adjust to center */
        }
        .slider-thumb::-moz-range-thumb {
            width: 16px;
            height: 16px;
            background: #22d3ee;
            cursor: pointer;
            border-radius: 50%;
            border: none;
        }
      `}</style>
    </div>
  );
};

export default FloatingCompareButton;