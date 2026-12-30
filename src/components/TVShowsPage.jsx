import { useMemo } from 'react';
import ShowCard from './ShowCard';
import '../App.css';

function TVShowsPage({ shows, onShowClick, onPlay, onToggleList, myList }) {
  const tvShows = useMemo(
    () => shows.filter((item) => item.type === 'tv'),
    [shows]
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">TV Shows</h1>
        <p className="page-subtitle">Binge-worthy series, all in one place</p>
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
            variant="tv"
          />
        ))}
      </div>
    </div>
  );
}

export default TVShowsPage;
