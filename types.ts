export interface TranslationEntry {
  reading_order: number;
  location: string;
  speaker: string;
  original_text: string;
  korean_translation: string;
  bounding_box: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface TranslationResult {
  translation_result: TranslationEntry[];
}

export interface TranslatedPanel {
  id: number;
  originalUrl: string;
  base64Url?: string;
  translationResult: TranslationResult | null;
  error?: string;
  canonicalWidth: number;
  canonicalHeight: number;
  isTranslating?: boolean;
}

export enum Language {
  ENGLISH = 'English',
  JAPANESE = 'Japanese',
  KOREAN = 'Korean',
}

export enum Engine {
  GEMINI = 'Gemini',
  DEEPL = 'DeepL',
  PAPAGO = 'Papago',
}

export enum TranslationStyle {
  FORMAL = 'Formal (존댓말)',
  INFORMAL = 'Informal (반말)',
  COLLOQUIAL = 'Colloquial (구어체)',
}
