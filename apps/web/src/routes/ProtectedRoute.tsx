import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../features/auth/AuthContext';

export function ProtectedRoute() {
  const location = useLocation();
  const { isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <section className="mx-auto flex min-h-[calc(100vh-73px)] max-w-7xl items-center px-6">
        <p className="text-sm uppercase tracking-[0.24em] text-archive-rose">
          Restoring session
        </p>
      </section>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
