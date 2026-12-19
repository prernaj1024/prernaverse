export type RateRule = {
  /** Distinct counter namespace, e.g. "live:ip:minute". */
  bucket: string;
  /** Who the counter belongs to: a client IP, or "global" for a site-wide cap. */
  key: string;
  limit: number;
  windowMs: number;
};

type Counter = { count: number; resetAt: number };

const MAX_ENTRIES = 10_000;

// Per server instance. On serverless hosts each warm instance keeps its own
// counters, so these limits are a floor, not a global guarantee.
const store = new Map<string, Counter>();

function prune(now: number) {
  for (const [key, counter] of store) {
    if (counter.resetAt <= now) store.delete(key);
  }
  if (store.size <= MAX_ENTRIES) return;
  const overflow = store.size - MAX_ENTRIES;
  let removed = 0;
  for (const key of store.keys()) {
    if (removed >= overflow) break;
    store.delete(key);
    removed += 1;
  }
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Consumes one hit from every rule. All rules must pass; if any is exhausted
 * nothing is consumed and the longest wait is returned.
 */
export function consumeRateLimit(rules: RateRule[]) {
  const now = Date.now();
  if (store.size > MAX_ENTRIES) prune(now);

  let retryAfterMs = 0;
  const counters: Array<[string, Counter]> = [];

  for (const rule of rules) {
    const id = `${rule.bucket}:${rule.key}`;
    let counter = store.get(id);
    if (!counter || counter.resetAt <= now) {
      counter = { count: 0, resetAt: now + rule.windowMs };
    }
    if (counter.count >= rule.limit) {
      retryAfterMs = Math.max(retryAfterMs, counter.resetAt - now);
    }
    counters.push([id, counter]);
  }

  if (retryAfterMs > 0) {
    return { ok: false as const, retryAfterSeconds: Math.ceil(retryAfterMs / 1000) };
  }

  for (const [id, counter] of counters) {
    counter.count += 1;
    store.set(id, counter);
  }
  return { ok: true as const };
}

export function rateLimitedResponse(retryAfterSeconds: number, message: string) {
  return Response.json(
    { error: "rate_limited", message },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
  );
}

export function envLimit(name: string, fallback: number) {
  const value = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export const MINUTE = 60_000;
export const DAY = 24 * 60 * MINUTE;

export function resetRateLimits() {
  store.clear();
}
