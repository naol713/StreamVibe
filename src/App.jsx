import { useState, useEffect, useMemo } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { shows as localShows, allGenres, defaultMyListIds } from './data/shows';
import TopBar from './components/TopBar';
import Hero from './components/Hero';
import ShowRow from './components/ShowRow';
import ShowModal from './components/ShowModal';
import ShowPage from './components/ShowPage';
import MoviesPage from './components/MoviesPage';
import TVShowsPage from './components/TVShowsPage';
import MyListPage from './components/MyListPage';
import MovieDetails from './components/MovieDetails';
import Search from './components/Search';
import SettingsPage from './components/SettingsPage';
import VideoPlayer from './components/VideoPlayer';
import { fetchShows, getShowGenres, searchShows } from './utils/tvmaze';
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

function getRoutePageKey(pathname) {
  if (pathname === '/movies') return 'movies';
  if (pathname === '/tvshows') return 'tvshows';
  if (pathname === '/mylist') return 'mylist';
  if (pathname === '/search') return 'search';
  if (pathname === '/settings') return 'settings';
  return 'home';
}

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const currentPage = getRoutePageKey(location.pathname);

  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedShow, setSelectedShow] = useState(null);
  const [detailsPageShow, setDetailsPageShow] = useState(null);
  const [playingShow, setPlayingShow] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [heroIndex, setHeroIndex] = useState(0);
  const [trendingType, setTrendingType] = useState('movie');
  const [popularType, setPopularType] = useState('movie');

  // Week 3: Live TVMaze shows state
  const [tvShows, setTvShows] = useState([]);
  const [tvLoading, setTvLoading] = useState(true);
  const [tvError, setTvError] = useState('');
  const [tvRetryKey, setTvRetryKey] = useState(0);

  // Week 3: Live TVMaze search state (triggered on submit)
  const [tvSearchTerm, setTvSearchTerm] = useState('');
  const [tvSearchResults, setTvSearchResults] = useState([]);
  const [tvSearchLoading, setTvSearchLoading] = useState(false);
  const [tvSearchError, setTvSearchError] = useState('');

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

  // Week 2: Store unique show IDs in watchlist state; derive full show objects below
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem('streamvibe_mylist');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const ids = parsed
            .map((item) => (typeof item === 'number' ? item : item?.id))
            .filter((id) => typeof id === 'number');
          return [...new Set(ids)];
        }
      }
      return [...new Set(defaultMyListIds)];
    } catch {
      return [...new Set(defaultMyListIds)];
    }
  });

  // Cache full objects for TVMaze shows added from search or /show/:id
  const [tvWatchlistCache, setTvWatchlistCache] = useState(() => {
    try {
      const saved = localStorage.getItem('streamvibe_tvmaze_cache');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const myList = useMemo(
    () =>
      watchlist
        .map(
          (id) =>
            localShows.find((s) => s.id === id) ||
            tvShows.find((s) => s.id === id) ||
            tvWatchlistCache[id]
        )
        .filter(Boolean),
    [watchlist, tvShows, tvWatchlistCache]
  );

  // Fetch live TV shows from TVMaze API
  useEffect(() => {
    const controller = new AbortController();
    setTvLoading(true);
    setTvError('');

    fetchShows(controller.signal)
      .then((data) => {
        setTvShows(data);
        setTvLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setTvError(err.message || 'Failed to load shows from TVMaze. Please try again.');
        setTvLoading(false);
      });

    return () => controller.abort();
  }, [tvRetryKey]);

  // Re-run search effect whenever submitted tvSearchTerm changes
  useEffect(() => {
    const term = tvSearchTerm.trim();
    if (!term) {
      setTvSearchResults([]);
      setTvSearchError('');
      setTvSearchLoading(false);
      return;
    }

    const controller = new AbortController();
    setTvSearchLoading(true);
    setTvSearchError('');

    searchShows(term, controller.signal)
      .then((results) => {
        setTvSearchResults(results);
        setTvSearchLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setTvSearchResults([]);
        setTvSearchError(err.message || 'Search failed. Please try again.');
        setTvSearchLoading(false);
      });

    return () => controller.abort();
  }, [tvSearchTerm]);

  useEffect(() => {
    localStorage.setItem('streamvibe_mylist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('streamvibe_tvmaze_cache', JSON.stringify(tvWatchlistCache));
  }, [tvWatchlistCache]);

  useEffect(() => {
    localStorage.setItem('streamvibe_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('streamvibe_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname, detailsPageShow?.id]);

  const featuredShows = useMemo(() => localShows.filter((s) => s.featured), []);

  const trendingShows = useMemo(() => {
    const base =
      trendingType === 'tv'
        ? localShows.filter((s) => s.type === 'tv' && s.trending)
        : localShows.filter((s) => s.type === 'movie' && s.trending);
    return base.filter((s) => matchesGenre(s, selectedGenre));
  }, [trendingType, selectedGenre]);

  const popularShows = useMemo(() => {
    const base =
      popularType === 'tv'
        ? localShows
            .filter((s) => s.type === 'tv')
            .sort((a, b) => Number(a.trending) - Number(b.trending) || b.rating - a.rating)
        : localShows.filter((s) => s.type === 'movie' && s.popularMovie);
    return base.filter((s) => matchesGenre(s, selectedGenre));
  }, [popularType, selectedGenre]);

  const filteredGenreShows = useMemo(() => {
    if (selectedGenre === 'All') return [];
    return localShows.filter((s) => matchesGenre(s, selectedGenre));
  }, [selectedGenre]);

  const filteredTvMazeShows = useMemo(() => {
    if (selectedGenre === 'All') return tvShows.slice(0, 24);
    return tvShows
      .filter((s) => {
        const g = getShowGenres(s);
        return (
          g.includes(selectedGenre) ||
          (selectedGenre === 'Sci-Fi' && g.includes('Science-Fiction'))
        );
      })
      .slice(0, 24);
  }, [tvShows, selectedGenre]);

  const toggleMyList = (showOrId) => {
    const id = typeof showOrId === 'number' ? showOrId : showOrId?.id;
    if (typeof id !== 'number') return;

    const showObj = typeof showOrId === 'object' ? showOrId : null;
    if (showObj?.isTvMaze) {
      setTvWatchlistCache((prev) => ({ ...prev, [id]: showObj }));
    }

    setWatchlist((prev) => {
      if (prev.includes(id)) {
        return prev.filter((itemId) => itemId !== id);
      }
      return [id, ...prev];
    });
  };

  const resetMyList = () => {
    setWatchlist([...new Set(defaultMyListIds)]);
    setTvWatchlistCache({});
  };

  const handleNavigate = (page) => {
    setSelectedShow(null);
    setDetailsPageShow(null);
    if (page !== 'search') {
      setSearchQuery('');
    }
    const routeMap = {
      home: '/',
      movies: '/movies',
      tvshows: '/tvshows',
      mylist: '/mylist',
      search: '/search',
      settings: '/settings'
    };
    navigate(routeMap[page] || '/');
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
    if (show?.isTvMaze) {
      navigate(`/show/${show.id}`);
      return;
    }
    setDetailsPageShow(show);
  };

  const handleBackFromDetails = () => {
    setDetailsPageShow(null);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setSelectedShow(null);
    setDetailsPageShow(null);
    if (!value.trim()) {
      setTvSearchTerm('');
      setTvSearchResults([]);
      setTvSearchError('');
    }
    if (location.pathname !== '/search' && value.trim()) {
      navigate('/search');
    }
  };

  const handleSearchFocus = () => {
    if (location.pathname !== '/search' && searchQuery.trim()) {
      setSelectedShow(null);
      setDetailsPageShow(null);
      navigate('/search');
    }
  };

  const handleSearchSubmit = (term) => {
    setSelectedShow(null);
    setDetailsPageShow(null);
    setTvSearchTerm(term.trim());
    if (location.pathname !== '/search') {
      navigate('/search');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setTvSearchTerm('');
    setTvSearchResults([]);
    setTvSearchError('');
  };

  const handleSelectNotificationShow = (showId) => {
    const found = localShows.find((s) => s.id === showId);
    if (found) {
      handleOpenFullDetails(found);
    }
  };

  const isOverHero =
    Boolean(detailsPageShow) ||
    location.pathname === '/' ||
    location.pathname.startsWith('/show/');

  return (
    <div className="app-shell">
      <div className="app-main">
        <TopBar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          userName={settings.userName}
          myListCount={myList.length}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onSearchFocus={handleSearchFocus}
          onSearchSubmit={handleSearchSubmit}
          onClearSearch={handleClearSearch}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          isOverHero={isOverHero}
          onSelectNotificationShow={handleSelectNotificationShow}
        />

        <main className="main-content">
          {detailsPageShow ? (
            <MovieDetails
              show={detailsPageShow}
              allShows={localShows}
              onBack={handleBackFromDetails}
              onPlay={setPlayingShow}
              onToggleList={toggleMyList}
              isAdded={watchlist.includes(detailsPageShow.id)}
              onSelectShow={setDetailsPageShow}
              myList={myList}
              isBackgroundPaused={Boolean(playingShow)}
            />
          ) : (
            <Routes>
              <Route
                path="/"
                element={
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
                            <p>
                              Your watchlist is empty. Click &ldquo;Add to Watchlist&rdquo; on any show to save it here.
                            </p>
                          </div>
                        </section>
                      )}

                      {/* Week 3: Live Shows from TVMaze API */}
                      {tvLoading ? (
                        <div className="status-card status-card--compact">
                          <div className="loading-spinner" aria-hidden="true" />
                          <p className="status-message">Loading live shows from TVMaze...</p>
                        </div>
                      ) : tvError ? (
                        <div
                          className="status-card status-card--error status-card--compact"
                          role="alert"
                        >
                          <h3 className="status-title">Could not load TVMaze shows</h3>
                          <p className="status-message">{tvError}</p>
                          <button
                            type="button"
                            className="btn btn-play btn-sm"
                            onClick={() => setTvRetryKey((prev) => prev + 1)}
                          >
                            Try Again
                          </button>
                        </div>
                      ) : (
                        filteredTvMazeShows.length > 0 && (
                          <ShowRow
                            title={
                              selectedGenre === 'All'
                                ? 'Live from TVMaze'
                                : `${selectedGenre} on TVMaze`
                            }
                            shows={filteredTvMazeShows}
                            onShowClick={handleOpenModal}
                            onPlay={setPlayingShow}
                            onToggleList={toggleMyList}
                            myList={myList}
                            onSeeAll={() => handleNavigate('tvshows')}
                            variant="poster"
                          />
                        )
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
                        filteredTvMazeShows.length === 0 &&
                        trendingShows.length === 0 &&
                        popularShows.length === 0 && (
                          <div className="empty-state">
                            <h2>No shows found in {selectedGenre}</h2>
                            <p>Try selecting another genre filter above</p>
                          </div>
                        )}
                    </div>
                  </div>
                }
              />

              <Route
                path="/show/:id"
                element={
                  <ShowPage
                    watchlistIds={watchlist}
                    onToggleList={toggleMyList}
                    onPlay={setPlayingShow}
                  />
                }
              />

              <Route
                path="/movies"
                element={
                  <MoviesPage
                    shows={localShows}
                    onShowClick={handleOpenModal}
                    onPlay={setPlayingShow}
                    onToggleList={toggleMyList}
                    myList={myList}
                  />
                }
              />

              <Route
                path="/tvshows"
                element={
                  <TVShowsPage
                    shows={tvShows}
                    loading={tvLoading}
                    error={tvError}
                    onRetry={() => setTvRetryKey((prev) => prev + 1)}
                    onShowClick={handleOpenModal}
                    onPlay={setPlayingShow}
                    onToggleList={toggleMyList}
                    myList={myList}
                  />
                }
              />

              <Route
                path="/mylist"
                element={
                  <MyListPage
                    myList={myList}
                    onShowClick={handleOpenModal}
                    onPlay={setPlayingShow}
                    onToggleList={toggleMyList}
                    onBrowse={() => handleNavigate('home')}
                  />
                }
              />

              <Route
                path="/search"
                element={
                  <Search
                    shows={localShows}
                    searchQuery={searchQuery}
                    tvSearchTerm={tvSearchTerm}
                    tvSearchResults={tvSearchResults}
                    tvSearchLoading={tvSearchLoading}
                    tvSearchError={tvSearchError}
                    onClearTvSearch={handleClearSearch}
                    onShowClick={handleOpenModal}
                    onPlay={setPlayingShow}
                    onToggleList={toggleMyList}
                    myList={myList}
                  />
                }
              />

              <Route
                path="/settings"
                element={
                  <SettingsPage
                    settings={settings}
                    onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
                    theme={theme}
                    onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                    myListCount={myList.length}
                    onResetMyList={resetMyList}
                  />
                }
              />

              <Route
                path="*"
                element={
                  <div className="page-container status-page">
                    <div className="status-card">
                      <h1 className="status-title">Page not found</h1>
                      <p className="status-message">The page you are looking for does not exist.</p>
                      <Link to="/" className="btn btn-play">
                        Back to Home
                      </Link>
                    </div>
                  </div>
                }
              />
            </Routes>
          )}
        </main>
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
