import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getConfig, createSession } from '@/lib/google';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { user, password } = await request.json();
    const config = await getConfig();

    if (user !== config.admin_user || password !== config.admin_password) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = await createSession();
    const cookieStore = await cookies();
    cookieStore.set('ks_session', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/',
      maxAge: 24 * 60 * 60,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('POST /api/auth/login error:', error);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
