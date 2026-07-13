import CatalogGrid from '@/components/CatalogGrid';
import CatalogHeader from '@/components/CatalogHeader';
import FAB from '@/components/FAB';
import { Product } from '@/lib/types';
import { getProducts, getConfig, validateSession } from '@/lib/google';
import { cookies } from 'next/headers';
import { APP_SUBTITLE, APP_TITLE } from '../values';

export const dynamic = 'force-dynamic';

export default async function CatalogPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('ks_session')?.value;
  const isAdmin = token ? await validateSession(token) : false;
  const [products, config] = await Promise.all([getProducts(isAdmin), getConfig()]);
  const title = config.page_title || APP_TITLE;
  const subtitle = config.page_subtitle || APP_SUBTITLE;

  return (
    <main className="min-h-screen bg-gray-50">
      <CatalogHeader title={title} subtitle={subtitle} />
      <div className="max-w-7xl mx-auto px-4 py-6">
        {products.length === 0 ? (
          <p className="text-center text-gray-500 py-12">No hay productos disponibles</p>
        ) : (
          <CatalogGrid products={products} />
        )}
      </div>
      <FAB />
    </main>
  );
}
