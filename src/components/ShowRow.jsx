import ShowCard from './ShowCard';
import '../App.css';

function ShowRow({ title, shows }) {
  return (
    <section className="show-row">
      <h2 className="show-row-title">{title}</h2>
      <div className="show-row-container">
        {shows.map((show) => (
          <ShowCard key={show.id} show={show} />
        ))}
      </div>
    </section>
  );
}

export default ShowRow;