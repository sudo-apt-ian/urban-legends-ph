import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { API } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ul_token'));
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('ul_token')));

  useEffect(() => {
    let active = true;

    async function load() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await API.auth.me();
        if (!active) return;
        setAdmin(data.admin);
      } catch {
        if (!active) return;
        localStorage.removeItem('ul_token');
        setToken(null);
        setAdmin(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    function onLogout() {
      setToken(null);
      setAdmin(null);
    }
    window.addEventListener('ul:logout', onLogout);
    return () => window.removeEventListener('ul:logout', onLogout);
  }, []);

  async function login(email, password) {
    const { data } = await API.auth.login(email, password);
    localStorage.setItem('ul_token', data.token);
    setToken(data.token);
    setAdmin(data.admin);
    return data.admin;
  }

  function logout() {
    localStorage.removeItem('ul_token');
    setToken(null);
    setAdmin(null);
  }

  const value = useMemo(
    () => ({ token, admin, loading, isAdmin: Boolean(token), login, logout }),
    [token, admin, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}