# StreamVibe - Interactive Media & Video Streaming Hub

A modern movie and TV show catalogue website inspired by Netflix, built as a Week 1 project for the SkillMe React Frontend Internship.

## Overview

StreamVibe is a polished, responsive streaming platform featuring:
- Modern dark-themed UI design
- Cinematic hero section with playable video
- Horizontally scrollable show rows
- Responsive design for desktop, tablet, and mobile

## Technologies Used

- **React** - UI library for building component-based interfaces
- **Vite** - Fast build tool and development server
- **JavaScript (JSX)** - Component syntax
- **CSS** - Custom styling with CSS variables

## Features

- Navigation bar with logo and links
- Featured hero section with sample video player
- Show cards with poster images, titles, year, and ratings
- Multiple show rows: Trending Now, Popular Movies, Comedy
- Responsive layout for all screen sizes
- Smooth hover animations on show cards

## Installation

```bash
# Navigate to project directory
cd streamvibe

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Running Locally

1. Run `npm install` to install all dependencies
2. Run `npm run dev` to start the development server
3. Open the URL shown (usually http://localhost:5173)

## Project Structure

```
streamvibe/
├── public/
│   └── hero-trailer.mp4      # Sample video for hero section
├── src/
│   ├── components/
│   │   ├── Navbar.jsx        # Navigation component
│   │   ├── Hero.jsx          # Featured show section
│   │   ├── ShowCard.jsx      # Individual show card
│   │   └── ShowRow.jsx       # Horizontal show row container
│   ├── data/
│   │   └── shows.js          # Show catalogue data
│   ├── App.jsx               # Main app component
│   ├── App.css               # App-specific styles
│   ├── index.css             # Global styles
│   └── main.jsx              # App entry point
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Important Notes

### Hero Video
The hero section requires a video file at `public/hero-trailer.mp4`. If the video doesn't play:
1. Download a free sample video (e.g., from Pexels, Mixkit, or Pixabay)
2. Save it as `hero-trailer.mp4` in the `public/` folder
3. The video must be in MP4 format with H.264 codec

### Image Loading
Show posters use TMDB image URLs. If images don't load:
- Images load from The Movie Database (TMDB) CDN
- Fallback placeholder images are shown on error
- Requires internet connection for images

## Week 1 Scope

This project implements only Week 1 requirements:
- ✅ Static catalogue layout
- ✅ Component-based architecture
- ✅ Props-based data flow
- ✅ CSS styling and responsive design

Future weeks will add:
- Interactive filtering and search
- React state management
- Show detail modals
- API integration
- Watchlist functionality

## License

This is an educational project for the SkillMe React Internship program.