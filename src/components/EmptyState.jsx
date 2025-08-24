import React from "react";
export default function EmptyState({ onClear, hasSearch }) {
  return (
    <div className="empty-state">
      {" "}
      {hasSearch ? (
        <>
          {" "}
          <p>No highlights match your search.</p>{" "}
          <button onClick={onClear}>Clear search</button>{" "}
        </>
      ) : (
        <>
          {" "}
          <p>No highlights saved yet.</p>{" "}
          <small>Select text on any webpage to save it.</small>{" "}
        </>
      )}{" "}
    </div>
  );
}
