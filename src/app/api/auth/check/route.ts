import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { validateSession } from '@/lib/google';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('ks_session')?.value;
    if (!token) {
      return NextResponse.json({ authenticated: false });
    }
    const valid = await validateSession(token);
    return NextResponse.json({ authenticated: valid });
  } catch (error) {
    console.error('GET /api/auth/check error:', error);
    return NextResponse.json({ authenticated: false });
  }
}
