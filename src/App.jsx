import { useState, useEffect, useMemo } from 'react';
import { shows, defaultMyListIds } from './data/shows';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Hero from './components/Hero';
import ShowRow from './components/ShowRow';
import MoviesPage from './components/MoviesPage';
import TVShowsPage from './components/TVShowsPage';
import MyListPage from './components/MyListPage';
import MovieDetails from './components/MovieDetails';
import Search from './components/Search';
import SettingsPage from './components/SettingsPage';
import VideoPlayer from './components/VideoPlayer';
import './App.css';

const DEFAULT_SETTINGS = {
  userName: 'Naol',
  autoPlayCarousel: true,
  quality: '4K Ultra HD'
};

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [previousPage, setPreviousPage] = useState('home');
  const [selectedShow, setSelectedShow] = useState(null);
  const [playingShow, setPlayingShow] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [heroIndex, setHeroIndex] = useState(0);
  const [trendingType, setTrendingType] = useState('movie');
  const [popularType, setPopularType] = useState('movie');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('streamvibe_theme') || 'dark';
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('streamvibe_settings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [myList, setMyList] = useState(() => {
    try {
      const saved = localStorage.getItem('streamvibe_mylist');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed
            .map((item) => shows.find((s) => s.id === (typeof item === 'number' ? item : item?.id)))
            .filter(Boolean);
        }
      }
      return shows.filter((s) => defaultMyListIds.includes(s.id));
    } catch {
      return shows.filter((s) => defaultMyListIds.includes(s.id));
    }
  });

  useEffect(() => {
    localStorage.setItem('streamvibe_mylist', JSON.stringify(myList));
  }, [myList]);

  useEffect(() => {
    localStorage.setItem('streamvibe_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('streamvibe_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage, selectedShow?.id]);

  const featuredShows = useMemo(() => shows.filter((s) => s.featured), []);
  const trendingShows = useMemo(() => {
    if (trendingType === 'tv') {
      return shows.filter((s) => s.type === 'tv' && s.trending);
    }
    return shows.filter((s) => s.type === 'movie' && s.trending);
  }, [trendingType]);

  const popularShows = useMemo(() => {
    if (popularType === 'tv') {
      return shows
        .filter((s) => s.type === 'tv')
        .sort((a, b) => Number(a.trending) - Number(b.trending) || b.rating - a.rating);
    }
    return shows.filter((s) => s.type === 'movie' && s.popularMovie);
  }, [popularType]);

  const toggleMyList = (showId) => {
    setMyList((prev) => {
      const exists = prev.some((item) => item.id === showId);
      if (exists) {
        return prev.filter((item) => item.id !== showId);
      }
      const found = shows.find((s) => s.id === showId);
      return found ? [found, ...prev] : prev;
    });
  };

  const resetMyList = () => {
    setMyList(shows.filter((s) => defaultMyListIds.includes(s.id)));
  };

  const handleNavigate = (page) => {
    setSelectedShow(null);
    setCurrentPage(page);
    if (page !== 'search') {
      setSearchQuery('');
    }
    window.scrollTo(0, 0);
  };

  const handleOpenDetails = (show) => {
    if (!selectedShow) {
      setPreviousPage(currentPage);
    }
    setSelectedShow(show);
  };

  const handleBackFromDetails = () => {
    setSelectedShow(null);
    setCurrentPage(previousPage || 'home');
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setSelectedShow(null);
    if (currentPage !== 'search') {
      setPreviousPage(currentPage);
      setCurrentPage('search');
    }
  };

  const handleSearchFocus = () => {
    if (currentPage !== 'search' && searchQuery.trim()) {
      setSelectedShow(null);
      setCurrentPage('search');
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleSelectNotificationShow = (showId) => {
    const found = shows.find((s) => s.id === showId);
    if (found) {
      handleOpenDetails(found);
    }
  };

  const isOverHero = Boolean(selectedShow) || currentPage === 'home';

  const renderMainContent = () => {
    if (selectedShow) {
      return (
        <MovieDetails
          show={selectedShow}
          allShows={shows}
          onBack={handleBackFromDetails}
          onPlay={setPlayingShow}
          onToggleList={toggleMyList}
          isAdded={myList.some((item) => item.id === selectedShow.id)}
          onSelectShow={setSelectedShow}
          myList={myList}
          isBackgroundPaused={Boolean(playingShow)}
        />
      );
    }

    switch (currentPage) {
      case 'home':
        return (
          <div className="home-view">
            <Hero
              featuredShows={featuredShows}
              activeIndex={heroIndex}
              onSelectIndex={setHeroIndex}
              onPlay={setPlayingShow}
              onToggleList={toggleMyList}
              onOpenDetails={handleOpenDetails}
              myList={myList}
              autoPlayCarousel={settings.autoPlayCarousel}
              isBackgroundPaused={Boolean(playingShow)}
            />
            <div className="home-rows">
              <ShowRow
                title="Trending Now"
                shows={trendingShows}
                onShowClick={handleOpenDetails}
                onPlay={setPlayingShow}
                onToggleList={toggleMyList}
                myList={myList}
                mediaFilter={trendingType}
                onMediaFilterChange={setTrendingType}
                onSeeAll={() => handleNavigate(trendingType === 'tv' ? 'tvshows' : 'movies')}
                variant="poster"
              />
              <ShowRow
                title={popularType === 'tv' ? 'Popular TV Shows' : 'Popular Movies'}
                shows={popularShows}
                onShowClick={handleOpenDetails}
                onPlay={setPlayingShow}
                onToggleList={toggleMyList}
                myList={myList}
                mediaFilter={popularType}
                onMediaFilterChange={setPopularType}
                onSeeAll={() => handleNavigate(popularType === 'tv' ? 'tvshows' : 'movies')}
                variant="poster"
              />
            </div>
          </div>
        );

      case 'movies':
        return (
          <MoviesPage
            shows={shows}
            onShowClick={handleOpenDetails}
            onPlay={setPlayingShow}
            onToggleList={toggleMyList}
            myList={myList}
          />
        );

      case 'tvshows':
        return (
          <TVShowsPage
            shows={shows}
            onShowClick={handleOpenDetails}
            onPlay={setPlayingShow}
            onToggleList={toggleMyList}
            myList={myList}
          />
        );

      case 'mylist':
        return (
          <MyListPage
            myList={myList}
            onShowClick={handleOpenDetails}
            onPlay={setPlayingShow}
            onToggleList={toggleMyList}
            onBrowse={() => handleNavigate('home')}
          />
        );

      case 'search':
        return (
          <Search
            shows={shows}
            searchQuery={searchQuery}
            onShowClick={handleOpenDetails}
            onPlay={setPlayingShow}
            onToggleList={toggleMyList}
            myList={myList}
          />
        );

      case 'settings':
        return (
          <SettingsPage
            settings={settings}
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            theme={theme}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            myListCount={myList.length}
            onResetMyList={resetMyList}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        currentPage={selectedShow ? previousPage : currentPage}
        onNavigate={handleNavigate}
        userName={settings.userName}
        myListCount={myList.length}
        isOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="app-main">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onSearchFocus={handleSearchFocus}
          onClearSearch={handleClearSearch}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          isOverHero={isOverHero}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectNotificationShow={handleSelectNotificationShow}
        />

        <main className="main-content">{renderMainContent()}</main>
      </div>

      {playingShow && (
        <VideoPlayer
          show={playingShow}
          quality={settings.quality}
          onClose={() => setPlayingShow(null)}
        />
      )}
    </div>
  );
}

export default App;
