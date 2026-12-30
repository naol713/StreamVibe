import { useState, useRef, useEffect } from 'react';
import '../App.css';

function Sidebar({
  currentPage,
  onNavigate,
  userName = 'Naol',
  myListCount = 0,
  isOpen = false,
  onCloseMobile
}) {
  const [expanded, setExpanded] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef(null);

  const isExpanded = expanded || isOpen;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isExpanded) {
      setProfileMenuOpen(false);
    }
  }, [isExpanded]);

  const menuItems = [
    { id: 'home', icon: 'home', label: 'Home' },
    { id: 'movies', icon: 'movies', label: 'Movies' },
    { id: 'tvshows', icon: 'tv', label: 'TV Shows' },
    { id: 'mylist', icon: 'list', label: 'My List' },
    { id: 'settings', icon: 'settings', label: 'Settings' }
  ];

  const renderIcon = (icon, isActive) => {
    switch (icon) {
      case 'home':
        return (
          <svg
            viewBox="0 0 24 24"
            fill={isActive ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth={isActive ? '1.5' : '1.9'}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H14.5v-6h-5v6H4.5A1.5 1.5 0 0 1 3 20v-9.5z" />
          </svg>
        );
      case 'movies':
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2.5" />
            <line x1="7.5" y1="3" x2="7.5" y2="21" />
            <line x1="16.5" y1="3" x2="16.5" y2="21" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="7.5" x2="7.5" y2="7.5" />
            <line x1="3" y1="16.5" x2="7.5" y2="16.5" />
            <line x1="16.5" y1="7.5" x2="21" y2="7.5" />
            <line x1="16.5" y1="16.5" x2="21" y2="16.5" />
          </svg>
        );
      case 'tv':
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2.5" y="7" width="19" height="13.5" rx="2.5" />
            <path d="M8.5 3l3.5 4 3.5-4" />
            <line x1="8" y1="20.5" x2="16" y2="20.5" />
          </svg>
        );
      case 'list':
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 4h12a1 1 0 0 1 1 1v15.5l-7-4.5-7 4.5V5a1 1 0 0 1 1-1z" />
          </svg>
        );
      case 'settings':
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="3.2" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        );
      default:
        return null;
    }
  };

  const handleNavClick = (id) => {
    onNavigate(id);
    if (onCloseMobile) onCloseMobile();
  };

  const initial = (userName || 'N').trim().charAt(0).toUpperCase();

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onCloseMobile} />}
      <aside
        className={`sidebar ${isExpanded ? 'expanded' : ''} ${isOpen ? 'open' : ''}`}
      >
        <div className="sidebar-glow" aria-hidden="true" />

        <div className="sidebar-header">
          <button
            type="button"
            className="sidebar-logo"
            onClick={() => handleNavClick('home')}
            title="StreamVibe Home"
          >
            <span className="logo-mark" aria-hidden="true">
              <svg viewBox="0 0 28 28" fill="none">
                <defs>
                  <linearGradient id="svLogoGrad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ff2d3a" />
                    <stop offset="100%" stopColor="#b80612" />
                  </linearGradient>
                </defs>
                <path
                  d="M5 4.8C5 3.1 6.9 2.1 8.4 3L23.6 12.2C25 13 25 15 23.6 15.8L8.4 25C6.9 25.9 5 24.9 5 23.2V4.8Z"
                  fill="url(#svLogoGrad)"
                />
              </svg>
            </span>
            <span className="logo-wordmark">
              <span className="logo-stream">Stream</span>
              <span className="logo-vibe">Vibe</span>
            </span>
          </button>

          <button
            type="button"
            className={`sidebar-pin-btn ${expanded ? 'pinned' : ''}`}
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
            title={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points={expanded ? '15 18 9 12 15 6' : '9 18 15 12 9 6'} />
            </svg>
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <ul className="sidebar-menu">
            {menuItems.map((item, idx) => {
              const isActive = currentPage === item.id;
              return (
                <li key={item.id} style={{ '--item-index': idx }}>
                  <button
                    type="button"
                    className={`sidebar-item ${isActive ? 'active' : ''}`}
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    title={!isExpanded ? item.label : undefined}
                  >
                    <span className="sidebar-icon">{renderIcon(item.icon, isActive)}</span>
                    <span className="sidebar-label">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer" ref={profileRef}>
          {profileMenuOpen && isExpanded && (
            <div className="profile-popover">
              <div className="profile-popover-header">
                <span className="profile-avatar-sm">{initial}</span>
                <div>
                  <div className="profile-popover-name">{userName}</div>
                  <div className="profile-popover-plan">Premium Ultra HD</div>
                </div>
              </div>
              <button
                type="button"
                className="profile-popover-item"
                onClick={() => {
                  setProfileMenuOpen(false);
                  handleNavClick('mylist');
                }}
              >
                <span>My List</span>
                <span className="profile-badge">{myListCount}</span>
              </button>
              <button
                type="button"
                className="profile-popover-item"
                onClick={() => {
                  setProfileMenuOpen(false);
                  handleNavClick('settings');
                }}
              >
                <span>Account Settings</span>
              </button>
            </div>
          )}

          <button
            type="button"
            className="sidebar-profile-btn"
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            aria-expanded={profileMenuOpen}
            title={!isExpanded ? userName : undefined}
          >
            <span className="profile-avatar">{initial}</span>
            <span className="profile-name">{userName}</span>
            <svg
              className={`profile-chevron ${profileMenuOpen ? 'rotated' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
