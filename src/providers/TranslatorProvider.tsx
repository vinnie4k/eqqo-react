"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTranslator } from "../hooks/useTranslator";
import {
  fetchTranslation,
  getLanguageFromStorage,
  getUniqueTexts,
  saveLanguageToStorage,
} from "../utils/translation-helpers";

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
  const previousTextNodesRef = useRef<Set<Text>>(new Set());

  const {
    textNodes,
    groups,
    replaceNodesText,
    restoreOriginalText,
    getOriginalGroupTexts,
  } = useTranslator(rootElement);

  useEffect(() => {
    const stored = getLanguageFromStorage();
    if (stored && stored !== defaultLanguage) {
      setCurrentLanguage(stored);
    }
  }, [defaultLanguage]);

  const translateTexts = useCallback(
    async (targetLang: string): Promise<void> => {
      const uniqueTexts = getUniqueTexts(textNodes);
      const uniqueGroupTexts = getOriginalGroupTexts();
      const allTexts = [...uniqueTexts, ...uniqueGroupTexts];

      if (allTexts.length === 0) {
        return;
      }

      const translationMap = await fetchTranslation(
        publicKey,
        defaultLanguage,
        targetLang,
        allTexts
      );

      const groupTranslationMap = new Map<string, string>();
      uniqueGroupTexts.forEach((groupText) => {
        const translated = translationMap.get(groupText);
        if (translated) {
          groupTranslationMap.set(groupText, translated);
        }
      });

      replaceNodesText(translationMap, groupTranslationMap);
    },
    [
      publicKey,
      defaultLanguage,
      textNodes,
      getOriginalGroupTexts,
      replaceNodesText,
    ]
  );

  const switchLanguage = useCallback(
    async (lang: string): Promise<void> => {
      if (lang === currentLanguage) {
        return;
      }

      setIsLoading(true);

      try {
        restoreOriginalText();

        if (lang === defaultLanguage) {
          setCurrentLanguage(lang);
          saveLanguageToStorage(lang);
        } else {
          await translateTexts(lang);
          setCurrentLanguage(lang);
          saveLanguageToStorage(lang);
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
    [currentLanguage, defaultLanguage, restoreOriginalText, translateTexts]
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
          await translateTexts(currentLanguage);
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
    textNodes.length,
    translateTexts,
  ]);

  useEffect(() => {
    if (
      !hasInitialized ||
      currentLanguage === defaultLanguage ||
      textNodes.length === 0
    ) {
      previousTextNodesRef.current = new Set(textNodes);
      return;
    }

    const currentNodesSet = new Set(textNodes);
    const previousNodesSet = previousTextNodesRef.current;
    const newNodes = textNodes.filter((node) => !previousNodesSet.has(node));

    if (newNodes.length > 0) {
      const translateNewNodes = async () => {
        try {
          const uniqueTexts = getUniqueTexts(newNodes);
          const uniqueGroupTexts = getOriginalGroupTexts();
          const allTexts = [...uniqueTexts, ...uniqueGroupTexts];

          if (allTexts.length === 0) {
            return;
          }

          const translationMap = await fetchTranslation(
            publicKey,
            defaultLanguage,
            currentLanguage,
            allTexts
          );

          newNodes.forEach((node) => {
            const originalText = node.nodeValue;
            if (originalText !== null && translationMap.has(originalText)) {
              const translatedText = translationMap.get(originalText);
              if (translatedText !== undefined) {
                node.nodeValue = translatedText;
              }
            }
          });

          const groupTranslationMap = new Map<string, string>();
          uniqueGroupTexts.forEach((groupText) => {
            const translated = translationMap.get(groupText);
            if (translated) {
              groupTranslationMap.set(groupText, translated);
            }
          });

          if (groupTranslationMap.size > 0) {
            replaceNodesText(translationMap, groupTranslationMap);
          }
        } catch (error) {
          console.error("Error translating new nodes:", error);
        }
      };

      translateNewNodes();
    }

    previousTextNodesRef.current = currentNodesSet;
  }, [
    hasInitialized,
    currentLanguage,
    defaultLanguage,
    textNodes,
    getOriginalGroupTexts,
    replaceNodesText,
    publicKey,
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
 *         Español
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
