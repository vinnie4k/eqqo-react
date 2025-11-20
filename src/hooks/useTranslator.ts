"use client";

import { useEffect, useRef, useState } from "react";
import { extractTextNodes } from "../utils/dom-parser";

export interface TranslatorResult {
  textNodes: Text[];
  replaceNodesText: (translationMap: Map<string, string>) => void;
  restoreOriginalText: () => void;
}

/**
 * Internal hook for DOM parsing and text node manipulation.
 * Not intended for direct user consumption - use TranslatorProvider instead.
 *
 * @param rootElement - Optional root element to parse. Defaults to document.body.
 * @returns An object containing text nodes and manipulation functions
 */
export function useTranslator(rootElement?: HTMLElement): TranslatorResult {
  const [textNodes, setTextNodes] = useState<Text[]>([]);
  const originalTexts = useRef(new Map<Text, string>());
  const observerRef = useRef<MutationObserver | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const root = rootElement || document.body;

    const updateTextNodes = () => {
      const nodes = extractTextNodes(root);

      setTextNodes((prevNodes) => {
        const existingNodes = new Set(prevNodes);
        const newNodes = nodes.filter((node) => !existingNodes.has(node));

        newNodes.forEach((node) => {
          if (node.nodeValue) {
            originalTexts.current.set(node, node.nodeValue);
          }
        });

        return nodes;
      });
    };

    updateTextNodes();

    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new MutationObserver(() => {
      updateTextNodes();
    });

    observerRef.current.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [rootElement]);

  const replaceNodesText = (translationMap: Map<string, string>): void => {
    textNodes.forEach((node) => {
      const originalText = originalTexts.current.get(node);
      if (originalText !== undefined && translationMap.has(originalText)) {
        const translatedText = translationMap.get(originalText);
        if (translatedText !== undefined) {
          node.nodeValue = translatedText;
        }
      }
    });
  };

  const restoreOriginalText = (): void => {
    textNodes.forEach((node) => {
      const originalText = originalTexts.current.get(node);
      if (originalText !== undefined) {
        node.nodeValue = originalText;
      }
    });
  };

  return { textNodes, replaceNodesText, restoreOriginalText };
}
