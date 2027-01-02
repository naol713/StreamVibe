import { useMemo, useState } from 'react';
import ShowCard from './ShowCard';
import { getShowGenres } from '../utils/tvmaze';
import '../App.css';

function TVShowsPage({
  shows,
  loading = false,
  error = '',
  onRetry,
  onShowClick,
  onPlay,
  onToggleList,
  myList
}) {
  const [activeGenre, setActiveGenre] = useState('All');

  const genres = useMemo(() => {
    const counts = new Map();
    shows.forEach((show) => {
      getShowGenres(show).forEach((g) => {
        counts.set(g, (counts.get(g) || 0) + 1);
      });
    });
    const top = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([name]) => name);
    return ['All', ...top];
  }, [shows]);

  const tvShows = useMemo(() => {
    if (activeGenre === 'All') return shows;
    return shows.filter((item) => getShowGenres(item).includes(activeGenre));
  }, [shows, activeGenre]);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">TV Shows</h1>
        <p className="page-subtitle">Binge-worthy series live from TVMaze, all in one place</p>
      </div>

      {loading ? (
        <div className="status-card">
          <div className="loading-spinner" aria-hidden="true" />
          <p className="status-message">Loading shows from TVMaze...</p>
        </div>
      ) : error ? (
        <div className="status-card status-card--error" role="alert">
          <h2 className="status-title">Could not load TV shows</h2>
          <p className="status-message">{error}</p>
          {onRetry && (
            <button type="button" className="btn btn-play" onClick={onRetry}>
              Try Again
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="genre-pills" role="tablist" aria-label="TV show genres">
            {genres.map((genre) => (
              <button
                key={genre}
                type="button"
                role="tab"
                aria-selected={activeGenre === genre}
                className={`genre-pill ${activeGenre === genre ? 'active' : ''}`}
                onClick={() => setActiveGenre(genre)}
              >
                {genre}
              </button>
            ))}
          </div>

          <div className="media-grid">
            {tvShows.map((tv) => (
              <ShowCard
                key={tv.id}
                show={tv}
                onClick={onShowClick}
                onPlay={onPlay}
                onToggleList={onToggleList}
                isAdded={myList.some((item) => item.id === tv.id)}
                variant={tv.isTvMaze ? 'poster' : 'tv'}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default TVShowsPage;
