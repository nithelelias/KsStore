import { notFound } from 'next/navigation';
import Link from 'next/link';
import ProductDetail from '@/components/ProductDetail';
import { getProduct, getProductPhotos, getConfig } from '@/lib/google';

export const dynamic = 'force-dynamic';

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, config] = await Promise.all([getProduct(id), getConfig()]);
  if (!product) notFound();
  const photos = product.CarpetaID ? await getProductPhotos(product.CarpetaID) : [];

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/catalog" className="text-gray-600 hover:text-gray-900">
            &#8592;
          </Link>
          <div className="w-8 h-8 bg-gray-900 text-white rounded-lg flex items-center justify-center font-bold text-xs shrink-0">
            KS
          </div>
          <h1 className="text-xl font-bold text-gray-900">{product.Nombre}</h1>
        </div>
      </header>
      <ProductDetail initialProduct={product} photos={photos} config={config} />
    </main>
  );
}
