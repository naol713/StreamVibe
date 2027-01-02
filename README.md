# StreamVibe

A Netflix-inspired movie and TV show streaming catalogue built with **React 18**, **Vite**, **React Router**, and the live **TVMaze API**.

- **Live Demo:** https://streamvibe-app.vercel.app/
- **GitHub Repo:** https://github.com/naol713/StreamVibe

## Features

- Dark/light themed streaming UI with a pinned top navigation bar (`TopBar`), live search form, notifications, and profile menu
- Featured **Hero** banner with auto-rotating carousel, muted autoplay video/trailer background, and full **Play** modal (`VideoPlayer`)
- Reusable horizontal scrolling **`ShowRow`** (with Movies/TV Shows toggles) and **`ShowCard`** components with poster, title, year, rating, genre badge, and hover trailer preview
- Genre filtering, details modal (`ShowModal` with backdrop click and `Escape` close), and ID-based **Watchlist** synced across cards, modal, show page, navbar count, and `localStorage`
- Live TV shows (`https://api.tvmaze.com/shows`) and submit-based search (`https://api.tvmaze.com/search/shows?q=<term>`) fetched via `useEffect` with loading, empty, and error/retry states
- Unified horizontal filter toolbar on `/search` (**Genre**, **Year**, **Sort**, and live count) filtering both TVMaze results and the 40-title local catalogue together
- Client-side routing with React Router (`/`, `/show/:id`, `/movies`, `/tvshows`, `/mylist`, `/search`, `/settings`) and SPA rewrite support (`vercel.json`)
- Dedicated **`ShowPage`** (`/show/:id`) displaying poster, genres, rating, HTML-stripped summary, cast with real actor headshots, **Play** button, and watchlist toggle (plus actor headshots for local movie casts)

## Tech Stack

- **React 18** (JSX, Hooks)
- **React Router 7** (`BrowserRouter`, `Routes`, `Route`, `useParams`, `Link`)
- **TVMaze REST API** (live shows, search, details, and cast)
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

## Credits

- Live TV show metadata, imagery, search, and cast photos from the [TVMaze API](https://www.tvmaze.com/api)
- Poster and backdrop imagery for local catalogue titles from [The Movie Database (TMDB)](https://www.themoviedb.org/)

## Internship

This project was built during the remote [React internship](https://www.skill-me-intern.in/internships/react-frontend?utm_source=github&utm_medium=readme&utm_campaign=project_readme) at [SkillMe](https://www.skill-me-intern.in/?utm_source=github&utm_medium=readme). Each weekly milestone was reviewed and approved by the SkillMe team.

[![SkillMe React internship](https://img.shields.io/static/v1?label=SkillMe&message=React%20internship&color=4f46e5)](https://www.skill-me-intern.in/portfolio.html?student_id=5437)

Verified Proof of Work: https://www.skill-me-intern.in/portfolio.html?student_id=5437
