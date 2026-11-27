import { useCallback, useEffect, useState } from 'react';

import BookGrid from '../components/BookGrid';
import SearchBar from '../components/SearchBar';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function HomePage() {
  // Shared search and genre filter state
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [resetKey, setResetKey] = useState(0);

  // Genre data
  const [genres, setGenres] = useState([]);
  const [genreLoading, setGenreLoading] = useState(true);
  const [genreError, setGenreError] = useState('');

  const loadGenres = useCallback(async (signal) => {
    setGenreLoading(true);
    setGenreError('');

    try {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          const response = await fetch(`${API_URL}/genres`, { signal });
          if (!response.ok) {
            throw new Error(`Failed to load genres (${response.status})`);
          }

          const data = await response.json();
          setGenres(Array.isArray(data) ? data : data.data || []);
          setGenreError('');
          return;
        } catch (error) {
          if (signal?.aborted) return;
          if (attempt === 2) {
            setGenreError(error.message || 'Failed to load genres');
            return;
          }

          await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
        }
      }
    } finally {
      if (!signal?.aborted) setGenreLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadGenres(controller.signal);
    return () => controller.abort();
  }, [loadGenres]);

  return (
    <div className="home-page">

      {/* Header */}
      <header className="navbar">
        <div className="logo">
          📚 Library Management System
        </div>

        <nav>
          <a href="/">Home</a>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div>
          <h1>Discover Your Next Favourite Book</h1>

          <p>
            Explore our library collection and find books
            that inspire, educate and entertain you.
          </p>
        </div>
      </section>

      {/* Catalog Section */}
      <main className="catalog-container">

        <div className="catalog-heading">
          <h2>Explore Our Books</h2>

          <p>
            Browse our collection or search for a specific book.
          </p>
        </div>

        {/* Search and Genre Filter */}
        <div className="filters">

          <SearchBar onSearch={setSearch} resetKey={resetKey} />

          <select
            value={genreId}
            onChange={(event) => setGenreId(event.target.value)}
            disabled={genreLoading}
            aria-label="Filter by genre"
          >
            <option value="">All Genres</option>

            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
          {(search || genreId) && (
            <button
              type="button"
              className="reset-button"
              onClick={() => {
                setGenreId('');
                setSearch('');
                setResetKey((key) => key + 1);
              }}
            >
              Reset filters
            </button>
          )}

        </div>

        {genreError && (
          <div className="error-message" role="alert">
            <p>{genreError}</p>
            <button type="button" onClick={() => void loadGenres()} disabled={genreLoading}>
              {genreLoading ? 'Retrying…' : 'Try again'}
            </button>
          </div>
        )}

        {/* Book Listing */}
        <BookGrid
          search={search}
          genreId={genreId}
        />

      </main>

      {/* Footer */}
      <footer className="footer">
        <p>Library Management System © 2026</p>
      </footer>

    </div>
  );
}

export default HomePage;