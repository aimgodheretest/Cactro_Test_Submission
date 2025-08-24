export async function getAllHighlights() {
  return await chrome.runtime
    .sendMessage({
      type: "GET_HIGHLIGHTS",
    })
    .then((r) => r.data)
    .catch(() => []);
}

export async function deleteHighlight(id) {
  return await chrome.runtime.sendMessage({
    type: "DELETE_HIGHLIGHT",
    payload: { id },
  });
}

export async function clearAllHighlights() {
  return await chrome.runtime.sendMessage({
    type: "CLEAR_ALL",
  });
}

export async function summarizeText(payload) {
  return await chrome.runtime
    .sendMessage({
      type: "SUMMARIZE",
      payload,
    })
    .then((r) => r.data)
    .catch((err) => {
      throw new Error(err.error || "Summarization failed");
    });
}
