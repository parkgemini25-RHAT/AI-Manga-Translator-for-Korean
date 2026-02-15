import React, { useState, useRef } from 'react';
import { TranslatedPanel } from '../types';
import Spinner from './Spinner';

interface FloatingPanelViewerProps {
  panel: TranslatedPanel;
  fontSize: number;
  offset: { x: number, y: number };
}

const FloatingPanelViewer: React.FC<FloatingPanelViewerProps> = ({ panel, fontSize, offset }) => {
  const [activeHotspotId, setActiveHotspotId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { originalUrl, error, translationResult, base64Url, canonicalWidth, canonicalHeight } = panel;
  const imageUrl = base64Url || `https://corsproxy.io/?${encodeURIComponent(originalUrl)}`;

  const handleHotspotClick = (readingOrder: number) => {
    setActiveHotspotId(prevId => prevId === readingOrder ? null : readingOrder);
  };
  
  return (
    <div className="bg-gray-800 rounded-lg shadow-md inline-block">
      <div 
        className="relative" 
        ref={containerRef}
        // The container is sized to the canonical dimensions from the translation job.
        style={{
          width: `${canonicalWidth}px`,
          height: `${canonicalHeight}px`,
        }}
      >
        <img
          src={imageUrl}
          alt={`원본 만화 패널 ${panel.id}`}
          className="block w-full h-full"
          loading="lazy"
          crossOrigin="anonymous"
        />
        
        {error && (
          <div className="absolute inset-0 bg-red-800 bg-opacity-90 flex flex-col items-center justify-center p-4 text-center">
              <p className="text-white font-bold text-lg">⚠️</p>
              <p className="text-white font-semibold mt-2">{error}</p>
          </div>
        )}

        {!error && translationResult && (
          <div className="absolute inset-0">
            {translationResult.translation_result.map((entry) => {
              const { bounding_box: box, reading_order, korean_translation } = entry;
              const isActive = activeHotspotId === reading_order;
              
              const tooltipStyle: React.CSSProperties = {};
              
              if (isActive) {
                // Calculate position based on shifted coordinates (box + offset)
                const currentY = box.y + offset.y;
                const currentX = box.x + offset.x;
                
                const isTopHalf = currentY + box.height / 2 < canonicalHeight / 2;
                const horizontalCenterPercent = (currentX + box.width / 2) / canonicalWidth;
                
                const hotspotTop = currentY;
                const hotspotBottom = currentY + box.height;

                if (isTopHalf) {
                    tooltipStyle.top = `${hotspotBottom + 12}px`;
                } else {
                    // Position from bottom edge of the container
                    tooltipStyle.bottom = `${canonicalHeight - hotspotTop + 12}px`;
                }

                if (horizontalCenterPercent < 0.3) {
                    tooltipStyle.left = `${currentX}px`;
                    tooltipStyle.transform = 'translateX(0)';
                } else if (horizontalCenterPercent > 0.7) {
                    // Distance from right edge = Total Width - (Box Right Edge)
                    tooltipStyle.right = `${canonicalWidth - (currentX + box.width)}px`;
                    tooltipStyle.transform = 'translateX(0)';
                } else {
                    tooltipStyle.left = `${currentX + box.width / 2}px`;
                    tooltipStyle.transform = 'translateX(-50%)';
                }
              }

              return (
                <React.Fragment key={reading_order}>
                  <button
                    onClick={() => handleHotspotClick(reading_order)}
                    className={`absolute rounded transition-all duration-200 ease-in-out cursor-pointer ${
                      isActive
                        ? 'border-solid border-[3px] border-cyan-300 bg-cyan-400/30 shadow-[0_0_12px_2px_rgba(103,232,249,0.7)]'
                        : 'border-dashed border-2 border-cyan-500/60 hover:bg-cyan-500/20 hover:border-solid hover:border-cyan-400'
                    }`}
                    style={{
                      left: `${box.x + offset.x}px`,
                      top: `${box.y + offset.y}px`,
                      width: `${box.width}px`,
                      height: `${box.height}px`,
                    }}
                    aria-label={`번역 ${reading_order} 보기`}
                  />
                  {isActive && (
                    <div 
                      className="absolute p-2 bg-gray-900 text-white rounded-md shadow-lg z-10 max-w-lg transition-opacity duration-200 animate-fade-in pointer-events-none"
                      style={{
                        ...tooltipStyle,
                        fontSize: `${fontSize}px`,
                        lineHeight: 1.4,
                      }}
                    >
                      {korean_translation}
                      <div 
                        className="absolute w-3 h-3 bg-gray-900"
                        style={{
                           left: tooltipStyle.transform === 'translateX(-50%)' ? '50%' : '1.5rem',
                           right: tooltipStyle.right !== undefined ? '1.5rem' : 'auto',
                           marginLeft: tooltipStyle.transform === 'translateX(-50%)' ? '-6px' : '0',
                           transform: 'rotate(45deg)',
                           top: tooltipStyle.top !== undefined ? '-6px' : 'auto',
                           bottom: tooltipStyle.bottom !== undefined ? '-6px' : 'auto',
                        }}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
             <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: var(--tw-translate-x, 0) translateY(5px); }
                    to { opacity: 1; transform: var(--tw-translate-x, 0) translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.2s ease-out forwards;
                }
             `}</style>
          </div>
        )}
      </div>
    </div>
  );
};

export default FloatingPanelViewer;