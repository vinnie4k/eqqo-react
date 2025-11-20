export interface TextNodeGroup {
  id: string;
  textNodes: Text[];
  combinedText: string;
  container: HTMLElement;
}

/**
 * Finds the translate group container for a given element.
 * Returns the element that has data-translate-group attribute, or null if not found.
 */
function findTranslateGroup(element: HTMLElement | null): HTMLElement | null {
  let current: HTMLElement | null = element;
  while (current) {
    if (current.getAttribute("data-translate-group") !== null) {
      return current;
    }
    current = current.parentElement;
  }
  return null;
}

/**
 * Extracts text nodes from a DOM tree using TreeWalker for optimal performance.
 * This function is framework-agnostic and can be used in any JavaScript environment.
 *
 * @param rootNode - The root node from which to extract text nodes
 * @returns An object containing individual text nodes and grouped text nodes
 */
export function extractTextNodes(rootNode: Node): {
  textNodes: Text[];
  groups: TextNodeGroup[];
} {
  const textNodes: Text[] = [];
  const groupMap = new Map<HTMLElement, Text[]>();

  const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, {
    acceptNode(node: Node): number {
      const textNode = node as Text;
      const parent = textNode.parentElement;

      if (!parent) {
        return NodeFilter.FILTER_REJECT;
      }

      const tagName = parent.tagName.toLowerCase();
      if (tagName === "script" || tagName === "style") {
        return NodeFilter.FILTER_REJECT;
      }

      let element: HTMLElement | null = parent;
      while (element) {
        if (element.getAttribute("data-no-translate") === "true") {
          return NodeFilter.FILTER_REJECT;
        }
        element = element.parentElement;
      }

      const nodeValue = textNode.nodeValue;
      if (!nodeValue || /^\s*$/.test(nodeValue)) {
        return NodeFilter.FILTER_REJECT;
      }

      return NodeFilter.FILTER_ACCEPT;
    },
  });

  let currentNode: Node | null;
  while ((currentNode = walker.nextNode())) {
    const textNode = currentNode as Text;
    const groupContainer = findTranslateGroup(textNode.parentElement);

    if (groupContainer) {
      if (!groupMap.has(groupContainer)) {
        groupMap.set(groupContainer, []);
      }
      groupMap.get(groupContainer)!.push(textNode);
    } else {
      textNodes.push(textNode);
    }
  }

  const groups: TextNodeGroup[] = Array.from(groupMap.entries()).map(
    ([container, nodes], index) => {
      const combinedText = nodes
        .map((node) => (node.nodeValue || "").trim())
        .filter((text) => text.length > 0)
        .join(" ")
        .trim();
      return {
        id: container.getAttribute("data-translate-group") || `group-${index}`,
        textNodes: nodes,
        combinedText,
        container,
      };
    }
  );

  return { textNodes, groups };
}
