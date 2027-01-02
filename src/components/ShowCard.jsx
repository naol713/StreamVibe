import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { formatShowRating } from '../utils/tvmaze';
import '../App.css';

// Ensures only one card plays a hover preview across the whole page at a time
let currentActivePreviewId = null;
const previewListeners = new Set();

function setGlobalActivePreview(id) {
  currentActivePreviewId = id;
  previewListeners.forEach((listener) => listener(id));
}

function createPosterFallback(title) {
  const safeTitle = (title || 'StreamVibe').replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1c1c24"/>
        <stop offset="100%" stop-color="#0d0d12"/>
      </linearGradient>
    </defs>
    <rect width="400" height="600" fill="url(#g)"/>
    <circle cx="200" cy="240" r="52" fill="#e50914" opacity="0.22"/>
    <polygon points="186,218 224,240 186,262" fill="#e50914"/>
    <text x="200" y="340" fill="#ffffff" font-family="Inter, Segoe UI, sans-serif" font-size="24" font-weight="700" text-anchor="middle">${safeTitle.slice(0, 22)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function ShowCard({
  show,
  onClick,
  onPlay,
  isAdded,
  onToggleList,
  variant = 'poster'
}) {
  const [isPreviewActive, setIsPreviewActive] = useState(false);
  const [embedUnavailable, setEmbedUnavailable] = useState(Boolean(show.embedBlocked));
  const hoverTimerRef = useRef(null);
  const iframeRef = useRef(null);

  useEffect(() => {
    setEmbedUnavailable(Boolean(show.embedBlocked));
  }, [show.id, show.embedBlocked]);

  useEffect(() => {
    const onGlobalChange = (activeId) => {
      if (activeId !== show.id) {
        setIsPreviewActive(false);
      }
    };
    previewListeners.add(onGlobalChange);
    return () => {
      previewListeners.delete(onGlobalChange);
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
      }
      if (currentActivePreviewId === show.id) {
        setGlobalActivePreview(null);
      }
    };
  }, [show.id]);

  // Listen for YouTube iframe error events (e.g., 101 / 150 embedding disabled)
  useEffect(() => {
    if (!isPreviewActive || embedUnavailable) return;

    const handleMessage = (event) => {
      if (!event.origin.includes('youtube.com')) return;
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) return;
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data && data.event === 'onError') {
          setEmbedUnavailable(true);
        }
      } catch {
        // Ignore non-JSON postMessage frames
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isPreviewActive, embedUnavailable]);

  const previewSrc = useMemo(() => {
    const base = show.trailerUrl || (show.youtubeId ? `https://www.youtube.com/embed/${show.youtubeId}` : '');
    if (!base) return '';
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}autoplay=1&mute=1&playsinline=1&controls=0&rel=0&modestbranding=1&enablejsapi=1`;
  }, [show.trailerUrl, show.youtubeId]);

  const handleMouseEnter = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setGlobalActivePreview(show.id);
      setIsPreviewActive(true);
    }, 140);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setIsPreviewActive(false);
    if (currentActivePreviewId === show.id) {
      setGlobalActivePreview(null);
    }
  };

  const ratingText = formatShowRating(show);

  const handleCardClick = () => {
    handleMouseLeave();
    if (onClick) {
      onClick(show);
    }
  };

  const handleDetailsClick = (e) => {
    e.stopPropagation();
    handleMouseLeave();
    if (onClick) onClick(show);
  };

  const handleToggleList = (e) => {
    e.stopPropagation();
    onToggleList(show.id);
  };

  const handlePlayBtn = (e) => {
    e.stopPropagation();
    handleMouseLeave();
    if (onPlay) onPlay(show);
  };

  const handleImgError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = createPosterFallback(show.title);
  };

  return (
    <div
      className={`show-card show-card--${variant} ${isPreviewActive ? 'previewing' : ''}`}
      onClick={handleCardClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleCardClick()}
    >
      <div className="show-poster-wrapper">
        <img
          src={show.poster}
          alt={show.title}
          className="show-poster"
          loading="lazy"
          onError={handleImgError}
        />

        <span className="card-genre-badge">{show.genre}</span>

        {isPreviewActive && (
          <div className="card-hover-preview" aria-hidden="true">
            {!embedUnavailable && previewSrc ? (
              <iframe
                ref={iframeRef}
                className="card-preview-iframe"
                src={previewSrc}
                title={`${show.title} trailer preview`}
                allow="autoplay; encrypted-media; picture-in-picture"
                onError={() => setEmbedUnavailable(true)}
              />
            ) : (
              <div
                className="card-preview-fallback"
                style={{ backgroundImage: `url(${show.backdrop || show.poster})` }}
              >
                <span className="card-preview-badge">Preview</span>
              </div>
            )}
          </div>
        )}

        {variant === 'mylist' && (
          <button
            type="button"
            className="card-corner-remove"
            onClick={handleToggleList}
            title="Remove from My List"
            aria-label={`Remove ${show.title} from My List`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}

        {variant === 'search' && (
          <button
            type="button"
            className={`card-corner-action ${isAdded ? 'added' : ''}`}
            onClick={handleToggleList}
            title={isAdded ? 'Remove from My List' : 'Add to My List'}
            aria-label={isAdded ? `Remove ${show.title} from My List` : `Add ${show.title} to My List`}
          >
            {isAdded ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            )}
          </button>
        )}

        {variant !== 'mylist' && (
          <div className="show-card-overlay">
            <div className="card-overlay-left">
              {onPlay && (
                <button
                  type="button"
                  className="card-overlay-play"
                  onClick={handlePlayBtn}
                  title={`Play ${show.title}`}
                  aria-label={`Play ${show.title}`}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="7 4 20 12 7 20 7 4" />
                  </svg>
                </button>
              )}
              {show.isTvMaze ? (
                <Link
                  to={`/show/${show.id}`}
                  className="card-overlay-info"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMouseLeave();
                  }}
                  title={`${show.title} Page`}
                  aria-label={`Open page for ${show.title}`}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="16" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                </Link>
              ) : (
                onClick && (
                  <button
                    type="button"
                    className="card-overlay-info"
                    onClick={handleDetailsClick}
                    title={`${show.title} Details`}
                    aria-label={`View details for ${show.title}`}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                  </button>
                )
              )}
            </div>
            {variant !== 'search' && (
              <button
                type="button"
                className={`card-overlay-add ${isAdded ? 'added' : ''}`}
                onClick={handleToggleList}
                title={isAdded ? 'Remove from Watchlist' : 'Add to Watchlist'}
                aria-label={isAdded ? `Remove ${show.title} from Watchlist` : `Add ${show.title} to Watchlist`}
              >
                {isAdded ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                )}
                <span>{isAdded ? 'Remove' : 'Add'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {variant === 'poster' && (
        <div className="show-card-footer">
          <h3 className="show-card-title">{show.title}</h3>
          <div className="show-card-meta">
            <span className="show-card-year">{show.year}</span>
            <span className="show-card-rating">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span>{ratingText}</span>
            </span>
          </div>
        </div>
      )}

      {variant === 'movie' && (
        <div className="show-card-footer">
          <h3 className="show-card-title">{show.title}</h3>
          <div className="show-card-rating">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span>{show.rating.toFixed(1)}</span>
          </div>
        </div>
      )}

      {variant === 'tv' && (
        <div className="show-card-footer">
          <h3 className="show-card-title">{show.title}</h3>
          <div className="show-card-subtitle">{show.seasons || '1 Season'}</div>
        </div>
      )}

      {variant === 'mylist' && (
        <div className="show-card-footer show-card-footer--center">
          <h3 className="show-card-title">{show.title}</h3>
        </div>
      )}

      {variant === 'search' && (
        <div className="show-card-footer show-card-footer--search">
          <div className="show-card-rating">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span>{show.rating.toFixed(1)}</span>
          </div>
          <h3 className="show-card-title">
            {show.title} <span className="show-card-year">({show.year})</span>
          </h3>
          <button type="button" className="search-card-play-btn" onClick={handlePlayBtn}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
            <span>Play</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default ShowCard;
