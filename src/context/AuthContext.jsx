import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as authApi from '../api/auth';
import { getToken } from '../api/client';

const AuthContext = createContext(null);
const USER_CACHE_KEY = 'lookin_user';

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(() => {
    const cached = localStorage.getItem(USER_CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  });
  const [loading, setLoading] = useState(() => !localStorage.getItem(USER_CACHE_KEY));

  const setUser = useCallback((next) => {
    if (next) localStorage.setItem(USER_CACHE_KEY, JSON.stringify(next));
    else localStorage.removeItem(USER_CACHE_KEY);
    setUserState(next);
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    // Cached user renders instantly; refresh in the background.
    authApi.getProfile()
      .then(setUser)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [setUser]);

  const login = useCallback(async (username, password) => {
    const loggedInUser = await authApi.login(username, password);
    setUser(loggedInUser);
    return loggedInUser;
  }, [setUser]);

  const register = useCallback(async (data) => {
    const newUser = await authApi.register(data);
    setUser(newUser);
    return newUser;
  }, [setUser]);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
  }, [setUser]);

  const updateUser = useCallback((updated) => {
    setUser(updated);
  }, [setUser]);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: !!user?.is_admin,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
