import { useEffect, useState } from 'react';

function SearchBar({ onSearch, resetKey = 0 }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    setValue('');
  }, [resetKey]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onSearch(value.trim());
    }, 400);

    return () => clearTimeout(timeoutId);
  }, [value, onSearch]);

  return (
    <div className="search-bar">
      <svg aria-hidden="true" className="search-icon" viewBox="0 0 24 24">
        <path d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Zm5.1-2.4 5.4 5.4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search by title or author..."
        aria-label="Search by book title or author"
      />
      {value && (
        <button type="button" className="clear-search" onClick={() => setValue('')} aria-label="Clear search">×</button>
      )}
    </div>
  );
}

export default SearchBar;