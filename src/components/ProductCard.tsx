'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/lib/types';
import { fetchCover } from '@/lib/client-store';
import LikeButton from './LikeButton';

const estadoColors: Record<string, string> = {
  Disponible: 'bg-green-100 text-green-800',
  Apartado: 'bg-yellow-100 text-yellow-800',
  Vendido: 'bg-red-100 text-red-800',
  'No disponible': 'bg-gray-100 text-gray-800',
};

export default function ProductCard({ product }: { product: Product }) {
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          fetchCover(product.ID, () =>
            fetch(`/api/products/${product.ID}/cover`)
              .then((r) => r.json())
              .then((d) => d.url as string | null)
          ).then(setCoverUrl).catch(() => setCoverUrl(null));
        }
      },
      { rootMargin: '200px' } // ponytail: preload 200px before visible
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [product.ID]);

  return (
    <Link href={`/product/${product.ID}`} className="block h-full">
      <div ref={ref} className={`h-full bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow ${product.Publico === 'FALSE' ? 'opacity-50 border-2 border-red-400' : ''}`}>
        <div className="aspect-square relative bg-gray-100">
          {product.Publico === 'FALSE' && (
            <div className="absolute top-2 left-2 z-10 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              Oculto
            </div>
          )}
          {coverUrl ? (
            <Image
              src={coverUrl}
              alt={product.Nombre}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
              Sin foto
            </div>
          )}
          <div className="absolute bottom-2 right-2 bg-black/40 rounded-full px-2 py-1">
            <LikeButton productId={product.ID} initialLikes={product.Likes} />
          </div>
        </div>
        <div className="p-3">
          <h3 className="font-medium text-gray-900 truncate">{product.Nombre}</h3>
          <p className="text-lg font-bold text-gray-700 mt-1">
            {product.Precio}
          </p>
          {product.Descripcion && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-3">{product.Descripcion}</p>
          )}
          <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-xs font-medium ${estadoColors[product.Estado] || 'bg-gray-100 text-gray-800'}`}>
            {product.Estado}
          </span>
          {product.Tags && (
            <div className="flex flex-wrap flex-row-reverse justify-end gap-1 mt-2">
              {product.Tags.split(',').map((t) => t.trim()).filter(Boolean).map((tag) => (
                <span key={tag} className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
