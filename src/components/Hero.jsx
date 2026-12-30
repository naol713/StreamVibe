import '../App.css';

function Hero() {
  return (
    <section className="hero">
      <div className="hero-background">
        <div className="hero-overlay"></div>
      </div>

      <div className="hero-content">
        <div className="hero-info">
          <span className="hero-genre">Featured Sci-Fi</span>
          <h1 className="hero-title">Inception</h1>
          <p className="hero-description">
            A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO. Christopher Nolan's mind-bending masterpiece.
          </p>
          <div className="hero-meta">
            <span className="hero-year">2010</span>
            <span className="hero-rating">★ 8.8</span>
          </div>
        </div>

        <div className="hero-video">
          <video
            controls
            preload="metadata"
            className="hero-video-player"
          >
            <source src="/hero-trailer.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      </div>
    </section>
  );
}

export default Hero;