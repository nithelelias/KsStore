import { NextResponse } from 'next/server';
import { getConfig } from '@/lib/google';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const config = await getConfig();
    return NextResponse.json(config);
  } catch (error) {
    console.error('GET /api/config error:', error);
    return NextResponse.json({ error: 'Failed to fetch config' }, { status: 500 });
  }
}
