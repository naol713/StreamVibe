import { useEffect, useRef, useState, useMemo } from 'react';
import '../App.css';

function Hero({
  featuredShows,
  activeIndex,
  onSelectIndex,
  onPlay,
  onToggleList,
  onOpenDetails,
  myList,
  autoPlayCarousel = true,
  isBackgroundPaused = false
}) {
  const videoRef = useRef(null);
  const iframeRef = useRef(null);
  const show = featuredShows?.[activeIndex] || featuredShows?.[0];
  const [embedUnavailable, setEmbedUnavailable] = useState(Boolean(show?.embedBlocked));

  useEffect(() => {
    setEmbedUnavailable(Boolean(show?.embedBlocked));
  }, [show?.id, show?.embedBlocked]);

  useEffect(() => {
    if (!autoPlayCarousel || isBackgroundPaused || !featuredShows || featuredShows.length <= 1) {
      return;
    }
    const timer = setInterval(() => {
      onSelectIndex((prev) => (prev + 1) % featuredShows.length);
    }, 9000);
    return () => clearInterval(timer);
  }, [autoPlayCarousel, isBackgroundPaused, featuredShows, onSelectIndex]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isBackgroundPaused) {
      video.pause();
    } else {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    }
  }, [isBackgroundPaused, activeIndex]);

  useEffect(() => {
    if (isBackgroundPaused || embedUnavailable) return;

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
  }, [isBackgroundPaused, embedUnavailable]);

  const trailerSrc = useMemo(() => {
    if (!show) return '';
    const base = show.trailerUrl || (show.youtubeId ? `https://www.youtube.com/embed/${show.youtubeId}` : '');
    if (!base) return '';
    const sep = base.includes('?') ? '&' : '?';
    const loopParam = show.youtubeId ? `&loop=1&playlist=${show.youtubeId}` : '';
    return `${base}${sep}autoplay=1&mute=1&playsinline=1&controls=0&rel=0&modestbranding=1&enablejsapi=1${loopParam}`;
  }, [show]);

  if (!featuredShows || featuredShows.length === 0 || !show) return null;

  const isAdded = myList.some((item) => item.id === show.id);

  return (
    <section className="hero">
      <div
        className="hero-backdrop"
        style={{ backgroundImage: `url(${show.backdrop || show.poster})` }}
      />

      <video
        ref={videoRef}
        className="hero-video-bg"
        src="/hero-trailer.mp4"
        poster={show.backdrop || show.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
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

      <div className="hero-gradient-left" />
      <div className="hero-gradient-bottom" />

      <div className="hero-content">
        <div className="hero-info">
          <div className="hero-badge">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
            </svg>
            <span>Featured</span>
          </div>

          <h1
            className="hero-title"
            onClick={() => onOpenDetails(show)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onOpenDetails(show)}
          >
            {show.title}
          </h1>

          <p className="hero-description">{show.description}</p>

          <div className="hero-meta">
            <span className="hero-meta-pill">{show.year}</span>
            <span className="hero-meta-rating">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span>{show.rating}</span>
            </span>
            {(show.genres || [show.genre]).slice(0, 2).map((g) => (
              <span key={g} className="hero-meta-pill">
                {g}
              </span>
            ))}
          </div>

          <div className="hero-actions">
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

      <div className="hero-dots" role="tablist" aria-label="Featured slides">
        {featuredShows.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`hero-dot ${idx === activeIndex ? 'active' : ''}`}
            onClick={() => onSelectIndex(idx)}
            aria-label={`Show ${item.title}`}
            aria-selected={idx === activeIndex}
          />
        ))}
      </div>
    </section>
  );
}

export default Hero;
