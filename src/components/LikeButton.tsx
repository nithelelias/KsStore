'use client';

import { useState, useEffect } from 'react';

interface LikeButtonProps {
  productId: string;
  initialLikes: number;
}

export default function LikeButton({ productId, initialLikes }: LikeButtonProps) {
  const [liked, setLiked] = useState(false);
  const [total, setTotal] = useState(initialLikes);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    setLiked(localStorage.getItem(`like_${productId}`) === '1');
  }, [productId]);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const nextLiked = !liked;
    setLiked(nextLiked);
    setTotal((prev) => nextLiked ? prev + 1 : Math.max(0, prev - 1));

    // Scale animation
    setAnimating(true);
    setTimeout(() => setAnimating(false), 200);

    // Persist to localStorage
    if (nextLiked) {
      localStorage.setItem(`like_${productId}`, '1');
    } else {
      localStorage.removeItem(`like_${productId}`);
    }

    // Sync with server
    try {
      const res = await fetch(`/api/products/${productId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: nextLiked ? 'like' : 'unlike' }),
      });
      if (res.ok) {
        const { total: serverTotal } = await res.json();
        setTotal(serverTotal);
      }
    } catch {
      // Revert on failure
      setLiked(!nextLiked);
      setTotal(initialLikes);
      if (nextLiked) {
        localStorage.removeItem(`like_${productId}`);
      } else {
        localStorage.setItem(`like_${productId}`, '1');
      }
    }
  };

  return (
    <button
      onClick={handleClick}
      className="inline-flex flex-col items-center gap-0.5"
      aria-label={liked ? 'Quitar like' : 'Dar like'}
    >
      <span
        className={`text-2xl leading-none transition-transform duration-200 ${
          animating ? 'scale-125' : 'scale-100'
        } ${liked ? 'text-red-400' : 'text-white/80'}`}
      >
        {liked ? '♥' : '♡'}
      </span>
      <span className="text-xs text-white/80">{total}</span>
    </button>
  );
}
