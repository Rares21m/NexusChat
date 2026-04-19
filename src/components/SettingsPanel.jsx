import { useState, useEffect } from 'react';
import { getApiKey, setApiKey, getTheme, setTheme, clearAllData } from '../utils/storage';

export default function SettingsPanel({ onClose, onApiKeyChange, onThemeChange, onClearAll }) {
  const [key, setKey] = useState(getApiKey());
  const [currentTheme, setCurrentTheme] = useState(getTheme());

  useEffect(() => {
    const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleApiKeySave = (value) => {
    setKey(value);
    setApiKey(value);
    onApiKeyChange(value);
  };

  const handleThemeChange = (theme) => {
    setCurrentTheme(theme);
    setTheme(theme);
    onThemeChange(theme);
  };

  const handleClearAll = () => {
    if (confirm('Are you sure? This will delete all conversations and settings.')) {
      clearAllData();
      onClearAll();
      onClose();
    }
  };

  return (
    <div className="settings-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="settings-panel">
        <div className="settings-header">
          <h3>⚙️ Settings</h3>
          <button className="settings-close" onClick={onClose}>✕</button>
        </div>
        <div className="settings-body">
          <div className="settings-group">
            <label>OpenAI API Key</label>
            <input
              type="password"
              value={key}
              onChange={(e) => handleApiKeySave(e.target.value)}
              placeholder="sk-..."
            />
            <div className="hint">
              Your key is stored locally and never sent to third parties.
              Get one at <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener"
                style={{ color: 'var(--accent-light)' }}>platform.openai.com</a>
            </div>
          </div>

          <div className="settings-group">
            <label>Theme</label>
            <div className="theme-options">
              <button
                className={`theme-option ${currentTheme === 'dark' ? 'active' : ''}`}
                onClick={() => handleThemeChange('dark')}
              >
                🌙 Dark
              </button>
              <button
                className={`theme-option ${currentTheme === 'light' ? 'active' : ''}`}
                onClick={() => handleThemeChange('light')}
              >
                ☀️ Light
              </button>
            </div>
          </div>

          <div className="settings-group">
            <label>Data</label>
            <button className="danger-btn" onClick={handleClearAll}>
              🗑️ Clear all conversations & settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
