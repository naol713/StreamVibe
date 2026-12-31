import { useState, useEffect, useMemo } from 'react';
import { shows, allGenres, defaultMyListIds } from './data/shows';
import TopBar from './components/TopBar';
import Hero from './components/Hero';
import ShowRow from './components/ShowRow';
import ShowModal from './components/ShowModal';
import MoviesPage from './components/MoviesPage';
import TVShowsPage from './components/TVShowsPage';
import MyListPage from './components/MyListPage';
import MovieDetails from './components/MovieDetails';
import Search from './components/Search';
import SettingsPage from './components/SettingsPage';
import VideoPlayer from './components/VideoPlayer';
import './App.css';

const HOME_GENRES = allGenres.map((genre) => (genre === 'All Genres' ? 'All' : genre));

function matchesGenre(show, genre) {
  if (!genre || genre === 'All') return true;
  return show.genre === genre || (Array.isArray(show.genres) && show.genres.includes(genre));
}

const DEFAULT_SETTINGS = {
  userName: 'Naol',
  autoPlayCarousel: true,
  quality: '4K Ultra HD'
};

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [previousPage, setPreviousPage] = useState('home');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedShow, setSelectedShow] = useState(null);
  const [detailsPageShow, setDetailsPageShow] = useState(null);
  const [playingShow, setPlayingShow] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [heroIndex, setHeroIndex] = useState(0);
  const [trendingType, setTrendingType] = useState('movie');
  const [popularType, setPopularType] = useState('movie');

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

  // Store only unique show IDs in watchlist state; derive full show objects below
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem('streamvibe_mylist');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const ids = parsed
            .map((item) => (typeof item === 'number' ? item : item?.id))
            .filter((id) => typeof id === 'number' && shows.some((s) => s.id === id));
          return [...new Set(ids)];
        }
      }
      return [...new Set(defaultMyListIds)];
    } catch {
      return [...new Set(defaultMyListIds)];
    }
  });

  const myList = useMemo(
    () => watchlist.map((id) => shows.find((s) => s.id === id)).filter(Boolean),
    [watchlist]
  );

  useEffect(() => {
    localStorage.setItem('streamvibe_mylist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('streamvibe_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('streamvibe_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage, detailsPageShow?.id]);

  const featuredShows = useMemo(() => shows.filter((s) => s.featured), []);
  const trendingShows = useMemo(() => {
    const base =
      trendingType === 'tv'
        ? shows.filter((s) => s.type === 'tv' && s.trending)
        : shows.filter((s) => s.type === 'movie' && s.trending);
    return base.filter((s) => matchesGenre(s, selectedGenre));
  }, [trendingType, selectedGenre]);

  const popularShows = useMemo(() => {
    const base =
      popularType === 'tv'
        ? shows
            .filter((s) => s.type === 'tv')
            .sort((a, b) => Number(a.trending) - Number(b.trending) || b.rating - a.rating)
        : shows.filter((s) => s.type === 'movie' && s.popularMovie);
    return base.filter((s) => matchesGenre(s, selectedGenre));
  }, [popularType, selectedGenre]);

  const filteredGenreShows = useMemo(() => {
    if (selectedGenre === 'All') return [];
    return shows.filter((s) => matchesGenre(s, selectedGenre));
  }, [selectedGenre]);

  const toggleMyList = (showId) => {
    setWatchlist((prev) => {
      if (prev.includes(showId)) {
        return prev.filter((id) => id !== showId);
      }
      return shows.some((s) => s.id === showId) ? [showId, ...prev] : prev;
    });
  };

  const resetMyList = () => {
    setWatchlist([...new Set(defaultMyListIds)]);
  };

  const handleNavigate = (page) => {
    setSelectedShow(null);
    setDetailsPageShow(null);
    setCurrentPage(page);
    if (page !== 'search') {
      setSearchQuery('');
    }
    window.scrollTo(0, 0);
  };

  const handleOpenModal = (show) => {
    setSelectedShow(show);
  };

  const handleCloseModal = () => {
    setSelectedShow(null);
  };

  const handleOpenFullDetails = (show) => {
    setSelectedShow(null);
    if (!detailsPageShow) {
      setPreviousPage(currentPage);
    }
    setDetailsPageShow(show);
  };

  const handleBackFromDetails = () => {
    setDetailsPageShow(null);
    setCurrentPage(previousPage || 'home');
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setSelectedShow(null);
    setDetailsPageShow(null);
    if (currentPage !== 'search') {
      setPreviousPage(currentPage);
      setCurrentPage('search');
    }
  };

  const handleSearchFocus = () => {
    if (currentPage !== 'search' && searchQuery.trim()) {
      setSelectedShow(null);
      setDetailsPageShow(null);
      setCurrentPage('search');
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleSelectNotificationShow = (showId) => {
    const found = shows.find((s) => s.id === showId);
    if (found) {
      handleOpenFullDetails(found);
    }
  };

  const isOverHero = Boolean(detailsPageShow) || currentPage === 'home';

  const renderMainContent = () => {
    if (detailsPageShow) {
      return (
        <MovieDetails
          show={detailsPageShow}
          allShows={shows}
          onBack={handleBackFromDetails}
          onPlay={setPlayingShow}
          onToggleList={toggleMyList}
          isAdded={watchlist.includes(detailsPageShow.id)}
          onSelectShow={setDetailsPageShow}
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
              onOpenDetails={handleOpenFullDetails}
              myList={myList}
              autoPlayCarousel={settings.autoPlayCarousel}
              isBackgroundPaused={Boolean(playingShow)}
            />
            <div className="home-rows">
              <div className="home-genre-bar" role="tablist" aria-label="Filter shows by genre">
                {HOME_GENRES.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    role="tab"
                    aria-selected={selectedGenre === genre}
                    className={`genre-pill ${selectedGenre === genre ? 'active' : ''}`}
                    onClick={() => setSelectedGenre(genre)}
                  >
                    {genre}
                  </button>
                ))}
              </div>

              {myList.length > 0 ? (
                <ShowRow
                  title="My Watchlist"
                  shows={myList}
                  onShowClick={handleOpenModal}
                  onPlay={setPlayingShow}
                  onToggleList={toggleMyList}
                  myList={myList}
                  onSeeAll={() => handleNavigate('mylist')}
                  variant="poster"
                />
              ) : (
                <section className="show-row">
                  <div className="show-row-header">
                    <div className="show-row-heading-left">
                      <div className="show-row-title-wrap">
                        <span className="show-row-accent" aria-hidden="true" />
                        <h2 className="show-row-title">My Watchlist</h2>
                      </div>
                    </div>
                  </div>
                  <div className="watchlist-empty-banner">
                    <p>Your watchlist is empty. Click &ldquo;Add to Watchlist&rdquo; on any show to save it here.</p>
                  </div>
                </section>
              )}

              {selectedGenre !== 'All' && (
                <ShowRow
                  title={`${selectedGenre} Picks`}
                  shows={filteredGenreShows}
                  onShowClick={handleOpenModal}
                  onPlay={setPlayingShow}
                  onToggleList={toggleMyList}
                  myList={myList}
                  variant="poster"
                />
              )}

              <ShowRow
                title="Trending Now"
                shows={trendingShows}
                onShowClick={handleOpenModal}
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
                onShowClick={handleOpenModal}
                onPlay={setPlayingShow}
                onToggleList={toggleMyList}
                myList={myList}
                mediaFilter={popularType}
                onMediaFilterChange={setPopularType}
                onSeeAll={() => handleNavigate(popularType === 'tv' ? 'tvshows' : 'movies')}
                variant="poster"
              />

              {selectedGenre !== 'All' &&
                filteredGenreShows.length === 0 &&
                trendingShows.length === 0 &&
                popularShows.length === 0 && (
                  <div className="empty-state">
                    <h2>No shows found in {selectedGenre}</h2>
                    <p>Try selecting another genre filter above</p>
                  </div>
                )}
            </div>
          </div>
        );

      case 'movies':
        return (
          <MoviesPage
            shows={shows}
            onShowClick={handleOpenModal}
            onPlay={setPlayingShow}
            onToggleList={toggleMyList}
            myList={myList}
          />
        );

      case 'tvshows':
        return (
          <TVShowsPage
            shows={shows}
            onShowClick={handleOpenModal}
            onPlay={setPlayingShow}
            onToggleList={toggleMyList}
            myList={myList}
          />
        );

      case 'mylist':
        return (
          <MyListPage
            myList={myList}
            onShowClick={handleOpenModal}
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
            onShowClick={handleOpenModal}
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
      <div className="app-main">
        <TopBar
          currentPage={detailsPageShow ? previousPage : currentPage}
          onNavigate={handleNavigate}
          userName={settings.userName}
          myListCount={watchlist.length}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onSearchFocus={handleSearchFocus}
          onClearSearch={handleClearSearch}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          isOverHero={isOverHero}
          onSelectNotificationShow={handleSelectNotificationShow}
        />

        <main className="main-content">{renderMainContent()}</main>
      </div>

      {selectedShow && (
        <ShowModal
          show={selectedShow}
          onClose={handleCloseModal}
          onPlay={setPlayingShow}
          onToggleList={toggleMyList}
          isAdded={watchlist.includes(selectedShow.id)}
          onOpenFullDetails={handleOpenFullDetails}
          isDisabled={Boolean(playingShow)}
        />
      )}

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
