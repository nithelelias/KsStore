'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Photo } from '@/lib/types';

export default function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (photos.length === 0) {
    return (
      <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
        Sin fotos
      </div>
    );
  }

  const goTo = (index: number) => {
    setCurrentIndex((index + photos.length) % photos.length);
  };

  return (
    <div className="space-y-2">
      <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
        <Image
          src={photos[currentIndex].url}
          alt={photos[currentIndex].name}
          fill
          className="object-contain"
          sizes="100vw"
          priority
        />
        {photos.length > 1 && (
          <>
            <button
              onClick={() => goTo(currentIndex - 1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full w-10 h-10 flex items-center justify-center"
            >
              &#8249;
            </button>
            <button
              onClick={() => goTo(currentIndex + 1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full w-10 h-10 flex items-center justify-center"
            >
              &#8250;
            </button>
          </>
        )}
      </div>
      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-2">
          {photos.map((photo, i) => (
            <button
              key={photo.id}
              onClick={() => setCurrentIndex(i)}
              className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${
                i === currentIndex ? 'border-blue-500' : 'border-transparent'
              }`}
            >
              <Image
                src={photo.url}
                alt={photo.name}
                fill
                className="object-cover"
                sizes="64px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
