/**
 * Extracts text nodes from a DOM tree using TreeWalker for optimal performance.
 * This function is framework-agnostic and can be used in any JavaScript environment.
 *
 * @param rootNode - The root node from which to extract text nodes
 * @returns An array of Text nodes that contain meaningful text content
 */
export function extractTextNodes(rootNode: Node): Text[] {
  const textNodes: Text[] = [];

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
    textNodes.push(currentNode as Text);
  }

  return textNodes;
}
