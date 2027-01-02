import { useState, useMemo } from 'react';
import { allGenres } from '../data/shows';
import { getShowGenres, getShowRating, getShowYear } from '../utils/tvmaze';
import ShowCard from './ShowCard';
import ShowRow from './ShowRow';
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

function matchesSelectedGenre(show, selectedGenre) {
  if (selectedGenre === 'All Genres') return true;
  const genres = getShowGenres(show);
  return (
    genres.includes(selectedGenre) ||
    (selectedGenre === 'Sci-Fi' && genres.includes('Science-Fiction'))
  );
}

function matchesYearRange(show, yearFilter) {
  if (yearFilter === 'all') return true;
  const numericYear = Number(getShowYear(show));
  if (!numericYear || Number.isNaN(numericYear)) return false;
  if (yearFilter === '2020s') return numericYear >= 2020;
  if (yearFilter === '2010s') return numericYear >= 2010 && numericYear < 2020;
  if (yearFilter === '2000s') return numericYear >= 2000 && numericYear < 2010;
  if (yearFilter === 'classic') return numericYear < 2000;
  return true;
}

function sortItems(list, sortBy) {
  return [...list].sort((a, b) => {
    if (sortBy === 'rating') return (getShowRating(b) || 0) - (getShowRating(a) || 0);
    if (sortBy === 'newest') return (Number(getShowYear(b)) || 0) - (Number(getShowYear(a)) || 0);
    if (sortBy === 'title') return (a.title || a.name || '').localeCompare(b.title || b.name || '');
    return (b.popularity || 0) - (a.popularity || 0);
  });
}

function Search({
  shows,
  searchQuery,
  tvSearchTerm = '',
  tvSearchResults = [],
  tvSearchLoading = false,
  tvSearchError = '',
  onClearTvSearch,
  onShowClick,
  onPlay,
  onToggleList,
  myList
}) {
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

      const matchesGenre = matchesSelectedGenre(show, selectedGenre);
      const matchesYear = matchesYearRange(show, yearFilter);

      return matchesQuery && matchesGenre && matchesYear;
    });

    return sortItems(matched, sortBy);
  }, [shows, searchQuery, selectedGenre, yearFilter, sortBy]);

  const filteredTvResults = useMemo(() => {
    const matched = tvSearchResults.filter(
      (show) => matchesSelectedGenre(show, selectedGenre) && matchesYearRange(show, yearFilter)
    );
    return sortItems(matched, sortBy);
  }, [tvSearchResults, selectedGenre, yearFilter, sortBy]);

  const totalCount = (tvSearchTerm ? filteredTvResults.length : 0) + filteredShows.length;

  const hasActiveFilters =
    selectedGenre !== 'All Genres' || yearFilter !== 'all' || sortBy !== 'popular';

  const resetFilters = () => {
    setSelectedGenre('All Genres');
    setYearFilter('all');
    setSortBy('popular');
  };

  return (
    <div className="page-container search-page">
      <div className="search-layout search-layout--full">
        <div className="catalogue-header-bar">
          <div className="show-row-title-wrap">
            <span className="show-row-accent" aria-hidden="true" />
            <h1 className="search-heading search-heading--inline">
              {tvSearchTerm
                ? `Search Results for “${tvSearchTerm}”`
                : searchQuery.trim()
                ? `Search Results for “${searchQuery.trim()}”`
                : 'Browse Movies & TV Shows'}
            </h1>
          </div>

          <div className="filters-toolbar" aria-label="Search filters">
            <div className="filter-chip">
              <label className="filter-chip-label" htmlFor="filter-genre">
                Genre
              </label>
              <div className="filter-chip-select-wrap">
                <select
                  id="filter-genre"
                  className={`filter-chip-select ${selectedGenre !== 'All Genres' ? 'is-active' : ''}`}
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                >
                  {allGenres.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre}
                    </option>
                  ))}
                </select>
                <svg className="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            <div className="filter-chip">
              <label className="filter-chip-label" htmlFor="filter-year">
                Year
              </label>
              <div className="filter-chip-select-wrap">
                <select
                  id="filter-year"
                  className={`filter-chip-select ${yearFilter !== 'all' ? 'is-active' : ''}`}
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                >
                  <option value="all">All Years</option>
                  <option value="2020s">2020s</option>
                  <option value="2010s">2010s</option>
                  <option value="2000s">2000s</option>
                  <option value="classic">Pre-2000</option>
                </select>
                <svg className="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            <div className="filter-chip">
              <label className="filter-chip-label" htmlFor="filter-sort">
                Sort
              </label>
              <div className="filter-chip-select-wrap">
                <select
                  id="filter-sort"
                  className={`filter-chip-select ${sortBy !== 'popular' ? 'is-active' : ''}`}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="popular">Popular</option>
                  <option value="rating">Top Rated</option>
                  <option value="newest">Newest</option>
                  <option value="title">A–Z</option>
                </select>
                <svg className="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            <span className="filters-count-pill">
              {totalCount} {totalCount === 1 ? 'title' : 'titles'}
            </span>

            {hasActiveFilters && (
              <button type="button" className="filters-reset-pill" onClick={resetFilters}>
                Reset
              </button>
            )}

            {tvSearchTerm && onClearTvSearch && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={onClearTvSearch}>
                Clear Search
              </button>
            )}
          </div>
        </div>

        {/* Week 3: Live TVMaze Search Results */}
        {tvSearchTerm && (
          <section className="search-results-section" aria-live="polite">
            {tvSearchLoading ? (
              <div className="status-card status-card--compact">
                <div className="loading-spinner" aria-hidden="true" />
                <p className="status-message">
                  Searching TVMaze for &ldquo;{tvSearchTerm}&rdquo;...
                </p>
              </div>
            ) : tvSearchError ? (
              <div
                className="status-card status-card--error status-card--compact"
                role="alert"
              >
                <p className="status-message">{tvSearchError}</p>
              </div>
            ) : filteredTvResults.length > 0 ? (
              <ShowRow
                title={`Live TVMaze Results (${filteredTvResults.length})`}
                shows={filteredTvResults}
                onShowClick={onShowClick}
                onPlay={onPlay}
                onToggleList={onToggleList}
                myList={myList}
                variant="poster"
              />
            ) : (
              <div className="empty-state empty-state--compact">
                <h2>
                  {tvSearchResults.length > 0
                    ? 'No TVMaze shows match your filters'
                    : `No TVMaze shows found for “${tvSearchTerm}”`}
                </h2>
                <p>
                  {tvSearchResults.length > 0
                    ? 'Try clearing or changing your genre/year filters above.'
                    : 'Try searching for another title like “Breaking Bad” or “Stranger Things”.'}
                </p>
              </div>
            )}
          </section>
        )}

        <div className="show-row-title-wrap">
          <span className="show-row-accent" aria-hidden="true" />
          <h2 className="show-row-title">
            {searchQuery.trim()
              ? `Catalogue Results (${filteredShows.length})`
              : `Catalogue (${filteredShows.length})`}
          </h2>
        </div>

        {filteredShows.length > 0 ? (
          <div className="search-results-grid search-results-grid--full">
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
    </div>
  );
}

export default Search;
