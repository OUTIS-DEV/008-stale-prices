/**
 * A small in-memory response cache with a time-to-live.
 *
 * Building a product page means converting prices and copying tasting notes,
 * and the product pages take most of the shop's traffic, so the API keeps
 * finished response bodies here for a few minutes.
 */
export type CacheHit<T> = { value: T; ageMs: number };

export function createResponseCache<T>({ ttlMs, now = Date.now }: { ttlMs: number; now?: () => number }) {
  const entries = new Map<string, { value: T; storedAt: number }>();

  return {
    ttlMs,
    get(key: string): CacheHit<T> | undefined {
      const entry = entries.get(key);
      if (!entry) return undefined;
      const ageMs = now() - entry.storedAt;
      if (ageMs >= ttlMs) {
        entries.delete(key);
        return undefined;
      }
      return { value: entry.value, ageMs };
    },
    set(key: string, value: T): void {
      entries.set(key, { value, storedAt: now() });
    },
    delete(key: string): boolean {
      return entries.delete(key);
    },
    clear(): void {
      entries.clear();
    },
    /** What is cached right now, for GET /api/_debug/cache. */
    snapshot(): { key: string; ageSeconds: number }[] {
      return [...entries].map(([key, entry]) => ({ key, ageSeconds: Math.round((now() - entry.storedAt) / 1000) }));
    },
  };
}

export type ResponseCache<T> = ReturnType<typeof createResponseCache<T>>;
