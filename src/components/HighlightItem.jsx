import React from "react";
import { formatRelativeTime } from "../lib/format.js";

export default function HighlightItem({
  highlight,
  onDelete,
  onOpen,
  onCopy,
  selected,
  onSelect,
}) {
  const { text, url, title, createdAt, color } = highlight;
  const hostname = new URL(url).hostname;

  return (
    <div
      className={`highlight-item ${selected ? "selected" : ""}`}
      style={{ borderLeft: `4px solid ${color}` }}
    >
      <div className="checkbox">
        <input
          type="checkbox"
          checked={selected}
          onChange={onSelect}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
      <div className="content" onClick={onOpen}>
        <div className="meta">
          <span className="site">{hostname}</span>
          <span className="time">{formatRelativeTime(createdAt)}</span>
        </div>
        <p className="text" title={text}>
          {text}
        </p>
        {title && <div className="title">{title}</div>}
      </div>
      <div className="actions">
        <button onClick={onCopy} title="Copy text">
          📋
        </button>
        <button onClick={() => onDelete(highlight.id)} title="Delete">
          🗑️
        </button>
      </div>
    </div>
  );
}
