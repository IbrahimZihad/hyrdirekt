interface Entry {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Entry>();

/**
 * Simple fixed-window in-memory rate limiter. In production behind multiple
 * instances, swap for Redis/Upstash using the same interface.
 */
export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || now > entry.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  if (entry.count >= limit) {
    return { ok: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
  }
  entry.count += 1;
  return { ok: true, retryAfter: 0 };
}

if (typeof setInterval !== "undefined") {
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of buckets) {
      if (now > entry.resetAt) buckets.delete(key);
    }
  }, 60_000);
  if (typeof timer === "object" && timer !== null) {
    const handle = timer as unknown as { unref?: () => void };
    handle.unref?.();
  }
}
