'use client';

import { useRef } from 'react';
import { useAuth } from './AuthProvider';

export default function CatalogHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const { isLoggedIn, login, logout } = useAuth();
  const taps = useRef<number[]>([]);

  const handleTap = () => {
    const now = Date.now();
    taps.current = taps.current.filter((t) => now - t < 800);
    taps.current.push(now);
    if (taps.current.length >= 3) {
      taps.current = [];
      login();
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-gray-900 text-white rounded-lg flex items-center justify-center font-bold text-sm shrink-0">
          KS
        </div>
        <div>
          <h1
            className="text-xl font-bold text-gray-900 select-none"
            onClick={handleTap}
          >
            {title}
          </h1>
          <div className="flex items-center gap-2">
            <p className="text-sm text-gray-500">{subtitle}</p>
            {isLoggedIn && (
              <button
                onClick={logout}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                logout
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
