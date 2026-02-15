import { GoogleGenAI, Type } from '@google/genai';
import { Language, TranslationStyle, TranslationResult } from '../types';

// Initialize the Gemini AI client.
// The API key is expected to be available as an environment variable.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Parses known errors from the Gemini API and returns a more user-friendly Error object.
 * @param error The original error caught.
 * @param context A string describing the context where the error occurred.
 * @returns A new Error object with a user-friendly message.
 */
function parseAndHandleGeminiError(error: unknown, context: string): Error {
  console.error(`${context}:`, error);

  if (!(error instanceof Error)) {
    return new Error(`알 수 없는 오류가 발생했습니다 (${context}).`);
  }

  try {
    // The error message from the SDK can be a JSON string.
    const errorJson = JSON.parse(error.message);
    const apiError = errorJson.error;

    if (apiError && apiError.code === 429 && apiError.status === 'RESOURCE_EXHAUSTED') {
      const friendlyMessage = `API 요청 할당량(429)을 초과했습니다. 무료 등급 API 키는 분당 및 일일 요청 수에 제한이 있습니다. 분당 제한에 도달한 경우 1분 후에 다시 시도해 보세요. 만약 문제가 지속된다면 일일 사용량을 모두 소진했을 수 있으니, 다음 날 다시 시도해 주시기 바랍니다. 자세한 내용은 Google AI Studio 또는 Cloud 콘솔 대시보드에서 확인하실 수 있습니다.`;
      return new Error(friendlyMessage);
    }
    if (apiError && apiError.message) {
      return new Error(`API 오류: ${apiError.message}`);
    }
  } catch (e) {
    // The error message was not a JSON string, so we fall through.
  }

  // Return the original message if it's not a known structured error.
  return new Error(`작업 실패: ${error.message}`);
}


/**
 * Uses Gemini AI to analyze a webpage's HTML and extract the main comic image URLs.
 * @param pageUrl The URL of the comic page to analyze.
 * @returns A promise that resolves to an array of image URLs.
 */
