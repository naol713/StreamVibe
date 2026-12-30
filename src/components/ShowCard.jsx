import '../App.css';

function ShowCard({ show }) {
  return (
    <div className="show-card">
      <div className="show-poster-wrapper">
        <img
          src={show.poster}
          alt={show.title}
          className="show-poster"
          onError={(e) => {
            e.target.src = `https://via.placeholder.com/200x300/1f1f1f/a1a1a1?text=${encodeURIComponent(show.title)}`;
          }}
        />
        <div className="show-poster-overlay">
          <span className="show-rating-badge">★ {show.rating}</span>
        </div>
      </div>
      <div className="show-info">
        <h3 className="show-title">{show.title}</h3>
        <div className="show-meta">
          <span className="show-year">{show.year}</span>
          <span className="show-genre">{show.genre}</span>
        </div>
      </div>
    </div>
  );
}

export default ShowCard;