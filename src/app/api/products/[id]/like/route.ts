import { NextResponse } from 'next/server';
import { toggleLike } from '@/lib/google';

export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { action } = await request.json();
    if (action !== 'like' && action !== 'unlike') {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
    const total = await toggleLike(id, action);
    return NextResponse.json({ total });
  } catch (error) {
    console.error('POST /api/products/[id]/like error:', error);
    return NextResponse.json({ error: 'Failed to toggle like' }, { status: 500 });
  }
}
