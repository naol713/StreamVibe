# StreamVibe

A modern movie and TV show catalogue website with a sleek, Netflix-inspired dark theme. Built with React and Vite.

![StreamVibe Screenshot](https://via.placeholder.com/800x400/0a0a0a/e50914?text=StreamVibe)

## Overview

StreamVibe is a responsive streaming platform showcase featuring:
- Cinematic hero section with video player
- Horizontally scrollable show rows
- Show cards with posters, ratings, and metadata
- Fully responsive design for all screen sizes
- Smooth hover animations and transitions

## Tech Stack

- **React 18** - UI component library
- **Vite** - Build tool and dev server
- **JavaScript (JSX)** - Component syntax
- **CSS3** - Custom styling with CSS variables

## Features

- Modern dark-themed interface
- Featured show hero section with video playback
- Trending, Popular Movies, and Comedy show rows
- Fallback handling for missing images
- Mobile-first responsive design

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/streamvibe.git
cd streamvibe

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The app will be available at `http://localhost:5173`

## Project Structure

```
streamvibe/
├── public/
│   └── hero-trailer.mp4       # Sample video file
├── src/
│   ├── components/
│   │   ├── Navbar.jsx         # Navigation bar
│   │   ├── Hero.jsx           # Hero section
│   │   ├── ShowCard.jsx       # Show card component
│   │   └── ShowRow.jsx        # Horizontal show row
│   ├── data/
│   │   └── shows.js           # Show catalogue data
│   ├── App.jsx                # Main app component
│   ├── App.css                # Component styles
│   ├── index.css              # Global styles
│   └── main.jsx               # Entry point
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Configuration

### Hero Video

The hero section plays a video from `public/hero-trailer.mp4`. To use your own video:
1. Add an MP4 file to `public/hero-trailer.mp4`
2. Recommended: H.264 codec, under 10MB

### Show Data

Edit `src/data/shows.js` to modify the catalogue:
```javascript
{
  id: 1,
  title: "Show Title",
  genre: "Genre",
  year: 2024,
  rating: 8.5,
  poster: "https://example.com/poster.jpg"
}
```

## Customization

### Colors

Edit CSS variables in `src/index.css`:
```css
:root {
  --accent: #e50914;
  --bg-primary: #0a0a0a;
  --bg-secondary: #141414;
}
```

### Styles

All component styles are in `src/App.css`.

## Building for Production

```bash
npm run build
```

Output will be in the `dist/` folder, ready for deployment.

## License

MIT License - feel free to use this project for learning or as a starting point for your own projects.

## Credits

- Movie data and images from [The Movie Database (TMDB)](https://www.themoviedb.org/)