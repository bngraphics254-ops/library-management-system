import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError('');
      setNotFound(false);
      try {
        const response = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });
        if (response.status === 404) {
          setNotFound(true);
          return;
        }
        if (!response.ok) throw new Error('Unable to load this book. Please try again.');
        setBook(await response.json());
      } catch (requestError) {
        if (requestError.name !== 'AbortError') setError(requestError.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchBook();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <main className="detail-page">
        <div className="detail-skeleton">
          <div className="skeleton detail-cover-skeleton" />
          <div className="detail-skeleton-lines">
            <div className="skeleton skeleton-badge" />
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-author" />
            <div className="skeleton detail-description-skeleton" />
          </div>
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="detail-page">
        <div className="state-card">
          <span className="state-icon">404</span>
          <h3>Book not found</h3>
          <p>This book may have been removed or the link may be incorrect.</p>
          <Link className="primary-button" to="/">Back to Catalog</Link>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="detail-page">
        <div className="state-card error-state" role="alert">
          <span className="state-icon">!</span>
          <h3>Couldn&apos;t load the book</h3>
          <p>{error}</p>
          <Link className="primary-button" to="/">Back to Catalog</Link>
        </div>
      </main>
    );
  }

  if (!book) return null;

  const publicationYear = book.publishedAt ? new Date(book.publishedAt).getFullYear() : null;
  const copyCount = Number(book.totalCopies ?? 0);

  return (
    <main className="detail-page">
      <Link className="back-link" to="/"><span aria-hidden="true">←</span> Back to Catalog</Link>
      <article className="book-detail">
        <div className="detail-cover" aria-label={`Cover placeholder for ${book.title}`}>
          <span>BOOK</span>
          <strong>{book.title}</strong>
        </div>
        <div className="detail-info">
          <span className="genre-badge">{book.genre?.name || 'Uncategorized'}</span>
          <h1>{book.title}</h1>
          <p className="detail-author">by <strong>{book.author}</strong></p>
          <dl className="detail-facts">
            {book.isbn && <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>}
            {book.genre?.name && <div><dt>Genre</dt><dd>{book.genre.name}</dd></div>}
            {publicationYear && <div><dt>Publication year</dt><dd>{publicationYear}</dd></div>}
            <div>
              <dt>Copies</dt>
              <dd className={copyCount > 0 ? 'copies-available' : 'copies-unavailable'}>
                {copyCount > 0 ? `${copyCount} in collection` : 'Unavailable'}
              </dd>
            </div>
          </dl>
          {book.description && (
            <section className="description">
              <h2>About this book</h2>
              <p>{book.description}</p>
            </section>
          )}
        </div>
      </article>
    </main>
  );
}

export default BookDetail;