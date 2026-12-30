import { shows } from './data/shows';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ShowRow from './components/ShowRow';
import './App.css';

function App() {
  // Filter shows into different categories for the homepage sections

  // Trending: All shows (used as the main trending section)
  const trendingShows = shows;

  // Popular Movies: Filter by genre excluding TV Shows
  const popularMovies = shows.filter(show => show.genre !== 'TV Show');

  // Comedy: Filter by comedy genre
  const comedyShows = shows.filter(show => show.genre === 'Comedy');

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Hero />
        <ShowRow title="Trending Now" shows={trendingShows} />
        <ShowRow title="Popular Movies" shows={popularMovies} />
        <ShowRow title="Comedy" shows={comedyShows} />
      </main>
      <footer className="footer">
        <p>StreamVibe © 2024 — Demo Project for SkillMe React Internship</p>
      </footer>
    </div>
  );
}

export default App;