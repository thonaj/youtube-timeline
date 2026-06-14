import { useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkAuth = useCallback(async (userId) => {
    try {
      setLoading(true);

      // If we have a stored user from Google login, use it
      const storedUser = localStorage.getItem('yt_timeline_user');
      if (storedUser && !userId) {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setError(null);
        setLoading(false);
        return parsed;
      }

      // Otherwise check with the backend (pass userId if provided)
      const params = userId ? { userId } : {};
      const response = await authApi.getMe(params);
      const userData = response.data;
      setUser(userData);
      setError(null);
      setLoading(false);
      return userData;
    } catch (err) {
      setUser(null);
      setError(err.response?.data?.error || 'Failed to check authentication');
      setLoading(false);
      return null;
    }
  }, []);

  useEffect(() => {
    // On mount, check localStorage first
    const storedUser = localStorage.getItem('yt_timeline_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setLoading(false);
      } catch {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
      localStorage.removeItem('yt_timeline_user');
      localStorage.removeItem('yt_timeline_token');
      setUser(null);
      window.location.href = '/';
    } catch (err) {
      setError('Failed to logout');
    }
  }, []);

  return { user, loading, error, checkAuth, logout };
}
