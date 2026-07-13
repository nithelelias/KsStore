import { cookies } from 'next/headers';
import { validateSession } from './google';

export async function requireAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get('ks_session')?.value;
  if (!token) return false;
  return validateSession(token);
}
