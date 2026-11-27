// Short-lived, bounded, per-isolate cache for public catalogue data only.
const entries = new Map<string, { expires: number; value: unknown }>();
const TTL = 60_000;
const MAX = 256;
export async function publicRead<T>(scope: string, key: unknown[], load: () => Promise<T>): Promise<T> {
  const id = JSON.stringify([scope, ...key]);
  const now = Date.now();
  const existing = entries.get(id);
  if (existing && existing.expires > now) {
    console.log(JSON.stringify({event: 'store_public_cache', scope, kind: key[0], hit: true}));
    return existing.value as T;
  }
  if (existing) entries.delete(id);
  // Never share pending promises or request-owned I/O across Worker requests.
  // Concurrent misses load independently; only successful resolved data is cached.
  const value = await load();
  if (!entries.has(id)) {
    while (entries.size >= MAX) entries.delete(entries.keys().next().value!);
  }
  entries.set(id, {expires: Date.now() + TTL, value});
  return value;
}
// SQLite default LIKE folds ASCII only; non-ASCII remains case-sensitive.
export function asciiFold(value: string): string {
  return value.replace(/[A-Z]/g, c => c.toLowerCase());
}
