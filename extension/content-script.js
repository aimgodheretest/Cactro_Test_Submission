import { getSelectionContext } from "./vendor/selection-helpers.js";

let tooltip = null;

function createTooltip() {
  if (tooltip) return tooltip;

  tooltip = document.createElement("div");
  tooltip.id = "highlight-tooltip";
  tooltip.textContent = "Save Highlight?";
  tooltip.setAttribute("tabindex", "0");
  tooltip.style.display = "none";

  tooltip.addEventListener("click", saveSelection);
  tooltip.addEventListener("keydown", (e) => {
    if (e.key === "Enter") saveSelection();
    if (e.key === "Escape") hideTooltip();
  });

  document.body.appendChild(tooltip);
  return tooltip;
}

function showTooltip(rect) {
  const tip = createTooltip();
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

  tip.style.top = `${rect.top + scrollTop - 10}px`;
  tip.style.left = `${Math.min(
    rect.left + rect.width / 2 + scrollLeft,
    window.innerWidth - 110
  )}px`;
  tip.style.display = "block";
  tip.focus();
}

function hideTooltip() {
  if (tooltip) tooltip.style.display = "none";
}

function saveSelection() {
  const selection = window.getSelection();
  if (!selection.rangeCount || !selection.toString().trim()) return;

  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  const context = getSelectionContext(range);
  const text = selection.toString().trim();

  const highlight = {
    id: crypto.randomUUID(),
    text,
    url: location.href,
    title: document.title,
    createdAt: Date.now(),
    context,
    color: "#ffe58f", // Will be overridden by user default later
  };

  chrome.runtime.sendMessage(
    {
      type: "SAVE_HIGHLIGHT",
      payload: highlight,
    },
    () => {
      hideTooltip();
      selection.removeAllRanges();

      // Show confirmation toast
      showToast("Saved ✓");
    }
  );
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: #4CAF50;
    color: white;
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 14px;
    z-index: 2147483647;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  `;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => document.body.removeChild(toast), 1500);
}

function isInsideExtension(element) {
  const extensionHosts = ["chrome-extension://"];
  while (element) {
    if (element.tagName === "IFRAME" || element.tagName === "WEBVIEW") {
      const src = element.src || "";
      if (extensionHosts.some((host) => src.startsWith(host))) return true;
    }
    element = element.parentElement;
  }
  return false;
}

function handleSelection(e) {
  if (isInsideExtension(e.target)) return;

  const selection = window.getSelection();
  const text = selection.toString().trim();

  chrome.storage.sync.get(["settings"], ({ settings }) => {
    const isEnabled = settings?.enabledTooltip ?? true;
    if (!isEnabled) return;
  });

  if (text && selection.rangeCount > 0) {
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();

    if (rect.width < 5 || rect.height < 5) return;

    setTimeout(() => {
      const newSelection = window.getSelection();
      if (newSelection.toString().trim() === text) {
        showTooltip(rect);
      }
    }, 100);
  }
}

function handleEscape(e) {
  if (e.key === "Escape") hideTooltip();
}

function handleScroll() {
  hideTooltip();
}

// Init
createTooltip();
document.addEventListener("mouseup", handleSelection);
document.addEventListener("keydown", handleEscape);
document.addEventListener("scroll", handleScroll, true);

// Cleanup
window.addEventListener("unload", () => {
  if (tooltip && tooltip.parentNode) {
    tooltip.removeEventListener("click", saveSelection);
    tooltip.parentNode.removeChild(tooltip);
  }
});
