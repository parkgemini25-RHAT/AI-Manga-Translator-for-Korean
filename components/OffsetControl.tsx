import React from 'react';
import { ChevronUpIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from './icons';

interface OffsetControlProps {
  offset: { x: number; y: number };
  setOffset: (value: (prev: { x: number; y: number }) => { x: number; y: number }) => void;
}

const OffsetControl: React.FC<OffsetControlProps> = ({ offset, setOffset }) => {
  const increaseY = () => setOffset(prev => ({ ...prev, y: prev.y + 10 })); // Move down
  const decreaseY = () => setOffset(prev => ({ ...prev, y: prev.y - 10 })); // Move up
  const increaseX = () => setOffset(prev => ({ ...prev, x: prev.x + 10 })); // Move right
  const decreaseX = () => setOffset(prev => ({ ...prev, x: prev.x - 10 })); // Move left

  const buttonClasses = "p-1 rounded-full text-gray-300 hover:bg-gray-700 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500";

  return (
    <div className="fixed top-1/2 -translate-y-1/2 right-4 z-50 flex flex-col items-center gap-3 bg-gray-800/80 backdrop-blur-sm p-3 rounded-lg shadow-lg ring-1 ring-gray-700">
      {/* Y Control */}
      <div className="flex flex-col items-center">
        <span className="text-xs font-medium text-gray-300 select-none">Y 오프셋</span>
        <div className="flex items-center gap-2 mt-1">
          <button onClick={decreaseY} className={buttonClasses} aria-label="Y 오프셋 감소 (위로)">
            <ChevronUpIcon className="w-5 h-5" />
          </button>
          <span className="font-mono font-bold text-cyan-400 text-base w-12 text-center select-none">{offset.y}</span>
          <button onClick={increaseY} className={buttonClasses} aria-label="Y 오프셋 증가 (아래로)">
            <ChevronDownIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      {/* X Control */}
      <div className="flex flex-col items-center">
        <span className="text-xs font-medium text-gray-300 select-none">X 오프셋</span>
        <div className="flex items-center gap-2 mt-1">
          <button onClick={decreaseX} className={buttonClasses} aria-label="X 오프셋 감소 (왼쪽으로)">
            <ChevronLeftIcon className="w-5 h-5" />
          </button>
          <span className="font-mono font-bold text-cyan-400 text-base w-12 text-center select-none">{offset.x}</span>
          <button onClick={increaseX} className={buttonClasses} aria-label="X 오프셋 증가 (오른쪽으로)">
            <ChevronRightIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OffsetControl;