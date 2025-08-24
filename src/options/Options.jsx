import React, { useState, useEffect } from "react";

const DEFAULT_SETTINGS = {
  defaultColor: "#ffe58f",
  enabledTooltip: true,
  openaiApiKey: "",
  model: "gpt-4o-mini",
};

export default function Options() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const result = await chrome.storage.sync.get(["settings"]);
    setSettings(result.settings || DEFAULT_SETTINGS);
  };

  const saveSettings = async () => {
    await chrome.storage.sync.set({ settings });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="options">
      <h1>Highlight Saver Settings</h1>

      <div className="field">
        <label>
          OpenAI API Key
          <input
            type="password"
            value={settings.openaiApiKey}
            onChange={(e) => handleChange("openaiApiKey", e.target.value)}
            placeholder="sk-..."
          />
        </label>
      </div>

      <div className="field">
        <label>
          Default Highlight Color
          <input
            type="color"
            value={settings.defaultColor}
            onChange={(e) => handleChange("defaultColor", e.target.value)}
          />
          <span>{settings.defaultColor}</span>
        </label>
      </div>

      <div className="field">
        <label>
          <input
            type="checkbox"
            checked={settings.enabledTooltip}
            onChange={(e) => handleChange("enabledTooltip", e.target.checked)}
          />
          Show "Save Highlight?" tooltip on selection
        </label>
      </div>

      <div className="field">
        <label>
          Model
          <select
            value={settings.model}
            onChange={(e) => handleChange("model", e.target.value)}
          >
            <option value="gpt-4o-mini">gpt-4o-mini</option>
            <option value="gpt-4o">gpt-4o</option>
          </select>
        </label>
      </div>

      <button onClick={saveSettings}>Save Settings</button>
      {saved && <span className="saved">Saved!</span>}
    </div>
  );
}
