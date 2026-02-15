import React, { useState } from 'react';
import { DisplayMode } from '../App';
import { examplePanel } from '../data/exampleData';
import ComicPanel from './ComicPanel';
import FloatingCompareButton from './FloatingCompareButton';
import OffsetControl from './OffsetControl';

const ExampleViewer: React.FC = () => {
  const [showTranslation, setShowTranslation] = useState<boolean>(true);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('table');
  const [floatingFontSize, setFloatingFontSize] = useState<number>(16);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  return (
    <div className="mt-12">
      <div className="text-center mb-4">
        <h2 className="text-2xl font-bold text-gray-300">이렇게 보입니다! (예시)</h2>
        <p className="text-gray-400">좌측의 버튼으로 원본, 텍스트, 플로팅 모드를 전환하고 우측 버튼으로 오프셋을 조절해 보세요.</p>
      </div>
      <div className="flex flex-col items-center">
         <FloatingCompareButton
            showTranslation={showTranslation}
            setShowTranslation={setShowTranslation}
            displayMode={displayMode}
            setDisplayMode={setDisplayMode}
            floatingFontSize={floatingFontSize}
            setFloatingFontSize={setFloatingFontSize}
        />
        {showTranslation && <OffsetControl offset={offset} setOffset={setOffset} />}
        <ComicPanel
            panel={examplePanel}
            showTranslation={showTranslation}
            displayMode={displayMode}
            floatingFontSize={floatingFontSize}
            offset={offset}
        />
      </div>
    </div>
  );
};

export default ExampleViewer;