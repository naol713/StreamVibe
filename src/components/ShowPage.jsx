import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  createPosterFallback,
  fetchShowById,
  fetchShowCast,
  formatShowRating,
  getShowBackdrop,
  getShowGenres,
  getShowNetwork,
  getShowPoster,
  getShowSummary,
  getShowYear
} from '../utils/tvmaze';
import '../App.css';

function getInitials(name) {
  return (name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #2b2d3a 0%, #191a22 100%)',
  'linear-gradient(135deg, #3b1c24 0%, #1c1218 100%)',
  'linear-gradient(135deg, #1d2b3a 0%, #121722 100%)',
  'linear-gradient(135deg, #2e2438 0%, #17131e 100%)'
];

function ShowPage({ watchlistIds = [], onToggleList, onPlay }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [show, setShow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  const [cast, setCast] = useState([]);
  const [castLoading, setCastLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setShow(null);

    fetchShowById(id, controller.signal)
      .then((data) => {
        setShow(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load show details. Please try again.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [id, retryKey]);

  useEffect(() => {
    const controller = new AbortController();
    setCastLoading(true);
    setCast([]);

    fetchShowCast(id, controller.signal)
      .then((data) => {
        setCast(Array.isArray(data) ? data.slice(0, 12) : []);
        setCastLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setCast([]);
        setCastLoading(false);
      });

    return () => controller.abort();
  }, [id, retryKey]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  if (loading) {
    return (
      <div className="page-container status-page">
        <div className="status-card">
          <div className="loading-spinner" aria-hidden="true" />
          <p className="status-message">Loading show details from TVMaze...</p>
        </div>
      </div>
    );
  }

  if (error || !show) {
    return (
      <div className="page-container status-page">
        <div className="status-card status-card--error" role="alert">
          <h1 className="status-title">Could not load this show</h1>
          <p className="status-message">{error || 'Show data is unavailable.'}</p>
          <div className="status-actions">
            <button
              type="button"
              className="btn btn-play"
              onClick={() => setRetryKey((prev) => prev + 1)}
            >
              Try Again
            </button>
            <Link to="/" className="btn btn-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const poster = getShowPoster(show);
  const backdrop = getShowBackdrop(show);
  const genres = getShowGenres(show);
  const ratingText = formatShowRating(show);
  const summary = getShowSummary(show);
  const year = getShowYear(show);
  const network = getShowNetwork(show);
  const isAdded = watchlistIds.includes(show.id);

  return (
    <div className="details-page show-page">
      <div className="details-hero">
        <div
          className="details-backdrop"
          style={{ backgroundImage: `url(${backdrop})` }}
        />
        <div className="details-gradient-left" />
        <div className="details-gradient-bottom" />

        <div className="details-hero-inner show-page-hero-inner">
          <div className="show-page-poster-col">
            <img
              src={poster}
              alt={show.name}
              className="show-page-poster"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = createPosterFallback(show.name);
              }}
            />
          </div>

          <div className="show-page-info-col">
            <button type="button" className="details-back-btn" onClick={handleBack}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              <span>Back</span>
            </button>

            <h1 className="details-title">{show.name}</h1>

            <div className="details-rating-line">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span className="details-rating-score">{ratingText}</span>
              {show.rating?.average != null && (
                <span className="details-rating-count">/ 10 on TVMaze</span>
              )}
            </div>

            <div className="details-meta-line">
              <span>{year}</span>
              {show.runtime && (
                <>
                  <span className="meta-dot">•</span>
                  <span>{show.runtime} min</span>
                </>
              )}
              {show.status && (
                <>
                  <span className="meta-dot">•</span>
                  <span>{show.status}</span>
                </>
              )}
              {network && (
                <>
                  <span className="meta-dot">•</span>
                  <span>{network}</span>
                </>
              )}
              {show.language && (
                <>
                  <span className="meta-dot">•</span>
                  <span>{show.language}</span>
                </>
              )}
            </div>

            {genres.length > 0 && (
              <div className="show-page-genres">
                {genres.map((genre) => (
                  <span key={genre} className="show-modal-genre-chip">
                    {genre}
                  </span>
                ))}
              </div>
            )}

            <p className="details-description">{summary}</p>

            <div className="details-actions">
              {onPlay && (
                <button
                  type="button"
                  className="btn btn-play"
                  onClick={() => onPlay({ ...show, useLocalVideo: true })}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="6 4 20 12 6 20 6 4" />
                  </svg>
                  <span>Play</span>
                </button>
              )}

              <button
                type="button"
                className={`btn btn-secondary ${isAdded ? 'added' : ''}`}
                onClick={() => onToggleList(show)}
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

              {show.officialSite && (
                <a
                  href={show.officialSite}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                >
                  Official Site
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <section className="details-tabs-section show-page-cast-section">
        <div className="show-row-title-wrap show-page-section-heading">
          <span className="show-row-accent" aria-hidden="true" />
          <h2 className="show-row-title">Cast</h2>
        </div>

        {castLoading ? (
          <p className="status-message">Loading cast...</p>
        ) : cast.length > 0 ? (
          <div className="cast-strip-grid cast-strip-grid--full">
            {cast.map((entry, index) => {
              const person = entry.person || {};
              const character = entry.character || {};
              const photo = person.image?.medium || character.image?.medium || '';
              return (
                <div
                  key={`${person.id || index}-${character.id || index}`}
                  className="cast-card"
                >
                  {photo ? (
                    <img src={photo} alt={person.name || 'Cast member'} className="cast-avatar-img" />
                  ) : (
                    <div
                      className="cast-avatar"
                      style={{ background: AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length] }}
                    >
                      <span>{getInitials(person.name || '?')}</span>
                    </div>
                  )}
                  <div className="cast-info">
                    <div className="cast-name">{person.name || 'Unknown Actor'}</div>
                    <div className="cast-role">
                      {character.name ? `as ${character.name}` : 'Cast'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="status-message">No cast information available for this show.</p>
        )}
      </section>
    </div>
  );
}

export default ShowPage;
