import { useState } from 'react';
import '../App.css';

function SettingsPage({
  settings,
  onUpdateSettings,
  theme,
  onToggleTheme,
  myListCount,
  onResetMyList
}) {
  const [nameInput, setNameInput] = useState(settings.userName || 'Naol');
  const [savedToast, setSavedToast] = useState('');

  const handleSaveName = (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || 'Naol';
    setNameInput(cleaned);
    onUpdateSettings({ userName: cleaned });
    setSavedToast('Profile updated');
    setTimeout(() => setSavedToast(''), 2500);
  };

  return (
    <div className="page-container settings-page">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your profile, playback, and appearance preferences</p>
      </div>

      {savedToast && <div className="settings-toast">{savedToast}</div>}

      <div className="settings-grid">
        <section className="settings-card">
          <h2 className="settings-card-title">Profile</h2>
          <form className="settings-form" onSubmit={handleSaveName}>
            <div className="settings-field">
              <label htmlFor="profile-name-input" className="filter-label">
                Display Name
              </label>
              <div className="settings-input-row">
                <input
                  id="profile-name-input"
                  type="text"
                  className="settings-input"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={24}
                />
                <button type="submit" className="btn btn-play btn-sm">
                  Save
                </button>
              </div>
            </div>
          </form>
        </section>

        <section className="settings-card">
          <h2 className="settings-card-title">Playback &amp; Quality</h2>
          <div className="settings-option-row">
            <div>
              <div className="settings-option-label">Featured Carousel Autoplay</div>
              <div className="settings-option-desc">Automatically rotate featured titles on Home</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoPlayCarousel}
              className={`toggle-switch ${settings.autoPlayCarousel ? 'on' : ''}`}
              onClick={() => onUpdateSettings({ autoPlayCarousel: !settings.autoPlayCarousel })}
            >
              <span className="toggle-thumb" />
            </button>
          </div>

          <div className="settings-option-row">
            <div>
              <div className="settings-option-label">Streaming Quality</div>
              <div className="settings-option-desc">Preferred resolution when playing trailers</div>
            </div>
            <select
              className="filter-select settings-select"
              value={settings.quality}
              onChange={(e) => onUpdateSettings({ quality: e.target.value })}
            >
              <option value="4K Ultra HD">4K Ultra HD</option>
              <option value="1080p Full HD">1080p Full HD</option>
              <option value="720p HD">720p HD</option>
              <option value="Auto">Auto</option>
            </select>
          </div>
        </section>

        <section className="settings-card">
          <h2 className="settings-card-title">Appearance</h2>
          <div className="settings-option-row">
            <div>
              <div className="settings-option-label">Dark Mode</div>
              <div className="settings-option-desc">Cinematic dark interface (recommended)</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={theme === 'dark'}
              className={`toggle-switch ${theme === 'dark' ? 'on' : ''}`}
              onClick={onToggleTheme}
            >
              <span className="toggle-thumb" />
            </button>
          </div>
        </section>

        <section className="settings-card">
          <h2 className="settings-card-title">Library Data</h2>
          <div className="settings-option-row">
            <div>
              <div className="settings-option-label">My List ({myListCount} saved)</div>
              <div className="settings-option-desc">Restore your saved list to the default starter titles</div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                onResetMyList();
                setSavedToast('My List restored to defaults');
                setTimeout(() => setSavedToast(''), 2500);
              }}
            >
              Restore Defaults
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default SettingsPage;
