import { useRef, useState, useEffect, useCallback } from 'react';
import ShowCard from './ShowCard';
import '../App.css';

function ShowRow({
  title,
  shows,
  onShowClick,
  onPlay,
  onToggleList,
  myList,
  onSeeAll,
  variant = 'poster',
  mediaFilter,
  onMediaFilterChange
}) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0;
    }
    updateScrollState();
  }, [shows, mediaFilter, updateScrollState]);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [shows, updateScrollState]);

  const scroll = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.72, 340);
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth'
    });
  };

  if (!shows || shows.length === 0) return null;

  return (
    <section className="show-row">
      <div className="show-row-header">
        <div className="show-row-heading-left">
          <div className="show-row-title-wrap">
            <span className="show-row-accent" aria-hidden="true" />
            <h2 className="show-row-title">{title}</h2>
          </div>

          {onMediaFilterChange && (
            <div className="row-type-pills" role="tablist" aria-label={`${title} category`}>
              <button
                type="button"
                role="tab"
                aria-selected={mediaFilter === 'movie'}
                className={`row-type-pill ${mediaFilter === 'movie' ? 'active' : ''}`}
                onClick={() => onMediaFilterChange('movie')}
              >
                Movies
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mediaFilter === 'tv'}
                className={`row-type-pill ${mediaFilter === 'tv' ? 'active' : ''}`}
                onClick={() => onMediaFilterChange('tv')}
              >
                TV Shows
              </button>
            </div>
          )}
        </div>

        {onSeeAll && (
          <button type="button" className="see-all-btn" onClick={onSeeAll}>
            <span>See All</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="13 6 19 12 13 18" />
            </svg>
          </button>
        )}
      </div>

      <div className="show-row-track-wrap">
        {canScrollLeft && (
          <button
            type="button"
            className="row-arrow-btn row-arrow-left"
            onClick={() => scroll('left')}
            aria-label={`Scroll ${title} left`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}

        <div className="show-row-container" ref={scrollRef}>
          {shows.map((show) => (
            <ShowCard
              key={show.id}
              show={show}
              onClick={onShowClick}
              onPlay={onPlay}
              onToggleList={onToggleList}
              isAdded={myList.some((item) => item.id === show.id)}
              variant={variant}
            />
          ))}
        </div>

        {canScrollRight && (
          <button
            type="button"
            className="row-arrow-btn row-arrow-right"
            onClick={() => scroll('right')}
            aria-label={`Scroll ${title} right`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}
      </div>
    </section>
  );
}

export default ShowRow;
