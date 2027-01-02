import { useState, useMemo, useEffect, useRef } from 'react';
import ShowCard from './ShowCard';
import { fetchPersonImage } from '../utils/tvmaze';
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

function CastMemberCard({ member, index }) {
  const [imgUrl, setImgUrl] = useState(member.image || '');
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (member.image) {
      setImgUrl(member.image);
      setImgFailed(false);
      return undefined;
    }

    const controller = new AbortController();
    setImgUrl('');
    setImgFailed(false);

    fetchPersonImage(member.name, controller.signal)
      .then((url) => {
        if (url) setImgUrl(url);
      })
      .catch(() => {});

    return () => controller.abort();
  }, [member.name, member.image]);

  return (
    <div className="cast-card">
      {imgUrl && !imgFailed ? (
        <img
          src={imgUrl}
          alt={member.name}
          className="cast-avatar-img"
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div
          className="cast-avatar"
          style={{ background: AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length] }}
        >
          <span>{getInitials(member.name)}</span>
        </div>
      )}
      <div className="cast-info">
        <div className="cast-name">{member.name}</div>
        <div className="cast-role">{member.role}</div>
      </div>
    </div>
  );
}

function MovieDetails({
  show,
  allShows,
  onBack,
  onPlay,
  onToggleList,
  isAdded,
  onSelectShow,
  myList,
  isBackgroundPaused = false
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [embedUnavailable, setEmbedUnavailable] = useState(Boolean(show?.embedBlocked));
  const iframeRef = useRef(null);

  useEffect(() => {
    setActiveTab('overview');
    setEmbedUnavailable(Boolean(show?.embedBlocked));
  }, [show?.id, show?.embedBlocked]);

  useEffect(() => {
    if (!show || isBackgroundPaused || embedUnavailable) return;

    const handleMessage = (event) => {
      if (!event.origin.includes('youtube.com')) return;
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) return;
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data && data.event === 'onError') {
          setEmbedUnavailable(true);
        }
      } catch {
        // Ignore non-JSON frames
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [show, isBackgroundPaused, embedUnavailable]);

  const trailerSrc = useMemo(() => {
    if (!show) return '';
    const base = show.trailerUrl || (show.youtubeId ? `https://www.youtube.com/embed/${show.youtubeId}` : '');
    if (!base) return '';
    const sep = base.includes('?') ? '&' : '?';
    const loopParam = show.youtubeId ? `&loop=1&playlist=${show.youtubeId}` : '';
    return `${base}${sep}autoplay=1&mute=1&playsinline=1&controls=0&rel=0&modestbranding=1&enablejsapi=1${loopParam}`;
  }, [show]);

  const similarShows = useMemo(() => {
    if (!show || !allShows) return [];
    const showGenres = show.genres || [show.genre];
    return allShows
      .filter((item) => item.id !== show.id)
      .map((item) => {
        const itemGenres = item.genres || [item.genre];
        const overlap = itemGenres.filter((g) => showGenres.includes(g)).length;
        const typeBonus = item.type === show.type ? 1 : 0;
        return { item, score: overlap * 2 + typeBonus };
      })
      .sort((a, b) => b.score - a.score || b.item.rating - a.item.rating)
      .slice(0, 6)
      .map((entry) => entry.item);
  }, [show, allShows]);

  if (!show) return null;

  const genresText = (show.genres || [show.genre]).join(', ');
  const durationOrSeasons = show.type === 'tv' ? (show.seasons || show.duration) : show.duration;
  const castList = Array.isArray(show.cast) ? show.cast : [];

  return (
    <div className="details-page">
      <div className="details-hero">
        <div
          className="details-backdrop"
          style={{ backgroundImage: `url(${show.backdrop || show.poster})` }}
        />

        {!isBackgroundPaused && !embedUnavailable && trailerSrc && (
          <div className="hero-trailer-layer" aria-hidden="true">
            <iframe
              key={show.id}
              ref={iframeRef}
              className="hero-trailer-iframe"
              src={trailerSrc}
              title={`${show.title} background trailer`}
              allow="autoplay; encrypted-media; picture-in-picture"
              onError={() => setEmbedUnavailable(true)}
            />
          </div>
        )}

        <div className="details-gradient-left" />
        <div className="details-gradient-bottom" />

        <div className="details-hero-inner">
          <button type="button" className="details-back-btn" onClick={onBack}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span>Back</span>
          </button>

          <h1 className="details-title">{show.title}</h1>

          <div className="details-rating-line">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span className="details-rating-score">{show.rating.toFixed(1)}</span>
            {show.ratingsCount && (
              <span className="details-rating-count">({show.ratingsCount})</span>
            )}
          </div>

          <div className="details-meta-line">
            <span>{show.year}</span>
            <span className="meta-dot">•</span>
            <span>{durationOrSeasons}</span>
            <span className="meta-dot">•</span>
            <span>{genresText}</span>
          </div>

          <p className="details-description">{show.description}</p>

          <div className="details-actions">
            <button type="button" className="btn btn-play" onClick={() => onPlay(show)}>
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
              <span>{isAdded ? 'Added to My List' : 'Add to My List'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="details-tabs-section">
        <div className="details-tabs" role="tablist">
          <button
            type="button"
            className={`details-tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            type="button"
            className={`details-tab ${activeTab === 'cast' ? 'active' : ''}`}
            onClick={() => setActiveTab('cast')}
          >
            Cast
          </button>
          <button
            type="button"
            className={`details-tab ${activeTab === 'similar' ? 'active' : ''}`}
            onClick={() => setActiveTab('similar')}
          >
            {show.type === 'tv' ? 'Similar Shows' : 'Similar Movies'}
          </button>
        </div>

        <div className="details-tab-panel">
          {activeTab === 'overview' && (
            <div className="overview-content">
              <div className="overview-facts">
                <div className="overview-fact">
                  <span className="fact-label">{show.type === 'tv' ? 'Creator' : 'Director'}</span>
                  <span className="fact-value">{show.director}</span>
                </div>
                <div className="overview-fact">
                  <span className="fact-label">Release Year</span>
                  <span className="fact-value">{show.year}</span>
                </div>
                <div className="overview-fact">
                  <span className="fact-label">{show.type === 'tv' ? 'Seasons' : 'Runtime'}</span>
                  <span className="fact-value">{durationOrSeasons}</span>
                </div>
                <div className="overview-fact">
                  <span className="fact-label">Genres</span>
                  <span className="fact-value">{genresText}</span>
                </div>
              </div>

              {castList.length > 0 && (
                <div className="overview-cast-strip">
                  <h3 className="details-subhead">Top Cast</h3>
                  <div className="cast-strip-grid">
                    {castList.map((member, index) => (
                      <CastMemberCard key={member.name} member={member} index={index} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'cast' && (
            <div className="cast-strip-grid cast-strip-grid--full">
              {castList.map((member, index) => (
                <CastMemberCard key={member.name} member={member} index={index} />
              ))}
            </div>
          )}

          {activeTab === 'similar' && (
            <div className="similar-grid">
              {similarShows.map((item) => (
                <ShowCard
                  key={item.id}
                  show={item}
                  onClick={onSelectShow}
                  onPlay={onPlay}
                  onToggleList={onToggleList}
                  isAdded={myList.some((m) => m.id === item.id)}
                  variant={item.type === 'tv' ? 'tv' : 'movie'}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MovieDetails;
