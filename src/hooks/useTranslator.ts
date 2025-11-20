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
  getOriginalGroupTexts: () => string[];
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
  const originalGroupTextValues = useRef(new Map<string, string[]>());
  const originalGroupWordCounts = useRef(new Map<string, number[]>());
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
          const textValues = group.textNodes.map((node) => {
            const nodeValue = node.nodeValue || "";
            if (nodeValue && !originalTexts.current.has(node)) {
              originalTexts.current.set(node, nodeValue);
            }
            return nodeValue;
          });
          originalGroupTextValues.current.set(group.id, textValues);
          originalGroupWordCounts.current.set(
            group.id,
            textValues.map(
              (text) =>
                text
                  .trim()
                  .split(/\s+/)
                  .filter((w) => w.length > 0).length
            )
          );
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
        const originalGroup = originalGroups.current.get(group.id);
        if (!originalGroup) {
          return;
        }
        const translatedText = groupTranslationMap.get(
          originalGroup.combinedText
        );
        if (translatedText !== undefined) {
          const originalWordCounts =
            originalGroupWordCounts.current.get(group.id) || [];
          const totalOriginalWords = originalWordCounts.reduce(
            (sum: number, count: number) => sum + count,
            0
          );
          const translatedWords = translatedText
            .trim()
            .split(/\s+/)
            .filter((w) => w.length > 0);

          if (totalOriginalWords === 0 || translatedWords.length === 0) {
            return;
          }

          let wordIndex = 0;
          const nodeAssignments: number[] = [];
          let totalAssigned = 0;

          group.textNodes.forEach((node, index) => {
            const originalWordCount = originalWordCounts[index] || 0;
            if (originalWordCount === 0) {
              nodeAssignments.push(0);
              return;
            }

            const proportion = originalWordCount / totalOriginalWords;
            const wordsForThisNode = Math.floor(
              proportion * translatedWords.length
            );
            nodeAssignments.push(wordsForThisNode);
            totalAssigned += wordsForThisNode;
          });

          let remainingWords = translatedWords.length - totalAssigned;
          let assignmentIndex = 0;
          while (
            remainingWords > 0 &&
            assignmentIndex < nodeAssignments.length
          ) {
            const originalWordCount =
              originalGroupWordCounts.current.get(group.id)?.[
                assignmentIndex
              ] || 0;
            if (originalWordCount > 0) {
              nodeAssignments[assignmentIndex]++;
              remainingWords--;
            }
            assignmentIndex = (assignmentIndex + 1) % nodeAssignments.length;
          }

          group.textNodes.forEach((node, index) => {
            const wordsToTake = nodeAssignments[index] || 0;
            if (wordsToTake > 0 && wordIndex < translatedWords.length) {
              const endIndex = Math.min(
                wordIndex + wordsToTake,
                translatedWords.length
              );
              const wordsToAssign = translatedWords.slice(wordIndex, endIndex);
              node.nodeValue = wordsToAssign.join(" ");
              wordIndex = endIndex;
            } else {
              node.nodeValue = "";
            }
          });
        }
      });
    }
  };

  const restoreOriginalText = (): void => {
    originalTexts.current.forEach((originalText, node) => {
      if (node.nodeValue !== originalText) {
        node.nodeValue = originalText;
      }
    });
  };

  const getOriginalGroupTexts = (): string[] => {
    return Array.from(
      new Set(
        Array.from(originalGroups.current.values())
          .map((group) => group.combinedText)
          .filter((text): text is string => text !== null && text.length > 0)
      )
    );
  };

  return {
    textNodes,
    groups,
    replaceNodesText,
    restoreOriginalText,
    getOriginalGroupTexts,
  };
}
