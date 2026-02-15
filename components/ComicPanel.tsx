import React, { useState } from 'react';
import { TranslatedPanel } from '../types';
import { DisplayMode } from '../App';
import Spinner from './Spinner';
import TranslationTable from './TranslationTable';
import FloatingPanelViewer from './FloatingPanelViewer';

interface ComicPanelProps {
  panel: TranslatedPanel;
  showTranslation: boolean;
  displayMode: DisplayMode;
  floatingFontSize: number;
  offset: { x: number, y: number };
}

const ComicPanel: React.FC<ComicPanelProps> = ({ panel, showTranslation, displayMode, floatingFontSize, offset }) => {
  const [highlightedEntry, setHighlightedEntry] = useState<number | null>(null);

  const { originalUrl, error, translationResult, base64Url, canonicalWidth, canonicalHeight, isTranslating } = panel;

  const imageUrl = base64Url || `https://corsproxy.io/?${encodeURIComponent(originalUrl)}`;
  
  const highlightedBox = translationResult?.translation_result.find(
    (entry) => entry.reading_order === highlightedEntry
  )?.bounding_box;

  // Use canonical dimensions if available, otherwise use a default for loading states.
  const containerWidth = canonicalWidth > 0 ? canonicalWidth : 896;
  const containerHeight = canonicalHeight > 0 ? canonicalHeight : 896 * 1.5;
  const aspectRatio = containerWidth / containerHeight;

  const imageWithOverlays = (
    <div 
      className="relative bg-gray-800" 
      style={{
        width: `${containerWidth}px`,
        // Use aspect-ratio for placeholders to prevent layout shifts before canonicalHeight is known
        aspectRatio: `${aspectRatio}`,
        height: canonicalHeight > 0 ? `${canonicalHeight}px` : 'auto',
      }}
    >
      <img
        src={imageUrl}
        alt={`원본 만화 패널 ${panel.id}`}
        className="block w-full h-full object-contain"
        loading="lazy"
        crossOrigin="anonymous"
      />
      
      {isTranslating && (
        <div className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4">
          <Spinner />
          <p className="mt-4 text-lg text-gray-300 font-semibold">번역 중...</p>
        </div>
      )}

      {showTranslation && displayMode === 'table' && highlightedBox && (
          <div
            className="absolute bg-cyan-400/20 border-[3px] border-cyan-300 rounded pointer-events-none transition-all duration-200 ease-in-out shadow-[0_0_12px_2px_rgba(103,232,249,0.7)]"
            style={{
              left: `${highlightedBox.x + offset.x}px`,
              top: `${highlightedBox.y + offset.y}px`,
              width: `${highlightedBox.width}px`,
              height: `${highlightedBox.height}px`,
            }}
          />
      )}
      
      {error && !isTranslating && (
        <div className="absolute inset-0 bg-red-800 bg-opacity-90 flex flex-col items-center justify-center p-4 text-center">
            <p className="text-white font-bold text-lg">⚠️</p>
            <p className="text-white font-semibold mt-2">{error}</p>
        </div>
      )}
    </div>
  );

  if (isTranslating) {
     return (
        <div className="bg-gray-800 rounded-lg shadow-md overflow-hidden flex flex-col items-center max-w-full">
            {imageWithOverlays}
        </div>
     );
  }

  if (!showTranslation) {
    return (
      <div className="bg-gray-800 rounded-lg shadow-md overflow-hidden inline-block">
        {imageWithOverlays}
      </div>
    );
  }

  if (displayMode === 'table') {
    return (
      <div className="bg-gray-800 rounded-lg shadow-md overflow-hidden flex flex-col lg:flex-row items-start max-w-full">
        <div className="flex-shrink-0 w-full lg:w-auto lg:flex-1 min-w-0 border-b lg:border-b-0 lg:border-r border-gray-700/50">
          {imageWithOverlays}
        </div>
        <div className="flex-shrink-0 w-full lg:w-[448px]">
          {translationResult ? (
            <TranslationTable 
              result={translationResult} 
              highlightedEntry={highlightedEntry}
              onRowHover={setHighlightedEntry}
            />
          ) : error ? null : (
             <div className="p-4 text-center text-gray-400 h-full flex items-center justify-center">
                번역 데이터가 없습니다.
            </div>
          )}
        </div>
      </div>
    );
  }

  if (displayMode === 'floating') {
    return <FloatingPanelViewer panel={panel} fontSize={floatingFontSize} offset={offset} />;
  }
  
  return null;
};

export default ComicPanel;
