const DEFAULT_TTL_MS = 120_000; // 2 minutes

const store = new Map<string, { data: unknown; expiresAt: number }>();

function getTTL(): number {
  const v = process.env.CACHE_TTL_SECONDS;
  return v ? Number(v) * 1000 : DEFAULT_TTL_MS;
}

export async function cached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const entry = store.get(key);
  if (entry && entry.expiresAt > now) return entry.data as T;

  const data = await fetcher();
  store.set(key, { data, expiresAt: now + getTTL() });
  return data;
}

export function cacheInvalidate(pattern: string) {
  for (const key of store.keys()) {
    if (key.startsWith(pattern)) store.delete(key);
  }
}
