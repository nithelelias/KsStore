'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import LoginModal from './LoginModal';

interface AuthCtx {
  isLoggedIn: boolean;
  login: () => void;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx>({
  isLoggedIn: false,
  login: () => {},
  logout: () => {},
  refresh: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  const refresh = async () => {
    try {
      const res = await fetch('/api/auth/check');
      const data = await res.json();
      setIsLoggedIn(data.authenticated);
    } catch {
      setIsLoggedIn(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/check')
      .then((r) => r.json())
      .then((d) => { if (!cancelled) setIsLoggedIn(d.authenticated); })
      .catch(() => { if (!cancelled) setIsLoggedIn(false); });
    return () => { cancelled = true; };
  }, []);

  const login = () => setShowLogin(true);
  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, login, logout, refresh }}>
      {children}
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} onSuccess={refresh} />}
    </AuthContext.Provider>
  );
}
