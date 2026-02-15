import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import SettingsForm from './components/SettingsForm';
import ComicViewer from './components/ComicViewer';
import FloatingCompareButton from './components/FloatingCompareButton';
import Spinner from './components/Spinner';
import CompletionModal from './components/CompletionModal';
import ExampleViewer from './components/ExampleViewer';
import TranslationJob from './components/TranslationJob';
import { TranslatedPanel, Language, Engine, TranslationStyle } from './types';
import { extractComicImageUrls } from './services/geminiService';
import OffsetControl from './components/OffsetControl';

type AppState = 'idle' | 'fetching' | 'reviewing' | 'translating' | 'done';
export type DisplayMode = 'table' | 'floating';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('idle');
  const [error, setError] = useState<string | null>(null);

  const [settings, setSettings] = useState<{
    sourceLang: Language;
    targetLang: Language;
    style: TranslationStyle;
  } | null>(null);

  const [fetchedImages, setFetchedImages] = useState<string[]>([]);
  const [panels, setPanels] = useState<TranslatedPanel[]>([]);
  const [showTranslation, setShowTranslation] = useState<boolean>(false);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('table');
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);
  const [floatingFontSize, setFloatingFontSize] = useState<number>(16);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleFetchImages = useCallback(async (
    url: string,
    sourceLang: Language,
    targetLang: Language,
    engine: Engine, // engine is not used, but kept for function signature
    style: TranslationStyle
  ) => {
    setAppState('fetching');
    setError(null);
    setPanels([]);
    setFetchedImages([]);
    setShowTranslation(false);
    setSettings({ sourceLang, targetLang, style });

    try {
      const originalImageUrls = await extractComicImageUrls(url);
      if (originalImageUrls.length === 0) {
        throw new Error('AI가 페이지에서 만화 이미지를 찾지 못했습니다. 다른 URL을 시도해 보세요.');
      }
      setFetchedImages(originalImageUrls);
      setAppState('reviewing');
    } catch (err) {
      setError(err instanceof Error ? err.message : '이미지를 가져오는 중 알 수 없는 오류가 발생했습니다.');
      setAppState('idle');
    }
  }, []);

  const handleDeleteImage = useCallback((urlToDelete: string) => {
    setFetchedImages(prev => prev.filter(url => url !== urlToDelete));
  }, []);
  
  const handleStartTranslation = useCallback(() => {
    if (!settings || fetchedImages.length === 0) return;
    
    const placeholderPanels = fetchedImages.map((url, i) => ({
      id: i + 1,
      originalUrl: url,
      isTranslating: true,
      translationResult: null,
      canonicalWidth: 0,
      canonicalHeight: 0,
    }));
    
    setPanels(placeholderPanels);
    setAppState('translating');
    setShowTranslation(true); // Default to showing translations
    setError(null);
  }, [fetchedImages, settings]);
  
  const handlePanelComplete = (result: TranslatedPanel) => {
    setPanels(prevPanels => 
      prevPanels.map(p => (p.id === result.id ? result : p))
    );
  };

  const handleJobFinished = (finalPanels: TranslatedPanel[]) => {
    setAppState('done');
    if (!finalPanels.some(p => p.error)) {
        setShowCompletionModal(true);
    }
  };

  const handleTranslationError = (errorMessage: string) => {
    setError(errorMessage);
    setAppState('reviewing');
  };

  const handleCloseCompletionModal = () => {
    setShowCompletionModal(false);
  };

  const renderReviewer = () => (
      <div className="mt-8">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-300">
              이미지 검토 ({fetchedImages.length}개)
            </h2>
            <p className="text-gray-400 text-sm mt-1">'X'를 클릭하여 번역 전 불필요한 이미지를 제거하세요.</p>
          </div>
          <button
            onClick={handleStartTranslation}
            disabled={fetchedImages.length === 0}
            className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-cyan-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
          >
            {`${fetchedImages.length}개 이미지 번역하기`}
          </button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {fetchedImages.map((url) => (
            <div key={url} className="relative group bg-gray-800 rounded-md overflow-hidden">
              <img 
                src={url} 
                alt="번역할 만화 패널" 
                className="w-full h-auto object-cover aspect-[2/3]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <button 
                onClick={() => handleDeleteImage(url)}
                className="absolute top-2 right-2 w-8 h-8 bg-black bg-opacity-60 rounded-full text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all transform hover:scale-110 focus:opacity-100 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                aria-label="이미지 삭제"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  
  const renderPanels = () => (
    <>
      <FloatingCompareButton
          showTranslation={showTranslation}
          setShowTranslation={setShowTranslation}
          displayMode={displayMode}
          setDisplayMode={setDisplayMode}
          floatingFontSize={floatingFontSize}
          setFloatingFontSize={setFloatingFontSize}
      />
      {showTranslation && <OffsetControl offset={offset} setOffset={setOffset} />}
      <ComicViewer 
        panels={panels} 
        showTranslation={showTranslation}
        displayMode={displayMode}
        floatingFontSize={floatingFontSize}
        offset={offset}
      />
    </>
  );

  const renderContent = () => {
    switch (appState) {
      case 'fetching':
        return (
          <div className="flex flex-col items-center justify-center mt-16">
            <Spinner />
            <p className="mt-4 text-lg text-gray-400">AI가 페이지를 분석 중입니다...</p>
            <p className="mt-1 text-sm text-gray-500">만화 이미지를 찾고 있습니다. 잠시만 기다려 주세요.</p>
          </div>
        );
      case 'reviewing':
        return renderReviewer();
      case 'translating':
        return (
            <>
              {renderPanels()}
              <TranslationJob 
                imageUrls={fetchedImages}
                settings={settings!}
                onPanelComplete={handlePanelComplete}
                onJobFinished={handleJobFinished}
                onError={handleTranslationError}
              />
            </>
        );
      case 'done':
        return panels.length > 0 ? renderPanels() : null;
      case 'idle':
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <SettingsForm onStartTranslation={handleFetchImages} isLoading={appState === 'fetching' || appState === 'translating'} />
        
        {error && (
          <div className="mt-8 text-center text-red-400 bg-red-900/20 p-4 rounded-lg">
            <p className="font-bold">오류가 발생했습니다</p>
            <p>{error}</p>
          </div>
        )}

        {appState === 'idle' && panels.length === 0 && <ExampleViewer />}

        {renderContent()}
      </main>
      <CompletionModal isOpen={showCompletionModal} onClose={handleCloseCompletionModal} />
    </div>
  );
};

export default App;
