import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { BrandLogo } from './BrandLogo';

/**
 * Guards private routes (e.g., Dashboard).
 * Displays a gentle loading screen while restoring a persisted session,
 * and redirects unauthenticated visitors to /login.
 */
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4 px-4"
        style={{ backgroundColor: 'var(--bg-soft)' }}
        role="status"
        aria-live="polite"
      >
        <div className="animate-pulse">
          <BrandLogo size="lg" />
        </div>
        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
          <span
            className="inline-block w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'var(--pink-primary)', borderTopColor: 'transparent' }}
            aria-hidden="true"
          />
          <span>Loading your workspace…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
