"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useTranslator } from "./useTranslator";

export interface TranslationContextValue {
  switchLanguage: (lang: string) => Promise<void>;
  currentLanguage: string;
  isLoading: boolean;
}

const TranslationContext = createContext<TranslationContextValue | undefined>(
  undefined
);

export interface TranslatorProviderProps {
  publicKey: string;
  defaultLanguage: string;
  children: React.ReactNode;
  rootElement?: HTMLElement;
}

/**
 * Provider component that enables translation functionality for all child components.
 * Wrap your app with this component and provide your API configuration.
 *
 * @example
 * ```tsx
 * <TranslatorProvider publicKey="your-public-key" defaultLanguage="en">
 *   <App />
 * </TranslatorProvider>
 * ```
 */
export function TranslatorProvider({
  publicKey,
  defaultLanguage,
  children,
  rootElement,
}: TranslatorProviderProps) {
  const [currentLanguage, setCurrentLanguage] = useState(defaultLanguage);
  const [isLoading, setIsLoading] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  const { textNodes, replaceNodesText, restoreOriginalText } =
    useTranslator(rootElement);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("eqqo-language");
      if (stored && stored !== defaultLanguage) {
        setCurrentLanguage(stored);
      }
    }
  }, [defaultLanguage]);

  const switchLanguage = useCallback(
    async (lang: string): Promise<void> => {
      if (lang === currentLanguage) {
        return;
      }

      setIsLoading(true);

      try {
        if (lang === defaultLanguage) {
          restoreOriginalText();
          setCurrentLanguage(lang);
          if (typeof window !== "undefined") {
            localStorage.setItem("eqqo-language", lang);
          }
        } else {
          const uniqueTexts = Array.from(
            new Set(
              textNodes
                .map((node) => node.nodeValue)
                .filter((text): text is string => text !== null)
            )
          );

          const response = await fetch(
            "https://eqqo-translate.b-vinhan01.workers.dev/api/v1/translate/client",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${publicKey}`,
              },
              body: JSON.stringify({
                sourceLang: defaultLanguage,
                targetLang: lang,
                texts: uniqueTexts,
              }),
            }
          );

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

          const translationMap = new Map<string, string>();
          Object.entries(data.translation).forEach(
            ([originalText, translatedText]) => {
              if (typeof translatedText === "string") {
                translationMap.set(originalText, translatedText);
              }
            }
          );

          replaceNodesText(translationMap);
          setCurrentLanguage(lang);
          if (typeof window !== "undefined") {
            localStorage.setItem("eqqo-language", lang);
          }
        }
      } catch (error) {
        if (error instanceof TypeError && error.message === "Failed to fetch") {
          throw new Error(
            "Error translating text. Please check your API key, allowed origins, and supported languages."
          );
        }
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [
      publicKey,
      currentLanguage,
      defaultLanguage,
      textNodes,
      replaceNodesText,
      restoreOriginalText,
    ]
  );

  useEffect(() => {
    const performInitialTranslation = async () => {
      if (
        !hasInitialized &&
        currentLanguage !== defaultLanguage &&
        textNodes.length > 0
      ) {
        setIsLoading(true);
        setHasInitialized(true);

        try {
          const uniqueTexts = Array.from(
            new Set(
              textNodes
                .map((node) => node.nodeValue)
                .filter((text): text is string => text !== null)
            )
          );

          const response = await fetch(
            "https://eqqo-translate.b-vinhan01.workers.dev/api/v1/translate/client",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${publicKey}`,
              },
              body: JSON.stringify({
                sourceLang: defaultLanguage,
                targetLang: currentLanguage,
                texts: uniqueTexts,
              }),
            }
          );

          const data = await response.json();

          if (!response.ok) {
            const errorMessage =
              data.message || `Translation failed: ${response.statusText}`;
            console.error(errorMessage);
            return;
          }

          if (!data.translation || typeof data.translation !== "object") {
            console.error(
              "Invalid response: translation field is missing or invalid"
            );
            return;
          }

          const translationMap = new Map<string, string>();
          Object.entries(data.translation).forEach(
            ([originalText, translatedText]) => {
              if (typeof translatedText === "string") {
                translationMap.set(originalText, translatedText);
              }
            }
          );

          replaceNodesText(translationMap);
        } catch (error) {
          console.error("Error performing initial translation:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    performInitialTranslation();
  }, [
    hasInitialized,
    currentLanguage,
    defaultLanguage,
    textNodes,
    publicKey,
    replaceNodesText,
  ]);

  return (
    <TranslationContext.Provider
      value={{ switchLanguage, currentLanguage, isLoading }}
    >
      {children}
    </TranslationContext.Provider>
  );
}

/**
 * Hook to access translation functionality from any child component.
 * Must be used within a TranslatorProvider component.
 *
 * @returns An object containing the switchLanguage function, current language, and loading state
 * @throws Error if used outside of TranslatorProvider
 *
 * @example
 * ```tsx
 * function LanguageSwitcher() {
 *   const { switchLanguage, currentLanguage, isLoading } = useTranslation();
 *
 *   return (
 *     <div>
 *       <p>Current: {currentLanguage}</p>
 *       <button
 *         onClick={() => switchLanguage('es')}
 *         disabled={isLoading}
 *       >
 *         Spanish
 *       </button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useTranslation(): TranslationContextValue {
  const context = useContext(TranslationContext);

  if (!context) {
    throw new Error(
      "useTranslation must be used within a TranslatorProvider component"
    );
  }

  return context;
}
