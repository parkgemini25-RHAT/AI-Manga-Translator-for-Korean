import React, { useState, useEffect, useRef } from 'react';
import { TranslatedPanel, Language, TranslationStyle } from '../types';
import { fetchImageAsDataUrl, translateRenderedImage } from '../services/geminiService';

interface TranslationJobProps {
  imageUrls: string[];
  settings: {
    sourceLang: Language;
    targetLang: Language;
    style: TranslationStyle;
  };
  onPanelComplete: (result: TranslatedPanel) => void;
  onJobFinished: (finalResults: TranslatedPanel[]) => void;
  onError: (error: string) => void;
}

const CANONICAL_WIDTH = 896;
const API_CALL_DELAY_MS = 2000; // 2 second delay between API calls to respect rate limits

const TranslationJob: React.FC<TranslationJobProps> = ({ imageUrls, settings, onPanelComplete, onJobFinished, onError }) => {
  const [progress, setProgress] = useState(0);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let isCancelled = false;
    const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

    const runTranslationProcess = async () => {
      const results: TranslatedPanel[] = [];

      for (let i = 0; i < imageUrls.length; i++) {
        if (isCancelled) break;

        const url = imageUrls[i];
        const id = i + 1;
        
        try {
          const originalImageDataUrl = await fetchImageAsDataUrl(url);
          
          const renderedDimensions = await new Promise<{width: number, height: number}>((resolve, reject) => {
            const img = imageRef.current;
            if (!img) {
                reject(new Error("Image element not available"));
                return;
            }
            img.onload = () => {
                resolve({ width: img.width, height: img.height });
            };
            img.onerror = () => reject(new Error(`Failed to load image for rendering: ${url}`));
            img.src = originalImageDataUrl;
          });
          
          const canvas = document.createElement('canvas');
          canvas.width = renderedDimensions.width;
          canvas.height = renderedDimensions.height;
          const ctx = canvas.getContext('2d');
          if (!ctx || !imageRef.current) {
            throw new Error("Could not create canvas context");
          }
          ctx.drawImage(imageRef.current, 0, 0, canvas.width, canvas.height);
          const renderedImageDataUrl = canvas.toDataURL('image/jpeg', 0.95);

          const translationResult = await translateRenderedImage(
            renderedImageDataUrl,
            settings.sourceLang,
            settings.targetLang,
            settings.style
          );
          
          const finalPanel: TranslatedPanel = {
            id,
            originalUrl: url,
            base64Url: originalImageDataUrl,
            translationResult,
            canonicalWidth: renderedDimensions.width,
            canonicalHeight: renderedDimensions.height,
            isTranslating: false,
            error: undefined,
          };
          results.push(finalPanel);
          onPanelComplete(finalPanel);

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error';
            const errorPanel: TranslatedPanel = {
                id,
                originalUrl: url,
                translationResult: null,
                canonicalWidth: CANONICAL_WIDTH,
                canonicalHeight: CANONICAL_WIDTH * 1.5,
                isTranslating: false,
                error: errorMessage,
            };
            results.push(errorPanel);
            onPanelComplete(errorPanel);
            
            if (errorMessage.includes("429")) {
                onError(errorMessage);
                return; 
            }
        } finally {
            setProgress(i + 1);
        }

        // Add a delay between API calls to avoid hitting rate limits.
        if (i < imageUrls.length - 1) {
            await delay(API_CALL_DELAY_MS);
        }
      }
      
      if (!isCancelled) {
        onJobFinished(results);
      }
    };

    runTranslationProcess();

    return () => {
      isCancelled = true;
    };
  }, [imageUrls, settings, onPanelComplete, onJobFinished, onError]);
  
  const percentage = imageUrls.length > 0 ? (progress / imageUrls.length) * 100 : 0;

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-gray-800/90 backdrop-blur-sm border-t border-gray-700 p-4 z-40 animate-slide-in-up">
        <div className="container mx-auto">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-semibold text-gray-200">번역 작업 진행 중...</h3>
            <p className="font-mono text-lg text-cyan-400">{progress} / {imageUrls.length}</p>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2.5">
            <div 
              className="bg-cyan-500 h-2.5 rounded-full transition-all duration-300 ease-linear" 
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
          <p className="text-xs text-center text-gray-400 mt-2">
            API 요청 제한(무료 등급)을 준수하기 위해 각 이미지 번역 사이에 {API_CALL_DELAY_MS / 1000}초의 지연을 둡니다.
          </p>
        </div>
        <style>{`
          @keyframes slide-in-up {
              from { transform: translateY(100%); }
              to { transform: translateY(0); }
          }
          .animate-slide-in-up {
              animation: slide-in-up 0.3s ease-out forwards;
          }
        `}</style>
      </div>

      {/* Hidden container for rendering images to a canonical size */}
      <div 
        style={{ 
          position: 'absolute', 
          left: '-9999px', 
          top: '-9999px', 
          width: `${CANONICAL_WIDTH}px`,
          pointerEvents: 'none',
          opacity: 0,
        }}
      >
        <img ref={imageRef} style={{ width: '100%', height: 'auto' }} alt="Processing Target" crossOrigin="anonymous" />
      </div>
    </>
  );
};

export default TranslationJob;