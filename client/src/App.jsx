import { Routes, Route, Link } from 'react-router-dom';

import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';

function App() {
  return (
    <Routes>
      {/* Home page */}
      <Route path="/" element={<HomePage />} />

      {/* Individual book details */}
      <Route path="/books/:id" element={<BookDetail />} />

      {/* Page not found */}
      <Route
        path="*"
        element={
          <div>
            <h1>404 - Page Not Found</h1>
            <Link to="/">Return Home</Link>
          </div>
        }
      />
    </Routes>
  );
}

export default App;