export async function extractComicImageUrls(pageUrl: string): Promise<string[]> {
  console.log(`AI로 이미지 URL 추출 중: ${pageUrl}`);
  try {
    // 1. Fetch HTML via CORS proxy
    const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(pageUrl)}`;
    const response = await fetch(proxyUrl);
    if (!response.ok) {
      throw new Error(`페이지 HTML을 가져오는 중 HTTP 오류 발생: ${response.status}`);
    }
    let html = await response.text();

    // 2. Sanitize and reduce HTML size
    html = html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '');

    // 3. Prompt Gemini to extract image URLs
    const prompt = `
      You are an intelligent web scraper specializing in comics and manga websites.
      Your task is to analyze the provided HTML and extract the URLs of the main comic panel images.
      - The URLs must be full, absolute URLs. If you find relative paths, resolve them based on the original page URL: ${pageUrl}
      - Return the image URLs in the correct reading order as they appear on the page.
      - Exclude any URLs that are likely logos, buttons, ads, or other UI elements. Focus only on the comic content itself.
      - Your response MUST be a valid JSON array of strings. For example: ["https://.../image1.jpg", "https://.../image2.png"]
      - If no comic images are found, return an empty array [].
      
      Here is the HTML content:
      ${html}
    `;

    const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
        }
    });

    const jsonText = result.text.trim();
    
    // 4. Parse the response
    const cleanedJsonText = jsonText.replace(/^```json\n?/, '').replace(/\n?```$/, '');
    const imageUrls = JSON.parse(cleanedJsonText);

    if (!Array.isArray(imageUrls) || !imageUrls.every(item => typeof item === 'string')) {
      throw new Error('API가 유효한 URL 배열을 반환하지 않았습니다.');
    }

    console.log(`${imageUrls.length}개의 이미지 URL을 찾았습니다.`);
    return imageUrls;

  } catch (error) {
    throw parseAndHandleGeminiError(error, `AI 페이지 분석 실패 (URL: ${pageUrl})`);
  }
}

/**
 * Fetches an image from a URL and converts it into a full base64 data URL.
 * Used for getting original image data for caching.
 * @param url The URL of the image to fetch.
 * @returns A promise resolving to the data URL.
 */
export async function fetchImageAsDataUrl(url: string): Promise<string> {
  const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
  
  const response = await fetch(proxyUrl);
  if (!response.ok) {
    throw new Error(`프록시를 통해 이미지를 가져오는 중 HTTP 오류 발생: ${response.status} (URL: ${url})`);
  }
  const blob = await response.blob();
  
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
  
  return dataUrl;
}


/**
 * Prepares a data URL for the Gemini API by extracting the base64 part.
 * @param dataUrl The full data URL (e.g., "data:image/jpeg;base64,...").
 * @returns A GenerativePart object for the Gemini API.
 */
function dataUrlToGenerativePart(dataUrl: string): {inlineData: {data: string, mimeType: string}} {
  const mimeType = dataUrl.substring(dataUrl.indexOf(':') + 1, dataUrl.indexOf(';'));
  const base64Data = dataUrl.split(',')[1];
  if (!base64Data || !mimeType) {
    throw new Error('Data URL에서 base64 데이터 또는 MIME 타입을 추출하는 데 실패했습니다.');
  }
  return {
    inlineData: {
      data: base64Data,
      mimeType,
    },
  };
}


/**
 * Translates the text content of a single comic image using the Gemini model.
 * This function takes a data URL of a RENDERED image, ensuring that the coordinates
 * returned by the AI match what the user sees on screen.
 * @param renderedImageDataUrl The data URL of the pre-rendered, pre-sized image.
 * @param sourceLang The source language of the text.
 * @param targetLang The target language for translation.
 * @param style The desired translation style.
 * @returns A promise that resolves to the structured translation result.
 */
export async function translateRenderedImage(
  renderedImageDataUrl: string,
  sourceLang: Language,
  targetLang: Language,
  style: TranslationStyle
): Promise<TranslationResult> {
  console.log(`렌더링된 이미지 번역 중 (${sourceLang} -> ${targetLang})`);
  
  try {
    const imagePart = dataUrlToGenerativePart(renderedImageDataUrl);
    
    const textPart = {
      text: `
        Analyze the provided comic image and perform the following tasks, returning the result ONLY in the specified JSON format.
        Your analysis must be precise and follow all rules.

        1.  **Text Recognition**: Identify and extract all text from speech bubbles and sound effects.
        2.  **Bounding Box Detection**: For each piece of text, determine its bounding box in pixels.
            - The bounding box must be a JSON object with integer properties: { "x": left, "y": top, "width": width, "height": height }.
            - The coordinates must be accurate relative to the provided image dimensions.
        3.  **Reading Order**: The source is a ${sourceLang === Language.JAPANESE ? 'Japanese manga' : 'comic'}. The reading order is strictly from ${sourceLang === Language.JAPANESE ? '**RIGHT to LEFT**, and **TOP to BOTTOM**' : '**LEFT to RIGHT**, and **TOP to BOTTOM**'}. The top-${sourceLang === Language.JAPANESE ? 'right' : 'left'}most text is 1. The next text block to its ${sourceLang === Language.JAPANESE ? 'left' : 'right'} (or below it if at the far edge) is 2, and so on. Assign a sequential 'reading_order' number (starting from 1) based on this rule.
        4.  **Contextual Analysis**: For each text block, identify its location on the panel (e.g., "상단 오른쪽", "하단 중앙") and infer the speaker or the nature of the text (e.g., "독백", "주인공", "효과음").
        5.  **Translation**: Translate the original text from ${sourceLang} to ${targetLang}. The translation style should be ${style}.
            ${sourceLang === Language.JAPANESE ? `- **SPECIAL INSTRUCTION**: If you identify a text block as a sound effect ("효과음"), COMPLETELY OMIT it from the final JSON output. Your response should ONLY contain entries for speech bubbles, narration, or thoughts. Do not include any sound effects in the 'translation_result' array.` : ''}
        6.  **JSON Output**: Format the entire output as a single JSON object matching the provided schema. Do not include any explanatory text, markdown, or comments outside of the JSON structure.

        **CRITICAL REQUIREMENT**: For EVERY text block you identify and translate, you MUST provide a valid 'bounding_box' object. A valid box has 'width' and 'height' properties that are BOTH strictly greater than zero. There are NO exceptions. If you find text, you MUST return its coordinates. This is the most important instruction, and failure to comply will result in an invalid response.

        If no text is found in the image, you MUST return a JSON object with an empty "translation_result" array.
      `,
    };
    
    const translationResultSchema = {
        type: Type.OBJECT,
        properties: {
          translation_result: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                reading_order: { type: Type.INTEGER, description: "만화 순서에 따른 대사의 순번 (정수)." },
                location: { type: Type.STRING, description: "텍스트가 위치한 만화 컷의 상대적 위치 (예: 상단 오른쪽, 하단 중앙)." },
                speaker: { type: Type.STRING, description: "대사의 화자 또는 종류 (예: 독백, 흰색 드래곤 대사, 기술명)." },
                original_text: { type: Type.STRING, description: "이미지에서 인식된 원문 (영어)." },
                korean_translation: { type: Type.STRING, description: "원문의 자연스러운 한국어 번역." },
                bounding_box: {
                  type: Type.OBJECT,
                  description: "텍스트의 위치와 크기를 나타내는 픽셀 단위 경계 상자.",
                  properties: {
                    x: { type: Type.INTEGER },
                    y: { type: Type.INTEGER },
                    width: { type: Type.INTEGER },
                    height: { type: Type.INTEGER },
                  },
                  required: ["x", "y", "width", "height"],
                }
              },
              required: ["reading_order", "location", "speaker", "original_text", "korean_translation", "bounding_box"],
            }
          }
        },
        required: ["translation_result"],
    };

    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: translationResultSchema,
      }
    });

    const jsonText = result.text.trim();
    const translationResult = JSON.parse(jsonText);

    if (!translationResult || !Array.isArray(translationResult.translation_result)) {
        throw new Error("API가 유효한 JSON 응답을 반환하지 않았습니다.");
    }
    
    // Filter out entries with invalid bounding boxes just in case
    translationResult.translation_result = translationResult.translation_result.filter(
        (entry: any) => entry.bounding_box && entry.bounding_box.width > 0 && entry.bounding_box.height > 0
    );

    return translationResult;

  } catch (error) {
    throw parseAndHandleGeminiError(error, `렌더링된 이미지 번역 실패`);
  }
}
