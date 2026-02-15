import React, { useState } from 'react';
import { Language, Engine, TranslationStyle } from '../types';
import { 
  SUPPORTED_LANGUAGES, 
  TARGET_LANGUAGES, 
  TRANSLATION_ENGINES, 
  TRANSLATION_STYLES,
  LANGUAGE_DISPLAY,
  STYLE_DISPLAY
} from '../constants';

interface SettingsFormProps {
  onStartTranslation: (
    url: string,
    sourceLang: Language,
    targetLang: Language,
    engine: Engine,
    style: TranslationStyle
  ) => void;
  isLoading: boolean;
}

const SettingsForm: React.FC<SettingsFormProps> = ({ onStartTranslation, isLoading }) => {
  const [url, setUrl] = useState<string>('');
  const [sourceLang, setSourceLang] = useState<Language>(Language.ENGLISH);
  const [targetLang, setTargetLang] = useState<Language>(Language.KOREAN);
  const [engine, setEngine] = useState<Engine>(Engine.GEMINI);
  const [style, setStyle] = useState<TranslationStyle>(TranslationStyle.COLLOQUIAL);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartTranslation(url, sourceLang, targetLang, engine, style);
  };

  const inputClasses = "w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition";
  const labelClasses = "block text-sm font-medium text-gray-400 mb-1";
  
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="url-input" className={labelClasses}>
            만화 페이지 URL
          </label>
          <div className="flex">
            <input
              id="url-input"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/your-comic/chapter-1"
              required
              className={`${inputClasses} rounded-r-none`}
            />
            <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center px-6 py-2 border border-transparent text-base font-medium rounded-r-md shadow-sm text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-cyan-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? '처리 중...' : '이미지 가져오기'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="source-lang" className={labelClasses}>원본 언어</label>
            <select id="source-lang" value={sourceLang} onChange={e => setSourceLang(e.target.value as Language)} className={inputClasses}>
              {SUPPORTED_LANGUAGES.map(lang => <option key={lang} value={lang}>{LANGUAGE_DISPLAY[lang]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="target-lang" className={labelClasses}>번역 언어</label>
            <select id="target-lang" value={targetLang} disabled className={`${inputClasses} cursor-not-allowed bg-gray-700`}>
              {TARGET_LANGUAGES.map(lang => <option key={lang} value={lang}>{LANGUAGE_DISPLAY[lang]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="engine" className={labelClasses}>번역 엔진</label>
            <select id="engine" value={engine} onChange={e => setEngine(e.target.value as Engine)} disabled className={`${inputClasses} cursor-not-allowed bg-gray-700`}>
              {TRANSLATION_ENGINES.map(eng => <option key={eng} value={eng}>{eng}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className={labelClasses}>번역 스타일</label>
          <div className="flex flex-wrap gap-2">
              {TRANSLATION_STYLES.map(s => (
                <button
                    key={s}
                    type="button"
                    onClick={() => setStyle(s)}
                    className={`px-3 py-1 text-sm rounded-full transition ${style === s ? 'bg-cyan-500 text-white font-semibold' : 'bg-gray-700 hover:bg-gray-600'}`}
                >
                    {STYLE_DISPLAY[s]}
                </button>
              ))}
          </div>
        </div>
      </form>
    </div>
  );
};

export default SettingsForm;
