/**
 * NotFoundPage.jsx
 *
 * Catch-all 404 page for unknown routes.
 */

import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="page">
      <div className="empty-state empty-state--centered">
        <h1 className="not-found__code">404</h1>
        <h2>Page Not Found</h2>
        <p>The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn btn--primary">
          <Home size={18} /> Back to Home
        </Link>
      </div>
    </div>
  );
}
