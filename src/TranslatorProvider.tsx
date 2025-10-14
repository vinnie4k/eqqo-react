import React, { createContext, useCallback, useContext, useState } from "react";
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

  const { textNodes, replaceNodesText, restoreOriginalText } =
    useTranslator(rootElement);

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
        } else {
          const uniqueTexts = Array.from(
            new Set(
              textNodes
                .map((node) => node.nodeValue)
                .filter((text): text is string => text !== null)
            )
          );

          const response = await fetch(
            "https://ekko-translate.b-vinhan01.workers.dev/api/v1/translate/client",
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

          if (!response.ok) {
            throw new Error(`Translation failed: ${response.statusText}`);
          }

          const data = await response.json();
          const translations: string[] = data.translations;

          const translationMap = new Map<string, string>();
          uniqueTexts.forEach((text, index) => {
            if (translations[index]) {
              translationMap.set(text, translations[index]);
            }
          });

          replaceNodesText(translationMap);
          setCurrentLanguage(lang);
        }
      } catch (error) {
        console.error("Translation error:", error);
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
