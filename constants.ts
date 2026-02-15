import { Language, Engine, TranslationStyle } from './types';

export const SUPPORTED_LANGUAGES: Language[] = [
  Language.ENGLISH,
  Language.JAPANESE,
];

export const TARGET_LANGUAGES: Language[] = [
  Language.KOREAN,
];

export const TRANSLATION_ENGINES: Engine[] = [
  Engine.GEMINI,
];

export const TRANSLATION_STYLES: TranslationStyle[] = [
    TranslationStyle.FORMAL,
    TranslationStyle.INFORMAL,
    TranslationStyle.COLLOQUIAL,
];

export const LANGUAGE_DISPLAY: Record<Language, string> = {
  [Language.ENGLISH]: '영어',
  [Language.JAPANESE]: '일본어',
  [Language.KOREAN]: '한국어',
};

export const STYLE_DISPLAY: Record<TranslationStyle, string> = {
  [TranslationStyle.FORMAL]: '격식체 (존댓말)',
  [TranslationStyle.INFORMAL]: '비격식체 (반말)',
  [TranslationStyle.COLLOQUIAL]: '구어체',
};
