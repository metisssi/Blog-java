import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api, tokenStorage } from './api';
import type { CurrentUser, RegisterData } from './api';
import { AuthContext } from './useAuth';
import type { AuthContextValue } from './useAuth';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState<boolean>(() => tokenStorage.get() !== null);

  useEffect(() => {
    if (tokenStorage.get() === null) {
      return;
    }
    api
      .me()
      .then(setUser)
      .catch(() => tokenStorage.clear())
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const { token } = await api.login(username, password);
    tokenStorage.set(token);
    setUser(await api.me());
  }, []);

  const register = useCallback(
    async (data: RegisterData) => {
      await api.register(data);
      await login(data.username, data.password);
    },
    [login],
  );

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAdmin: user?.roles.includes('ROLE_ADMIN') ?? false,
      login,
      register,
      logout,
    }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
