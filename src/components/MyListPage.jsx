import ShowCard from './ShowCard';
import '../App.css';

function MyListPage({ myList, onShowClick, onPlay, onToggleList, onBrowse }) {
  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">My List</h1>
        <p className="page-subtitle">Your favorite movies and shows</p>
      </div>

      {myList.length > 0 ? (
        <div className="media-grid">
          {myList.map((item) => (
            <ShowCard
              key={item.id}
              show={item}
              onClick={onShowClick}
              onPlay={onPlay}
              onToggleList={onToggleList}
              isAdded={true}
              variant="mylist"
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
          <h2>Your list is empty</h2>
          <p>Save movies and TV shows to watch later</p>
          <button type="button" className="btn btn-play" onClick={onBrowse}>
            Browse Titles
          </button>
        </div>
      )}
    </div>
  );
}

export default MyListPage;
