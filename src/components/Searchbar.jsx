import React from "react";

export default function Searchbar({ value, onChange }) {
  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Search highlights..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button className="clear" onClick={() => onChange("")}>
          &times;
        </button>
      )}
    </div>
  );
}
