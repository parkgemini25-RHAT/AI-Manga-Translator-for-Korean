
import React from 'react';
import { TranslationResult } from '../types';

interface TranslationTableProps {
  result: TranslationResult;
  highlightedEntry: number | null;
  onRowHover: (order: number | null) => void;
}

const TranslationTable: React.FC<TranslationTableProps> = ({ result, highlightedEntry, onRowHover }) => {
    if (!result || result.translation_result.length === 0) {
        return (
            <div className="p-4 text-center text-gray-400 bg-gray-700/50 h-full flex items-center justify-center">
                번역된 텍스트가 없습니다.
            </div>
        );
    }
    
    return (
        <div className="overflow-auto bg-gray-800 p-2 h-full">
            <table className="min-w-full text-sm text-left text-gray-300">
                <thead className="text-xs text-gray-400 uppercase bg-gray-700/50 sticky top-0">
                    <tr>
                        <th scope="col" className="px-4 py-2 w-12 text-center">#</th>
                        <th scope="col" className="px-4 py-2">위치</th>
                        <th scope="col" className="px-4 py-2">화자</th>
                        <th scope="col" className="px-4 py-2">원본</th>
                        <th scope="col" className="px-4 py-2">번역</th>
                    </tr>
                </thead>
                <tbody>
                    {result.translation_result.sort((a, b) => a.reading_order - b.reading_order).map((entry) => (
                        <tr 
                            key={entry.reading_order} 
                            className={`border-b border-gray-700 transition-colors duration-150 ${highlightedEntry === entry.reading_order ? 'bg-cyan-800/60' : 'hover:bg-gray-700/50'}`}
                            onMouseEnter={() => onRowHover(entry.reading_order)}
                            onMouseLeave={() => onRowHover(null)}
                        >
                            <td className="px-4 py-2 font-medium text-center text-gray-400">{entry.reading_order}</td>
                            <td className="px-4 py-2">{entry.location}</td>
                            <td className="px-4 py-2">{entry.speaker}</td>
                            <td className="px-4 py-2 font-mono text-gray-400">{entry.original_text}</td>
                            <td className="px-4 py-2 font-semibold text-white">{entry.korean_translation}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default TranslationTable;