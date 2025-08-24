export const handleStorage = {
  async getAll() {
    const result = await chrome.storage.local.get(["highlights"]);
    return result.highlights || [];
  },

  async saveHighlight(highlight) {
    const highlights = (await this.getAll()) || [];
    highlights.unshift(highlight);
    await chrome.storage.local.set({ highlights });
  },

  async removeHighlight(id) {
    const highlights = (await this.getAll()).filter((h) => h.id !== id);
    await chrome.storage.local.set({ highlights });
  },

  async clearAll() {
    await chrome.storage.local.remove("highlights");
  },
};
