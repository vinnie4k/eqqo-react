const TRANSLATE_API_URL =
  "https://eqqo-translate.b-vinhan01.workers.dev/api/v1/translate/client";
// const TRANSLATE_API_URL = "http://localhost:8787/api/v1/translate/client";
const LANGUAGE_STORAGE_KEY = "eqqo-language";

/**
 * Extracts unique text values from an array of Text nodes.
 * Filters out null values and removes duplicates.
 *
 * @param textNodes - Array of Text nodes to extract text from
 * @returns Array of unique text strings
 */
export function getUniqueTexts(textNodes: Text[]): string[] {
  return Array.from(
    new Set(
      textNodes
        .map((node) => node.nodeValue)
        .filter((text): text is string => text !== null)
    )
  );
}

/**
 * Extracts unique combined texts from an array of TextNodeGroup objects.
 * Filters out empty strings and removes duplicates.
 *
 * @param groups - Array of TextNodeGroup objects to extract text from
 * @returns Array of unique combined text strings
 */
export function getUniqueGroupTexts(
  groups: Array<{ combinedText: string }>
): string[] {
  return Array.from(
    new Set(
      groups
        .map((group) => group.combinedText)
        .filter((text): text is string => text !== null && text.length > 0)
    )
  );
}

/**
 * Saves the selected language to localStorage.
 * Only executes in browser environments (checks for window).
 *
 * @param lang - Language code to save
 */
export function saveLanguageToStorage(lang: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  }
}

/**
 * Retrieves the saved language from localStorage.
 * Returns null if not found or in non-browser environments.
 *
 * @returns Saved language code or null if not found
 */
export function getLanguageFromStorage(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY);
  }
  return null;
}

/**
 * Converts a translation object from the API response into a Map.
 * Filters out non-string values to ensure type safety.
 *
 * @param translation - Translation object from API response
 * @returns Map of original text to translated text
 */
export function buildTranslationMap(
  translation: Record<string, unknown>
): Map<string, string> {
  const translationMap = new Map<string, string>();
  Object.entries(translation).forEach(([originalText, translatedText]) => {
    if (typeof translatedText === "string") {
      translationMap.set(originalText, translatedText);
    }
  });
  return translationMap;
}

/**
 * Fetches translations from the translation API.
 * Handles API errors and validates the response format.
 *
 * @param publicKey - API public key for authentication
 * @param sourceLang - Source language code
 * @param targetLang - Target language code
 * @param texts - Array of text strings to translate
 * @returns Promise resolving to a Map of original text to translated text
 * @throws Error if the API request fails or returns an invalid response
 */
export async function fetchTranslation(
  publicKey: string,
  sourceLang: string,
  targetLang: string,
  texts: string[]
): Promise<Map<string, string>> {
  const response = await fetch(TRANSLATE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${publicKey}`,
    },
    body: JSON.stringify({
      sourceLang,
      targetLang,
      texts,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const errorMessage =
      data.message || `Translation failed: ${response.statusText}`;
    throw new Error(errorMessage);
  }

  if (!data.translation || typeof data.translation !== "object") {
    throw new Error(
      "Invalid response: translation field is missing or invalid"
    );
  }

  return buildTranslationMap(data.translation);
}
