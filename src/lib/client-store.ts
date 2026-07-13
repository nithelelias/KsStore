'use client';

// ponytail: simple TTL cache for client-side cover images
const DEFAULT_TTL = 120_000; // 2 min
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const store = new Map<string, { data: any; expiresAt: number }>();

function ttl() {
  const v = process.env.NEXT_PUBLIC_CACHE_TTL_SECONDS;
  return v ? Number(v) * 1000 : DEFAULT_TTL;
}

function get<T>(key: string): T | undefined {
  const e = store.get(key);
  if (e && e.expiresAt > Date.now()) return e.data as T;
  store.delete(key);
  return undefined;
}

function set(key: string, data: unknown) {
  store.set(key, { data, expiresAt: Date.now() + ttl() });
}

export async function fetchCover(id: string, fetcher: () => Promise<string | null>): Promise<string | null> {
  const cached = get<string | null>(`cover:${id}`);
  if (cached !== undefined) return cached;
  const data = await fetcher();
  set(`cover:${id}`, data);
  return data;
}
