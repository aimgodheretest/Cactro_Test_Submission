import { handleStorage } from "./utils/messaging.js";

// Default settings
const DEFAULT_SETTINGS = {
  defaultColor: "#ffe58f",
  enabledTooltip: true,
  openaiApiKey: "",
  model: "gpt-4o-mini",
};

// Initialize storage
chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.sync.get(["settings"]);
  if (!existing.settings) {
    await chrome.storage.sync.set({ settings: DEFAULT_SETTINGS });
  }
});

// Message handler
chrome.runtime.onMessage.addListener(async (request, sender, sendResponse) => {
  const { type, payload } = request;

  try {
    switch (type) {
      case "SAVE_HIGHLIGHT":
        await handleStorage.saveHighlight(payload);
        sendResponse({ success: true });
        break;

      case "GET_HIGHLIGHTS":
        const highlights = await handleStorage.getAll();
        sendResponse({ data: highlights });
        break;

      case "DELETE_HIGHLIGHT":
        await handleStorage.removeHighlight(payload.id);
        sendResponse({ success: true });
        break;

      case "CLEAR_ALL":
        await handleStorage.clearAll();
        sendResponse({ success: true });
        break;

      case "SUMMARIZE":
        const summary = await summarizeText(payload);
        sendResponse({ data: summary });
        break;

      default:
        sendResponse({ error: "Unknown message type" });
    }
  } catch (err) {
    sendResponse({ error: err.message });
  }

  return true; // Keep message channel open for async response
});

// Summarize selected text(s)
async function summarizeText({ ids, text }) {
  const { settings } = await chrome.storage.sync.get(["settings"]);
  const { openaiApiKey } = settings;

  if (!openaiApiKey) throw new Error("OpenAI API key not set");

  let inputText = text;
  if (ids && ids.length > 0) {
    const highlights = await handleStorage.getAll();
    const selected = highlights
      .filter((h) => ids.includes(h.id))
      .map((h) => h.text);
    inputText = selected.join("\n\n");
  }

  // Truncate if too long
  const maxTokens = 128 * 100; // ~32k chars
  const truncated =
    inputText.length > maxTokens ? inputText.slice(0, maxTokens) : inputText;

  const resp = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${openaiApiKey}`,
    },
    body: JSON.stringify({
      model: settings.model || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Summarize the following text in 2–3 concise sentences. Preserve important URLs or references.",
        },
        {
          role: "user",
          content: truncated,
        },
      ],
      max_tokens: 150,
    }),
  });

  if (!resp.ok) {
    const err = await resp.json();
    throw new Error(err.error?.message || "Failed to summarize");
  }

  const data = await resp.json();
  return data.choices[0].message.content.trim();
}
