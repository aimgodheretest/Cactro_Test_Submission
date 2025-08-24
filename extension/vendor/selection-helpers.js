export function getSelectionContext(range, maxLength = 120) {
  const root = range.commonAncestorContainer;
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    null,
    false
  );

  let startNode = null;
  let endNode = null;
  let node;

  // Find start/end of context
  while ((node = walker.nextNode())) {
    if (!startNode && range.startContainer.contains(node)) startNode = node;
    if (range.endContainer.contains(node)) endNode = node;
  }

  if (!startNode || !endNode) return "";

  const contextNode =
    startNode === endNode ? startNode : document.createTextNode("");
  const tempRange = document.createRange();
  tempRange.selectNodeContents(startNode.parentElement || startNode);

  const fullText = tempRange.toString();
  const selText = range.toString();
  const selIndex = fullText.indexOf(selText);

  if (selIndex === -1) return selText;

  const before = fullText.slice(Math.max(0, selIndex - maxLength), selIndex);
  const after = fullText.slice(
    selIndex + selText.length,
    selIndex + selText.length + maxLength
  );

  return `${before}...${selText}...${after}`.trim();
}
