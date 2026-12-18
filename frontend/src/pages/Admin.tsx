import { useEffect, useState } from 'react';
import { errorMessage, formatDate } from '../api';
import { adminApi } from '../adminApi';
import type { AdminUser } from '../adminApi';
import { useAuth } from '../useAuth';

export default function Admin() {
  const { user } = useAuth();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .listUsers()
      .then(setUsers)
      .catch((err) => setError(errorMessage(err)));
  }, []);

  async function handleToggleRole(target: AdminUser) {
    const newRole = target.role === 'ADMIN' ? 'USER' : 'ADMIN';
    if (!window.confirm(`Change role of ${target.username} to ${newRole}?`)) {
      return;
    }
    setActionError(null);
    try {
      const updated = await adminApi.setRole(target.id, newRole);
      setUsers((previous) =>
        previous ? previous.map((item) => (item.id === updated.id ? updated : item)) : previous,
      );
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  async function handleDelete(target: AdminUser) {
    if (
      !window.confirm(
        `Delete ${target.username}? All their posts and comments will be deleted too.`,
      )
    ) {
      return;
    }
    setActionError(null);
    try {
      await adminApi.deleteUser(target.id);
      setUsers((previous) =>
        previous ? previous.filter((item) => item.id !== target.id) : previous,
      );
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  if (error) {
    return <p className="error">{error}</p>;
  }
  if (users === null) {
    return <p className="muted">Loading...</p>;
  }

  return (
    <>
      <h1>Users ({users.length})</h1>
      {actionError && <p className="error">{actionError}</p>}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Registered</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.map((item) => {
              const isSelf = item.username === user?.username;
              return (
                <tr key={item.id}>
                  <td>
                    {item.username}
                    {isSelf && <span className="muted"> (you)</span>}
                  </td>
                  <td>{item.email}</td>
                  <td>{item.role}</td>
                  <td>{formatDate(item.createdAt)}</td>
                  <td className="row-actions">
                    <button
                      className="small"
                      disabled={isSelf}
                      onClick={() => handleToggleRole(item)}
                    >
                      {item.role === 'ADMIN' ? 'Make user' : 'Make admin'}
                    </button>
                    <button
                      className="danger small"
                      disabled={isSelf}
                      onClick={() => handleDelete(item)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
