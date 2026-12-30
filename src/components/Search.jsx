import { useState, useMemo } from 'react';
import { allGenres } from '../data/shows';
import ShowCard from './ShowCard';
import '../App.css';

function normalizeSearchText(text) {
  return (text || '')
    .toLowerCase()
    .replace(/\bthree\b/g, '3')
    .replace(/\btwo\b/g, '2')
    .replace(/\bone\b/g, '1')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function Search({ shows, searchQuery, onShowClick, onPlay, onToggleList, myList }) {
  const [selectedGenre, setSelectedGenre] = useState('All Genres');
  const [yearFilter, setYearFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popular');

  const filteredShows = useMemo(() => {
    const rawQuery = (searchQuery || '').trim().toLowerCase();
    const normQuery = normalizeSearchText(searchQuery);
    const compactQuery = normQuery.replace(/\s+/g, '');

    const matched = shows.filter((show) => {
      const castText = Array.isArray(show.cast)
        ? show.cast.map((c) => c.name).join(' ')
        : '';
      const searchable = `${show.title} ${show.director} ${(show.genres || [show.genre]).join(' ')} ${castText}`;
      const normSearchable = normalizeSearchText(searchable);
      const compactSearchable = normSearchable.replace(/\s+/g, '');

      const matchesQuery =
        !rawQuery ||
        searchable.toLowerCase().includes(rawQuery) ||
        normSearchable.includes(normQuery) ||
        compactSearchable.includes(compactQuery);

      const matchesGenre =
        selectedGenre === 'All Genres' ||
        show.genre === selectedGenre ||
        (show.genres && show.genres.includes(selectedGenre));

      let matchesYear = true;
      if (yearFilter === '2020s') matchesYear = show.year >= 2020;
      else if (yearFilter === '2010s') matchesYear = show.year >= 2010 && show.year < 2020;
      else if (yearFilter === '2000s') matchesYear = show.year >= 2000 && show.year < 2010;
      else if (yearFilter === 'classic') matchesYear = show.year < 2000;

      return matchesQuery && matchesGenre && matchesYear;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return b.year - a.year;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return (b.popularity || 0) - (a.popularity || 0);
    });
  }, [shows, searchQuery, selectedGenre, yearFilter, sortBy]);

  const hasActiveFilters =
    selectedGenre !== 'All Genres' || yearFilter !== 'all' || sortBy !== 'popular';

  const resetFilters = () => {
    setSelectedGenre('All Genres');
    setYearFilter('all');
    setSortBy('popular');
  };

  return (
    <div className="page-container search-page">
      <div className="search-layout">
        <div className="search-results-col">
          <h1 className="search-heading">
            {searchQuery.trim()
              ? `Search Results for “${searchQuery.trim()}”`
              : 'Browse Movies & TV Shows'}
          </h1>

          {filteredShows.length > 0 ? (
            <div className="search-results-grid">
              {filteredShows.map((show) => (
                <ShowCard
                  key={show.id}
                  show={show}
                  onClick={onShowClick}
                  onPlay={onPlay}
                  onToggleList={onToggleList}
                  isAdded={myList.some((item) => item.id === show.id)}
                  variant="search"
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <h2>No results found</h2>
              <p>Try adjusting your search query or filters</p>
              {hasActiveFilters && (
                <button type="button" className="btn btn-secondary" onClick={resetFilters}>
                  Reset Filters
                </button>
              )}
            </div>
          )}
        </div>

        <aside className="filters-panel" aria-label="Search filters">
          <div className="filters-panel-header">
            <h2 className="filters-title">Filters</h2>
            {hasActiveFilters && (
              <button type="button" className="filters-reset-btn" onClick={resetFilters}>
                Reset
              </button>
            )}
          </div>

          <div className="filter-group">
            <label className="filter-label" htmlFor="filter-genre">
              Genre
            </label>
            <div className="select-wrap">
              <select
                id="filter-genre"
                className="filter-select"
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
              >
                {allGenres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
              <svg className="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label" htmlFor="filter-year">
              Year
            </label>
            <div className="select-wrap">
              <select
                id="filter-year"
                className="filter-select"
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
              >
                <option value="all">All Years</option>
                <option value="2020s">2020s (2020–Present)</option>
                <option value="2010s">2010s (2010–2019)</option>
                <option value="2000s">2000s (2000–2009)</option>
                <option value="classic">Before 2000</option>
              </select>
              <svg className="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label" htmlFor="filter-sort">
              Sort by
            </label>
            <div className="select-wrap">
              <select
                id="filter-sort"
                className="filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="popular">Most Popular</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest First</option>
                <option value="title">Title (A–Z)</option>
              </select>
              <svg className="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          <div className="filters-count">
            Showing {filteredShows.length} {filteredShows.length === 1 ? 'title' : 'titles'}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Search;
