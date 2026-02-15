import React from 'react';
import { TranslatedPanel as TranslatedPanelType } from '../types';
import { DisplayMode } from '../App';
import ComicPanel from './ComicPanel';

interface ComicViewerProps {
  panels: TranslatedPanelType[];
  showTranslation: boolean;
  displayMode: DisplayMode;
  floatingFontSize: number;
  offset: { x: number, y: number };
}

const ComicViewer: React.FC<ComicViewerProps> = ({ panels, showTranslation, displayMode, floatingFontSize, offset }) => {
  return (
    <div className="flex flex-col items-center space-y-8 mt-8">
      {panels.map((panel) => (
        <ComicPanel
          key={panel.id}
          panel={panel}
          showTranslation={showTranslation}
          displayMode={displayMode}
          floatingFontSize={floatingFontSize}
          offset={offset}
        />
      ))}
    </div>
  );
};

export default ComicViewer;