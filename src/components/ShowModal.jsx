import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatShowRating } from '../utils/tvmaze';
import '../App.css';

function ShowModal({
  show,
  onClose,
  onPlay,
  onToggleList,
  isAdded,
  onOpenFullDetails,
  isDisabled = false
}) {
  useEffect(() => {
    if (!show) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isDisabled) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [show, onClose, isDisabled]);

  if (!show) return null;

  const genres = show.genres || (show.genre ? [show.genre] : []);
  const durationOrSeasons = show.type === 'tv' ? (show.seasons || show.duration) : show.duration;
  const castList = Array.isArray(show.cast) ? show.cast.slice(0, 5) : [];
  const ratingText = formatShowRating(show);

  return (
    <div
      className="show-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="show-modal-title"
    >
      <div className="show-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="show-modal-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="show-modal-banner">
          <img
            src={show.backdrop || show.poster}
            alt={show.title}
            className="show-modal-image"
          />
          <div className="show-modal-gradient" />

          <div className="show-modal-hero-info">
            <h2 id="show-modal-title" className="show-modal-title">
              {show.title}
            </h2>

            <div className="show-modal-meta">
              <span className="hero-meta-pill">{show.year}</span>
              <span className="hero-meta-rating">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                <span>{ratingText}</span>
              </span>
              {durationOrSeasons && (
                <span className="hero-meta-pill">{durationOrSeasons}</span>
              )}
              <span className="hero-meta-pill">
                {show.type === 'tv' ? 'TV Show' : 'Movie'}
              </span>
            </div>
          </div>
        </div>

        <div className="show-modal-body">
          <div className="show-modal-actions">
            <button
              type="button"
              className="btn btn-play"
              onClick={() => onPlay(show)}
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              <span>Play</span>
            </button>

            <button
              type="button"
              className={`btn btn-secondary ${isAdded ? 'added' : ''}`}
              onClick={() => onToggleList(show.id)}
            >
              {isAdded ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              )}
              <span>{isAdded ? 'Remove' : 'Add to Watchlist'}</span>
            </button>

            {show.isTvMaze ? (
              <Link
                to={`/show/${show.id}`}
                className="btn btn-secondary show-modal-details-btn"
                onClick={onClose}
              >
                <span>Full Details</span>
              </Link>
            ) : (
              onOpenFullDetails && (
                <button
                  type="button"
                  className="btn btn-secondary show-modal-details-btn"
                  onClick={() => onOpenFullDetails(show)}
                >
                  <span>Full Details</span>
                </button>
              )
            )}
          </div>

          <p className="show-modal-description">{show.description}</p>

          <div className="show-modal-extra">
            {genres.length > 0 && (
              <div className="show-modal-detail-row">
                <span className="show-modal-detail-label">Genres:</span>
                <div className="show-modal-genres">
                  {genres.map((g) => (
                    <span key={g} className="show-modal-genre-chip">
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {show.director && (
              <div className="show-modal-detail-row">
                <span className="show-modal-detail-label">
                  {show.type === 'tv' ? 'Creator:' : 'Director:'}
                </span>
                <span className="show-modal-detail-value">{show.director}</span>
              </div>
            )}

            {castList.length > 0 && (
              <div className="show-modal-detail-row">
                <span className="show-modal-detail-label">Cast:</span>
                <span className="show-modal-detail-value">
                  {castList.map((member) => member.name).join(', ')}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShowModal;
