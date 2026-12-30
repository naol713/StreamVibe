# StreamVibe

A Netflix-inspired movie and TV show streaming catalogue built with **React 18** and **Vite**.

- **Live Demo:** https://streamvibe-app.vercel.app/
- **GitHub Repo:** https://github.com/naol713/StreamVibe

## Features

- Dark-themed streaming UI with collapsible left sidebar (`Sidebar`) and top search/notification bar (`TopBar`)
- Featured **Hero** banner with auto-rotating carousel and native `<video controls>` playback (`public/hero-trailer.mp4`)
- Reusable horizontal scrolling **`ShowRow`** component reused across **Trending Now** and **Popular Movies / TV Shows**
- Reusable **`ShowCard`** component displaying poster, title, year, rating, hover enlargement with genre badge, and trailer hover preview
- 40 movies and TV shows stored in `src/data/shows.js` with TMDB poster/backdrop artwork
- Additional pages built ahead of schedule: `Movies`, `TV Shows`, `My List` (`localStorage`), `Search` with filters, `MovieDetails`, `Settings`, and Dark/Light theme toggle

## Tech Stack

- **React 18** (JSX, Hooks)
- **Vite 5**
- **CSS3** (Custom properties, responsive layout)
- **ESLint 9**

## Getting Started

```bash
git clone https://github.com/naol713/StreamVibe.git
cd StreamVibe
npm install
npm run dev
```

Build and lint:

```bash
npm run build
npm run lint
```

## Project Structure

```
StreamVibe/
├── public/
│   └── hero-trailer.mp4        # Local sample video for Hero <video controls>
├── src/
│   ├── components/
│   │   ├── Hero.jsx            # Featured hero banner with native video controls
│   │   ├── MovieDetails.jsx    # Detailed show view (Overview, Cast, Similar)
│   │   ├── MoviesPage.jsx      # Movies catalogue with genre filters
│   │   ├── MyListPage.jsx      # Saved watchlist view
│   │   ├── Search.jsx          # Search results and filter sidebar
│   │   ├── SettingsPage.jsx    # Profile, playback, and theme settings
│   │   ├── ShowCard.jsx        # Reusable card (poster, title, year, rating, genre on hover)
│   │   ├── ShowRow.jsx         # Reusable horizontal scrolling row
│   │   ├── Sidebar.jsx         # Collapsible left navigation rail
│   │   ├── TopBar.jsx          # Search input, notifications, theme toggle
│   │   ├── TVShowsPage.jsx     # TV shows catalogue
│   │   └── VideoPlayer.jsx     # Modal video & trailer player
│   ├── data/
│   │   └── shows.js            # 40 movies and TV shows
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js
```

## Credits

- Poster and backdrop imagery from [The Movie Database (TMDB)](https://www.themoviedb.org/)
