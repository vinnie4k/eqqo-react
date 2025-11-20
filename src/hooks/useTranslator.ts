"use client";

import { useEffect, useRef, useState } from "react";
import { extractTextNodes, TextNodeGroup } from "../utils/dom-parser";

export interface TranslatorResult {
  textNodes: Text[];
  groups: TextNodeGroup[];
  replaceNodesText: (
    translationMap: Map<string, string>,
    groupTranslationMap?: Map<string, string>
  ) => void;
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
  const [groups, setGroups] = useState<TextNodeGroup[]>([]);
  const originalTexts = useRef(new Map<Text, string>());
  const originalGroups = useRef(new Map<string, TextNodeGroup>());
  const observerRef = useRef<MutationObserver | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const root = rootElement || document.body;

    const updateTextNodes = () => {
      const result = extractTextNodes(root);

      setTextNodes((prevNodes) => {
        const existingNodes = new Set(prevNodes);
        const newNodes = result.textNodes.filter(
          (node) => !existingNodes.has(node)
        );

        newNodes.forEach((node) => {
          if (node.nodeValue) {
            originalTexts.current.set(node, node.nodeValue);
          }
        });

        return result.textNodes;
      });

      setGroups((prevGroups) => {
        const existingGroupIds = new Set(prevGroups.map((g) => g.id));
        const newGroups = result.groups.filter(
          (g) => !existingGroupIds.has(g.id)
        );

        newGroups.forEach((group) => {
          originalGroups.current.set(group.id, {
            ...group,
            textNodes: [...group.textNodes],
          });
        });

        return result.groups;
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

  const replaceNodesText = (
    translationMap: Map<string, string>,
    groupTranslationMap?: Map<string, string>
  ): void => {
    textNodes.forEach((node) => {
      const originalText = originalTexts.current.get(node);
      if (originalText !== undefined && translationMap.has(originalText)) {
        const translatedText = translationMap.get(originalText);
        if (translatedText !== undefined) {
          node.nodeValue = translatedText;
        }
      }
    });

    if (groupTranslationMap) {
      groups.forEach((group) => {
        const translatedText = groupTranslationMap.get(group.combinedText);
        if (translatedText !== undefined) {
          const originalGroup = originalGroups.current.get(group.id);
          if (originalGroup) {
            const originalWords = originalGroup.combinedText
              .trim()
              .split(/\s+/)
              .filter((w) => w.length > 0);
            const translatedWords = translatedText
              .trim()
              .split(/\s+/)
              .filter((w) => w.length > 0);

            if (translatedWords.length === originalWords.length) {
              group.textNodes.forEach((node, index) => {
                if (index < translatedWords.length) {
                  node.nodeValue = translatedWords[index];
                }
              });
            } else if (translatedWords.length > 0) {
              const wordsPerNode = Math.ceil(
                translatedWords.length / group.textNodes.length
              );
              let wordIndex = 0;

              group.textNodes.forEach((node, index) => {
                if (wordIndex < translatedWords.length) {
                  const endIndex = Math.min(
                    wordIndex + wordsPerNode,
                    translatedWords.length
                  );
                  const wordsToAssign = translatedWords.slice(
                    wordIndex,
                    endIndex
                  );
                  node.nodeValue = wordsToAssign.join(" ");
                  wordIndex = endIndex;
                } else {
                  node.nodeValue = "";
                }
              });
            }
          }
        }
      });
    }
  };

  const restoreOriginalText = (): void => {
    textNodes.forEach((node) => {
      const originalText = originalTexts.current.get(node);
      if (originalText !== undefined) {
        node.nodeValue = originalText;
      }
    });

    groups.forEach((group) => {
      const originalGroup = originalGroups.current.get(group.id);
      if (originalGroup) {
        originalGroup.textNodes.forEach((node, index) => {
          if (index < group.textNodes.length) {
            const originalNode = originalGroup.textNodes[index];
            if (originalNode && originalNode.nodeValue) {
              group.textNodes[index].nodeValue = originalNode.nodeValue;
            }
          }
        });
      }
    });
  };

  return { textNodes, groups, replaceNodesText, restoreOriginalText };
}
