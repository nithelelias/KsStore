'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthProvider';

export default function FAB() {
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (!isLoggedIn) return null;

  const handleClick = async () => {
    if (loading) return;
    const nombre = window.prompt('Nombre del producto:');
    if (!nombre?.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: nombre.trim() }),
      });
      if (!res.ok) throw new Error('Failed');
      const product = await res.json();
      router.push(`/product/${product.ID}`);
    } catch {
      setLoading(false);
      window.alert('Error al crear producto');
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="fixed z-20 w-14 h-14 rounded-full bg-blue-600 text-white text-3xl font-light shadow-lg hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-60 disabled:cursor-wait
        bottom-6 left-1/2 -translate-x-1/2
        sm:bottom-6 sm:right-6 sm:left-auto sm:translate-x-0"
      aria-label="Nuevo producto"
    >
      {loading ? (
        <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
      ) : (
        '+'
      )}
    </button>
  );
}
