const TVMAZE_BASE = 'https://api.tvmaze.com';

export function stripHtml(html) {
  if (!html || typeof html !== 'string') return '';
  return html.replace(/<[^>]+>/g, '').trim();
}

export function createPosterFallback(title) {
  const safeTitle = (title || 'StreamVibe').replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="580" viewBox="0 0 400 580">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1c1c24"/>
        <stop offset="100%" stop-color="#0d0d12"/>
      </linearGradient>
    </defs>
    <rect width="400" height="580" fill="url(#g)"/>
    <circle cx="200" cy="230" r="52" fill="#e50914" opacity="0.22"/>
    <polygon points="186,208 224,230 186,252" fill="#e50914"/>
    <text x="200" y="330" fill="#ffffff" font-family="Inter, Segoe UI, sans-serif" font-size="22" font-weight="700" text-anchor="middle">${safeTitle.slice(0, 22)}</text>
    <text x="200" y="360" fill="#8f8fa3" font-family="Inter, Segoe UI, sans-serif" font-size="14" text-anchor="middle">No image available</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getShowPoster(show) {
  return show?.image?.medium || show?.image?.original || show?.poster || createPosterFallback(show?.name || show?.title);
}

export function getShowBackdrop(show) {
  return show?.image?.original || show?.image?.medium || show?.backdrop || show?.poster || createPosterFallback(show?.name || show?.title);
}

export function getShowRating(show) {
  if (typeof show?.rating === 'number' && !Number.isNaN(show.rating)) {
    return show.rating;
  }
  const avg = show?.rating?.average;
  return typeof avg === 'number' && !Number.isNaN(avg) ? avg : null;
}

export function formatShowRating(show) {
  const avg = getShowRating(show);
  return avg !== null ? avg.toFixed(1) : 'N/A';
}

export function getShowYear(show) {
  if (typeof show?.year === 'number' || (typeof show?.year === 'string' && show.year)) {
    return String(show.year);
  }
  if (!show?.premiered || typeof show.premiered !== 'string') return '—';
  return show.premiered.slice(0, 4);
}

export function getShowGenres(show) {
  if (Array.isArray(show?.genres) && show.genres.length > 0) return show.genres;
  if (show?.genre) return [show.genre];
  return [];
}

export function getShowSummary(show) {
  if (show?.summary) {
    const clean = stripHtml(show.summary);
    if (clean) return clean;
  }
  if (show?.description) return show.description;
  return 'No summary available for this show.';
}

export function getShowNetwork(show) {
  return show?.network?.name || show?.webChannel?.name || '';
}

// Adapts a raw TVMaze API show so it works seamlessly with Week 1 & Week 2 components
// while preserving the original TVMaze fields (id, name, genres, image, rating, summary).
export function normalizeTvMazeShow(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const genres = Array.isArray(raw.genres) ? raw.genres : [];
  const summary = stripHtml(raw.summary) || 'No summary available for this show.';
  const poster = raw.image?.medium || raw.image?.original || createPosterFallback(raw.name);
  const backdrop = raw.image?.original || raw.image?.medium || poster;
  const year = raw.premiered ? Number(raw.premiered.slice(0, 4)) || raw.premiered.slice(0, 4) : '—';
  const network = raw.network?.name || raw.webChannel?.name || '';

  return {
    ...raw,
    isTvMaze: true,
    useLocalVideo: true,
    type: 'tv',
    title: raw.name || 'Untitled Show',
    genre: genres[0] || 'TV Show',
    genres,
    poster,
    backdrop,
    year,
    description: summary,
    duration: raw.runtime ? `${raw.runtime} min` : 'TV Series',
    seasons: raw.status || 'TV Series',
    director: network || raw.language || 'TVMaze'
  };
}

export async function fetchShows(signal) {
  const res = await fetch(`${TVMAZE_BASE}/shows`, { signal });
  if (!res.ok) {
    throw new Error(`Failed to load shows (HTTP ${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeTvMazeShow).filter(Boolean) : [];
}

export async function searchShows(query, signal) {
  const term = query.trim();
  if (!term) return [];
  const res = await fetch(`${TVMAZE_BASE}/search/shows?q=${encodeURIComponent(term)}`, { signal });
  if (!res.ok) {
    throw new Error(`Search failed (HTTP ${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data)
    ? data.map((item) => normalizeTvMazeShow(item?.show)).filter(Boolean)
    : [];
}

export async function fetchShowById(id, signal) {
  const res = await fetch(`${TVMAZE_BASE}/shows/${encodeURIComponent(id)}`, { signal });
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error('Show not found.');
    }
    throw new Error(`Failed to load show details (HTTP ${res.status})`);
  }
  const data = await res.json();
  return normalizeTvMazeShow(data);
}

export async function fetchShowCast(id, signal) {
  const res = await fetch(`${TVMAZE_BASE}/shows/${encodeURIComponent(id)}/cast`, { signal });
  if (!res.ok) {
    throw new Error(`Failed to load cast (HTTP ${res.status})`);
  }
  return res.json();
}

const personImageCache = new Map();

export async function fetchPersonImage(name, signal) {
  const key = (name || '').trim().toLowerCase();
  if (!key) return '';
  if (personImageCache.has(key)) {
    return personImageCache.get(key);
  }

  try {
    const res = await fetch(`${TVMAZE_BASE}/search/people?q=${encodeURIComponent(name.trim())}`, {
      signal
    });
    if (!res.ok) return '';
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      personImageCache.set(key, '');
      return '';
    }

    const exact = data.find(
      (entry) => (entry?.person?.name || '').trim().toLowerCase() === key && entry?.person?.image?.medium
    );
    const withImage = exact || data.find((entry) => entry?.person?.image?.medium || entry?.person?.image?.original);
    const url = withImage?.person?.image?.medium || withImage?.person?.image?.original || '';
    personImageCache.set(key, url);
    return url;
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    return '';
  }
}
