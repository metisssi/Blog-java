import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../useAuth';

export default function Layout() {
  const { user, loading, isAdmin, logout } = useAuth();

  return (
    <>
      <header className="header">
        <Link to="/" className="brand">
          Blog
        </Link>
        <nav className="nav">
          {loading ? null : user ? (
            <>
              <Link to="/posts/new">New post</Link>
              {isAdmin && <Link to="/admin">Admin</Link>}
              <span className="muted">{user.username}</span>
              <button className="link-button" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register">Sign up</Link>
            </>
          )}
        </nav>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
