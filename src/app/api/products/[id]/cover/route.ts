import { NextResponse } from 'next/server';
import { getProductCover } from '@/lib/google';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const url = await getProductCover(id);
    if (!url) {
      return NextResponse.json({ url: null });
    }
    return NextResponse.json({ url });
  } catch (error) {
    console.error('GET /api/products/[id]/cover error:', error);
    return NextResponse.json({ url: null });
  }
}
