import { useEffect, useState } from 'react';
import BookCard from './BookCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function BookGrid({ search = '', genreId = '' }) {
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('title');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({ limit: String(limit), page: String(page) });
      if (search) params.set('search', search);
      if (genreId) params.set('genreId', genreId);

      try {
        const response = await fetch(`${API_URL}/books?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(response.status === 404
            ? 'The books endpoint could not be found.'
            : 'Unable to load books. Please try again.');
        }
        const payload = await response.json();
        setBooks(Array.isArray(payload) ? payload : payload.data || []);
        setMeta(Array.isArray(payload) ? null : payload.meta || null);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message);
          setBooks([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchBooks();
    return () => controller.abort();
  }, [search, genreId, page]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, genreId]);



  const sortedBooks = [...books].sort((a, b) =>
    String(a[sortBy] || '').toLowerCase().localeCompare(
      String(b[sortBy] || '').toLowerCase(),
    ),
  );

  if (loading) {
    return (
      <div className="book-grid" aria-label="Loading books">
        {Array.from({ length: 6 }).map((_, index) => (
          <div className="book-card skeleton-card" key={index}>
            <div className="skeleton skeleton-badge" />
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-author" />
            <div className="skeleton skeleton-meta" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-card error-state" role="alert">
        <span className="state-icon">!</span>
        <h3>Couldn&apos;t load the catalog</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <div className="state-card empty-state">
        <span className="state-icon">⌕</span>
        <h3>No books found</h3>
        <p>Try a different search term or choose another genre.</p>
      </div>
    );
  }

  return (
    <>
      <div className="results-toolbar">
        <p>
          <strong>{meta?.total ?? sortedBooks.length}</strong>{' '}
          {meta?.total === 1 ? 'book' : 'books'} found
        </p>
        <label className="sort-control">
          Sort by
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="title">Title</option>
            <option value="author">Author</option>
          </select>
        </label>
        {meta && (
          <div className="pagination-controls">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page <= 1}
            >
              ◀ Prev
            </button>
            <span>
              Page {page} of {meta.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(p + 1, meta.totalPages))}
              disabled={page >= meta.totalPages}
            >
              Next ▶
            </button>
          </div>
        )}
      </div>
      <div className="book-grid">
        {sortedBooks.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </>
  );

}

export default BookGrid;
