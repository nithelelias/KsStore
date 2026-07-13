'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Product, Photo } from '@/lib/types';
import { useAuth } from './AuthProvider';
import LikeButton from './LikeButton';

const ESTADOS = ['Disponible', 'Apartado', 'Vendido', 'No disponible'];

const estadoColors: Record<string, string> = {
  Disponible: 'bg-green-100 text-green-800',
  Apartado: 'bg-yellow-100 text-yellow-800',
  Vendido: 'bg-red-100 text-red-800',
  'No disponible': 'bg-gray-100 text-gray-800',
};

export default function ProductDetail({
  initialProduct,
  photos,
  config,
}: {
  initialProduct: Product;
  photos: Photo[];
  config: Record<string, string>;
}) {
  const { isLoggedIn } = useAuth();
  const [product, setProduct] = useState(initialProduct);
  const [photoList, setPhotoList] = useState(photos);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  const [descDraft, setDescDraft] = useState('');
  const [expanded, setExpanded] = useState(false);

  const update = async (fields: Partial<Omit<Product, 'ID'>>) => {
    const res = await fetch(`/api/products/${product.ID}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    });
    if (res.ok) {
      const updated = await res.json();
      setProduct(updated);
    }
  };

  const promptField = (label: string, current: string) => {
    const next = window.prompt(`${label}:`, current);
    if (next !== null && next !== current) update({ [label === 'Descripcion' ? 'Descripcion' : label === 'Precio' ? 'Precio' : label === 'Tags' ? 'Tags' : label]: label === 'Precio' ? Number(next) || 0 : next });
  };

  const cycleEstado = () => {
    const idx = ESTADOS.indexOf(product.Estado);
    const next = ESTADOS[(idx + 1) % ESTADOS.length];
    update({ Estado: next as Product['Estado'] });
  };

  const togglePublico = () => {
    update({ Publico: product.Publico === 'TRUE' ? 'FALSE' : 'TRUE' });
  };

  const handleUpload = async (file: File) => {
    if (!product.CarpetaID) {
      window.alert('Producto no tiene CarpetaID configurada');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`/api/products/${product.ID}/photos`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const newPhoto = await res.json();
        setPhotoList((prev) => [...prev, newPhoto]);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (photoId: string) => {
    if (!window.confirm('Eliminar foto?')) return;
    const res = await fetch(`/api/products/${product.ID}/photos?photoId=${photoId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setPhotoList((prev) => prev.filter((p) => p.id !== photoId));
      if (currentIndex >= photoList.length - 1) setCurrentIndex(Math.max(0, photoList.length - 2));
    }
  };

  const setPortada = (photoName: string) => {
    update({ FotoPortada: photoName });
  };

  const goTo = (i: number) => setCurrentIndex((i + photoList.length) % photoList.length);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Photos */}
      <div className="space-y-2">
        <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
          {photoList.length > 0 ? (
            <>
              <Image
                src={photoList[currentIndex].url}
                alt={photoList[currentIndex].name}
                fill
                className="object-contain"
                sizes="100vw"
                priority
              />
              {isLoggedIn && (
                <div className="absolute top-2 right-2 flex flex-col gap-2">
                  <button
                    onClick={() => handleDelete(photoList[currentIndex].id)}
                    className="bg-red-500 text-white w-8 h-8 rounded-full text-sm flex items-center justify-center"
                  >
                    &#128465;
                  </button>
                  <button
                    onClick={() => setPortada(photoList[currentIndex].name)}
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      product.FotoPortada === photoList[currentIndex].name
                        ? 'bg-blue-600 text-white'
                        : 'bg-white/80 text-gray-700'
                    }`}
                  >
                    Portada
                  </button>
                </div>
              )}
              {photoList.length > 1 && (
                <>
                  <button onClick={() => goTo(currentIndex - 1)} className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full w-10 h-10 flex items-center justify-center">&#8249;</button>
                  <button onClick={() => goTo(currentIndex + 1)} className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full w-10 h-10 flex items-center justify-center">&#8250;</button>
                </>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">Sin fotos</div>
          )}
        </div>
        {photoList.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {photoList.map((photo, i) => (
              <button
                key={photo.id}
                onClick={() => setCurrentIndex(i)}
                className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${i === currentIndex ? 'border-blue-500' : 'border-transparent'}`}
              >
                <Image src={photo.url} alt={photo.name} fill className="object-cover" sizes="64px" />
              </button>
            ))}
          </div>
        )}
        {isLoggedIn && (
          <label className="block">
            <span className="text-xs text-blue-600 cursor-pointer">
              {uploading ? 'Subiendo...' : '+ Agregar foto'}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(file);
                e.target.value = '';
              }}
            />
          </label>
        )}
      </div>

      {/* Data */}
      <div className="relative bg-white rounded-lg shadow p-4 space-y-4">
        <div className="absolute top-3 right-3 bg-black/40 rounded-full px-2 py-1">
          <LikeButton productId={product.ID} initialLikes={product.Likes} />
        </div>
        <div className="flex items-center justify-between">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${estadoColors[product.Estado] || 'bg-gray-100 text-gray-800'}`}>
            {product.Estado}
          </span>
          {isLoggedIn && (
            <button onClick={cycleEstado} className="text-gray-400 hover:text-blue-500 text-sm" aria-label="Editar estado">&#9998;</button>
          )}
        </div>

        <div className="flex items-center justify-between">
          <p className={`text-2xl font-bold ${product.Precio ? 'text-gray-900' : 'text-gray-400 italic'}`}>
            {product.Precio || (isLoggedIn ? 'Agregar precio' : 'Sin precio')}
          </p>
          {isLoggedIn && (
            <button onClick={() => promptField('Precio', String(product.Precio))} className="text-gray-400 hover:text-blue-500 text-sm" aria-label="Editar precio">&#9998;</button>
          )}
        </div>

        {/* Description */}
        {isLoggedIn && editingDesc ? (
          <div className="space-y-2">
            <textarea
              value={descDraft}
              onChange={(e) => setDescDraft(e.target.value)}
              rows={6}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-gray-900"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={() => { update({ Descripcion: descDraft }); setEditingDesc(false); }}
                className="text-xs bg-gray-900 text-white px-3 py-1 rounded-lg"
              >
                Guardar
              </button>
              <button
                onClick={() => setEditingDesc(false)}
                className="text-xs text-gray-500 px-3 py-1 rounded-lg"
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : product.Descripcion ? (
          <div>
            {isLoggedIn ? (
              <div className="flex items-start justify-between gap-2">
                <p className="text-gray-600 whitespace-pre-wrap">{product.Descripcion}</p>
                <button
                  onClick={() => { setDescDraft(product.Descripcion); setEditingDesc(true); }}
                  className="text-gray-400 hover:text-blue-500 text-sm mt-1 shrink-0"
                  aria-label="Editar descripcion"
                >&#9998;</button>
              </div>
            ) : (
              <>
                <p className={`text-gray-600 whitespace-pre-wrap ${!expanded ? 'line-clamp-5' : ''}`}>
                  {product.Descripcion}
                </p>
                {product.Descripcion && (
                  <button
                    onClick={() => setExpanded(!expanded)}
                    className="text-sm text-blue-600 mt-1 hover:underline"
                  >
                    {expanded ? 'ver menos' : 'ver mas'}
                  </button>
                )}
              </>
            )}
          </div>
        ) : isLoggedIn ? (
          <button
            onClick={() => { setDescDraft(''); setEditingDesc(true); }}
            className="text-xs text-gray-400 hover:text-blue-500"
          >
            + Agregar descripcion
          </button>
        ) : null}

        {isLoggedIn && (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-gray-400">Tags:</span>
                {product.Tags ? (
                  product.Tags.split(',').map((t) => t.trim()).filter(Boolean).map((tag) => (
                    <span key={tag} className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">{tag}</span>
                  ))
                ) : (
                  <span className="italic text-xs text-gray-400">vacio</span>
                )}
              </div>
              <button onClick={() => promptField('Tags', product.Tags)} className="text-gray-400 hover:text-blue-500 text-sm" aria-label="Editar tags">&#9998;</button>
            </div>
            <button
              onClick={togglePublico}
              className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                product.Publico === 'TRUE'
                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                  : 'bg-red-100 text-red-700 hover:bg-red-200'
              }`}
            >
              {product.Publico === 'TRUE' ? 'Publico: Visible' : 'Publico: Oculto'}
            </button>
          </>
        )}
      </div>

      {/* Tags (visible to everyone) */}
      {product.Tags && (
        <div className="flex flex-wrap gap-2">
          {product.Tags.split(',').map((t) => t.trim()).filter(Boolean).map((tag) => (
            <span key={tag} className="px-3 py-1 rounded-full text-sm font-medium bg-gray-200 text-gray-700">
              {tag}
            </span>
          ))}
        </div>
      )}

      {product.Estado === 'Disponible' && !isLoggedIn && (
        <button
          onClick={() => {
            const phone = config.whatsapp_number?.replace(/[^0-9]/g, '');
            if (!phone) {
              window.alert('WhatsApp no configurado');
              return;
            }
            const msg = encodeURIComponent(
              `Hola, estoy interesado en el producto "${product.Nombre}" (S/ ${product.Precio}). ¿Está disponible?\n\n${window.location.href}`
            );
            window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
          }}
          className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          Estoy interesado
        </button>
      )}
    </div>
  );
}
