import { useEffect, useState } from 'react';
import { getStoredToken } from '../services/api';
import { getMeRequest, loginRequest } from '../services/authService';
import { AuthContext } from './authContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;

    getMeRequest()
      .then((profile) => {
        setUser(profile);
      })
      .catch(() => {
        localStorage.removeItem('geoassist_token');
        sessionStorage.removeItem('geoassist_token');
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  async function login(email, password, rememberMe = true) {
    const data = await loginRequest(email, password);
    localStorage.removeItem('geoassist_token');
    sessionStorage.removeItem('geoassist_token');

    if (rememberMe) {
      localStorage.setItem('geoassist_token', data.token);
    } else {
      sessionStorage.setItem('geoassist_token', data.token);
    }

    const profile = await getMeRequest();
    setUser(profile);
    return profile;
  }

  async function refreshUser() {
    const profile = await getMeRequest();
    setUser(profile);
    return profile;
  }

  function logout() {
    localStorage.removeItem('geoassist_token');
    sessionStorage.removeItem('geoassist_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
