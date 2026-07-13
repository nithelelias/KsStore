import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { deleteSession } from '@/lib/google';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('ks_session')?.value;
    if (token) await deleteSession(token);

    cookieStore.set('ks_session', '', { maxAge: 0, path: '/' });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('POST /api/auth/logout error:', error);
    return NextResponse.json({ error: 'Logout failed' }, { status: 500 });
  }
}
