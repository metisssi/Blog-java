import type { ReactNode } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../useAuth';

export default function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return <p className="muted">Loading...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin) {
    return (
      <>
        <p className="error">This page is for administrators only.</p>
        <Link to="/">Back to posts</Link>
      </>
    );
  }
  return <>{children}</>;
}
