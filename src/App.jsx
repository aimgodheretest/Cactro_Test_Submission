import React, { useState, useEffect } from "react";
import HighlightItem from "./components/HighlightItem.jsx";
import EmptyState from "./components/EmptyState.jsx";
import SearchBar from "./components/SearchBar.jsx";
import Spinner from "./components/Spinner.jsx";
import {
  getAllHighlights,
  deleteHighlight,
  clearAllHighlights,
  summarizeText,
} from "./lib/storage.js";
import { formatRelativeTime } from "./lib/format.js";

export default function App() {
  const [highlights, setHighlights] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [summarizing, setSummarizing] = useState(false);
  const [summary, setSummary] = useState("");

  useEffect(() => {
    loadHighlights();
  }, []);

  const loadHighlights = async () => {
    try {
      const data = await getAllHighlights();
      setHighlights(data);
      setFiltered(data);
      setLoading(false);
    } catch (err) {
      setError("Failed to load highlights");
      setLoading(false);
    }
  };

  useEffect(() => {
    const filtered = highlights.filter(
      (h) =>
        h.text.toLowerCase().includes(search.toLowerCase()) ||
        new URL(h.url).hostname.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(filtered);
  }, [search, highlights]);

  const handleDelete = async (id) => {
    await deleteHighlight(id);
    setHighlights((prev) => prev.filter((h) => h.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleClearAll = async () => {
    if (!window.confirm("Delete all highlights?")) return;
    await clearAllHighlights();
    setHighlights([]);
    setSelectedIds(new Set());
  };

  const toggleSelect = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleSummarize = async () => {
    if (summarizing) return;
    setSummarizing(true);
    setSummary("");
    setError("");

    try {
      const ids = Array.from(selectedIds);
      const result = await summarizeText({ ids });
      setSummary(result);
    } catch (err) {
      setError(
        err.message.includes("key")
          ? "Please set OpenAI API key in Options"
          : err.message
      );
    } finally {
      setSummarizing(false);
    }
  };

  const clearSummary = () => {
    setSummary("");
    setError("");
  };

  return (
    <div className="popup">
      <header className="header">
        <h1>Highlights</h1>
        <span className="count">{filtered.length} saved</span>
      </header>

      {error && (
        <div className="error toast" onClick={clearSummary}>
          {error}
        </div>
      )}

      {summary && (
        <div className="summary toast" onClick={clearSummary}>
          <strong>Summary:</strong> {summary}
        </div>
      )}

      <SearchBar value={search} onChange={setSearch} />

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          onClear={() => (search ? setSearch("") : null)}
          hasSearch={!!search}
        />
      ) : (
        <div className="list">
          {filtered.map((h) => (
            <HighlightItem
              key={h.id}
              highlight={h}
              onDelete={handleDelete}
              onOpen={() => window.open(h.url, "_blank")}
              onCopy={() => navigator.clipboard.writeText(h.text)}
              selected={selectedIds.has(h.id)}
              onSelect={() => toggleSelect(h.id)}
            />
          ))}
        </div>
      )}

      <footer className="footer">
        {selectedIds.size > 0 && (
          <button onClick={handleSummarize} disabled={summarizing}>
            {summarizing ? "Summarizing..." : `Summarize (${selectedIds.size})`}
          </button>
        )}
        <button className="btn-clear" onClick={handleClearAll}>
          Clear All
        </button>
      </footer>
    </div>
  );
}
