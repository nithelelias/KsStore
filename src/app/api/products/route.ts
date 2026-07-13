import { NextResponse } from 'next/server';
import { getProducts, addProduct } from '@/lib/google';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const isAdmin = await requireAdmin();
    const products = await getProducts(isAdmin);
    return NextResponse.json(products);
  } catch (error) {
    console.error('GET /api/products error:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!await requireAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { nombre } = await request.json();
    if (!nombre || typeof nombre !== 'string') {
      return NextResponse.json({ error: 'Nombre required' }, { status: 400 });
    }
    const product = await addProduct(nombre);
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('POST /api/products error:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
