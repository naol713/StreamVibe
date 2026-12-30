import { useState, useMemo } from 'react';
import { movieGenres } from '../data/shows';
import ShowCard from './ShowCard';
import '../App.css';

function MoviesPage({ shows, onShowClick, onPlay, onToggleList, myList }) {
  const [activeGenre, setActiveGenre] = useState('All');

  const movies = useMemo(() => {
    const allMovies = shows.filter((item) => item.type === 'movie');
    if (activeGenre === 'All') return allMovies;
    return allMovies.filter(
      (m) => m.genre === activeGenre || (m.genres && m.genres.includes(activeGenre))
    );
  }, [shows, activeGenre]);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Movies</h1>
        <p className="page-subtitle">Discover our massive collection of movies</p>
      </div>

      <div className="genre-pills" role="tablist" aria-label="Movie genres">
        {movieGenres.map((genre) => (
          <button
            key={genre}
            type="button"
            className={`genre-pill ${activeGenre === genre ? 'active' : ''}`}
            onClick={() => setActiveGenre(genre)}
          >
            {genre}
          </button>
        ))}
      </div>

      {movies.length > 0 ? (
        <div className="media-grid">
          {movies.map((movie) => (
            <ShowCard
              key={movie.id}
              show={movie}
              onClick={onShowClick}
              onPlay={onPlay}
              onToggleList={onToggleList}
              isAdded={myList.some((item) => item.id === movie.id)}
              variant="movie"
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>No movies found in {activeGenre}</h2>
          <p>Try selecting another genre filter above</p>
        </div>
      )}
    </div>
  );
}

export default MoviesPage;
