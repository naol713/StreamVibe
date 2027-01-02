import { useEffect, useState, useRef, useMemo } from 'react';
import { formatShowRating } from '../utils/tvmaze';
import '../App.css';

function VideoPlayer({ show, quality = '4K Ultra HD', onClose }) {
  const [embedUnavailable, setEmbedUnavailable] = useState(Boolean(show?.embedBlocked));
  const [useFallbackPlayer, setUseFallbackPlayer] = useState(false);
  const [playSampleClip, setPlaySampleClip] = useState(Boolean(show?.useLocalVideo));
  const iframeRef = useRef(null);
  const localVideoRef = useRef(null);

  useEffect(() => {
    setEmbedUnavailable(Boolean(show?.embedBlocked));
    setUseFallbackPlayer(false);
    setPlaySampleClip(Boolean(show?.useLocalVideo));
  }, [show?.id, show?.embedBlocked, show?.useLocalVideo]);

  useEffect(() => {
    const videoEl = localVideoRef.current;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (videoEl) {
        videoEl.pause();
      }
    };
  }, [onClose]);

  useEffect(() => {
    if (!show || show.useLocalVideo || embedUnavailable || useFallbackPlayer) return;

    const handleMessage = (event) => {
      if (!event.origin.includes('youtube.com')) return;
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) return;
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data && data.event === 'onError') {
          setEmbedUnavailable(true);
        }
      } catch {
        // Ignore non-JSON messages
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [show, embedUnavailable, useFallbackPlayer]);

  const fullTrailerSrc = useMemo(() => {
    if (!show) return '';
    const base = show.trailerUrl || (show.youtubeId ? `https://www.youtube.com/embed/${show.youtubeId}` : '');
    if (!base) return '';
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}autoplay=1&mute=0&controls=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1`;
  }, [show]);

  if (!show) return null;

  const isLocalMp4 = playSampleClip;
  const showYouTube = !isLocalMp4 && !useFallbackPlayer && !embedUnavailable && Boolean(fullTrailerSrc);
  const watchUrl = show.youtubeId ? `https://www.youtube.com/watch?v=${show.youtubeId}` : '';

  return (
    <div
      className="video-modal"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${show.title}`}
    >
      <div className="video-container" onClick={(e) => e.stopPropagation()}>
        <div className="video-header">
          <div className="video-header-info">
            <span className="video-live-badge">STREAMING</span>
            <h2 className="video-title">{show.title}</h2>
            <span className="video-quality-badge">{quality}</span>
          </div>
          <div className="video-header-controls">
            {show.useLocalVideo && fullTrailerSrc && (
              <button
                type="button"
                className="video-mode-btn"
                onClick={() => setPlaySampleClip((prev) => !prev)}
              >
                {playSampleClip ? 'YouTube Trailer' : 'Sample MP4'}
              </button>
            )}
            {!isLocalMp4 && !embedUnavailable && fullTrailerSrc && (
              <button
                type="button"
                className="video-mode-btn"
                onClick={() => setUseFallbackPlayer((prev) => !prev)}
              >
                {useFallbackPlayer ? 'YouTube Trailer' : 'Preview Mode'}
              </button>
            )}
            <button type="button" className="video-close" onClick={onClose} aria-label="Close player">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <div className="video-frame-wrap">
          {isLocalMp4 ? (
            <video
              ref={localVideoRef}
              className="full-video-player"
              src="/hero-trailer.mp4"
              poster={show.backdrop || show.poster}
              controls
              autoPlay
              playsInline
            />
          ) : showYouTube ? (
            <iframe
              ref={iframeRef}
              className="full-video-player"
              src={fullTrailerSrc}
              title={`${show.title} Trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              onError={() => setEmbedUnavailable(true)}
            />
          ) : (
            <div
              className="video-fallback-stage"
              style={{ backgroundImage: `url(${show.backdrop || show.poster})` }}
            >
              <div className="video-fallback-overlay">
                <div className="video-fallback-pulse" />
                <h3>{show.title}</h3>
                <p>
                  {embedUnavailable
                    ? 'Embedded playback is restricted by YouTube for this trailer. You can play our sample stream below or watch directly on YouTube.'
                    : show.description}
                </p>
                <span className="video-fallback-meta">
                  {show.year} • {show.type === 'tv' ? show.seasons : show.duration} • ★ {formatShowRating(show)}
                </span>
                {embedUnavailable && (
                  <div className="video-fallback-actions">
                    <button
                      type="button"
                      className="btn btn-play btn-sm"
                      onClick={() => setPlaySampleClip(true)}
                    >
                      Play Sample Clip
                    </button>
                    {watchUrl && (
                      <a
                        href={watchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                      >
                        Watch on YouTube
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default VideoPlayer;
