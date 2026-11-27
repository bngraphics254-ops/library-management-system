import { Link } from 'react-router-dom';

function BookCard({ book }) {
  const copies = Number(book.totalCopies ?? 0);

  return (
    <article className="book-card">
      <div className="book-card-accent" />
      <div className="book-card-content">
        <span className="genre-badge">{book.genre?.name || 'Uncategorized'}</span>
        <h3>{book.title}</h3>
        <p className="book-author">by {book.author}</p>

        <dl className="book-meta">
          {book.isbn && (
            <div>
              <dt>ISBN</dt>
              <dd>{book.isbn}</dd>
            </div>
          )}
          <div>
            <dt>Copies</dt>
            <dd className={copies > 0 ? 'copies-available' : 'copies-unavailable'}>
              {copies > 0 ? `${copies} in collection` : 'Unavailable'}
            </dd>
          </div>
        </dl>

        <Link className="details-link" to={`/books/${book.id}`}>
          View details <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

export default BookCard;
