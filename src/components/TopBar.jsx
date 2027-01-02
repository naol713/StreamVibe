import { useState, useRef, useEffect } from 'react';
import '../App.css';

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Avengers: Doomsday is now streaming',
    time: '2h ago',
    unread: true,
    showId: 26
  },
  {
    id: 2,
    title: 'Dune: Part Three official trailer',
    time: '1d ago',
    unread: true,
    showId: 27
  },
  {
    id: 3,
    title: 'The Odyssey (2026) — 8.3 ★',
    time: '3d ago',
    unread: false,
    showId: 29
  }
];

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'movies', label: 'Movies' },
  { id: 'tvshows', label: 'TV Shows' },
  { id: 'mylist', label: 'My List' }
];

function TopBar({
  currentPage,
  onNavigate,
  userName = 'Naol',
  myListCount = 0,
  searchQuery,
  onSearchChange,
  onSearchFocus,
  onSearchSubmit,
  onClearSearch,
  theme,
  onToggleTheme,
  isOverHero,
  onSelectNotificationShow
}) {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const inputRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const initial = (userName || 'N').trim().charAt(0).toUpperCase();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleNotifClick = (notif) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, unread: false } : n))
    );
    setNotifOpen(false);
    if (onSelectNotificationShow) {
      onSelectNotificationShow(notif.showId);
    }
  };

  const handleNavClick = (id) => {
    onNavigate(id);
    setMobileNavOpen(false);
    setProfileOpen(false);
  };

  return (
    <header
      className={`topbar ${isOverHero ? 'topbar-overlay' : 'topbar-solid'} ${
        isOverHero && isScrolled ? 'topbar-scrolled' : ''
      }`}
    >
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          aria-expanded={mobileNavOpen}
          aria-label="Toggle navigation menu"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {mobileNavOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>

        <button
          type="button"
          className="topbar-logo"
          onClick={() => handleNavClick('home')}
          title="StreamVibe Home"
        >
          <span className="logo-mark" aria-hidden="true">
            <svg viewBox="0 0 28 28" fill="none">
              <defs>
                <linearGradient id="svTopLogoGrad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ff2d3a" />
                  <stop offset="100%" stopColor="#b80612" />
                </linearGradient>
              </defs>
              <path
                d="M5 4.8C5 3.1 6.9 2.1 8.4 3L23.6 12.2C25 13 25 15 23.6 15.8L8.4 25C6.9 25.9 5 24.9 5 23.2V4.8Z"
                fill="url(#svTopLogoGrad)"
              />
            </svg>
          </span>
          <span className="topbar-wordmark">
            <span className="logo-stream">Stream</span>
            <span className="logo-vibe">Vibe</span>
          </span>
        </button>

        <nav className="topbar-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`topbar-nav-link ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span>{item.label}</span>
                {item.id === 'mylist' && (
                  <span className="topbar-nav-count">{myListCount}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <form
        className="topbar-search-wrap"
        onSubmit={(e) => {
          e.preventDefault();
          if (onSearchSubmit && searchQuery.trim()) {
            onSearchSubmit(searchQuery.trim());
          }
        }}
        role="search"
      >
        <div className="topbar-search">
          <svg
            className="topbar-search-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7.5" />
            <line x1="20.5" y1="20.5" x2="16.4" y2="16.4" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="topbar-search-input"
            placeholder="Search movies, TV shows..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={onSearchFocus}
            aria-label="Search movies and TV shows"
          />
          {searchQuery && (
            <button
              type="button"
              className="topbar-search-clear"
              onClick={() => {
                onClearSearch();
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
          <button type="submit" className="topbar-search-submit">
            Search
          </button>
        </div>
      </form>

      <div className="topbar-actions">
        <div className="notif-wrapper" ref={notifRef}>
          <button
            type="button"
            className="topbar-icon-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
            title="Notifications"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadCount > 0 && <span className="notif-dot" />}
          </button>

          {notifOpen && (
            <div className="notif-popover">
              <div className="notif-header">
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <button type="button" className="notif-mark-read" onClick={handleMarkAllRead}>
                    Mark all read
                  </button>
                )}
              </div>
              <div className="notif-list">
                {notifications.map((n) => (
                  <button
                    type="button"
                    key={n.id}
                    className={`notif-item ${n.unread ? 'unread' : ''}`}
                    onClick={() => handleNotifClick(n)}
                  >
                    <div className="notif-item-title">{n.title}</div>
                    <div className="notif-item-time">{n.time}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="topbar-icon-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
        >
          {theme === 'dark' ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          )}
        </button>

        <div className="topbar-profile-wrap" ref={profileRef}>
          <button
            type="button"
            className="topbar-profile-btn"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-expanded={profileOpen}
            title={userName}
          >
            <span className="profile-avatar">{initial}</span>
            <span className="topbar-profile-name">{userName}</span>
          </button>

          {profileOpen && (
            <div className="topbar-profile-popover">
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
                onClick={() => handleNavClick('mylist')}
              >
                <span>My List</span>
                <span className="profile-badge">{myListCount}</span>
              </button>
              <button
                type="button"
                className="profile-popover-item"
                onClick={() => handleNavClick('settings')}
              >
                <span>Account Settings</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {mobileNavOpen && (
        <nav className="mobile-dropdown-nav" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`mobile-dropdown-link ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span>{item.label}</span>
                {item.id === 'mylist' && (
                  <span className="topbar-nav-count">{myListCount}</span>
                )}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}

export default TopBar;
