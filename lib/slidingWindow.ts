import { allow } from "@/lib/ratelimit";

// Per-visitor sliding-window limit for /api/chat.
// With UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN set, the window lives in Upstash Redis (a sorted set per visitor).
// Without them it falls back to lib/ratelimit.ts (Neon, then an in-memory count), so local runs and previews just work.
export async function slidingAllow(bucket: string, key: string, max: number, windowSec: number): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const k = `rl:${bucket}:${key}`, now = Date.now();
      const r = await fetch(`${url}/pipeline`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify([["ZREMRANGEBYSCORE", k, 0, now - windowSec * 1000], ["ZCARD", k], ["ZADD", k, now, `${now}-${Math.random().toString(36).slice(2, 8)}`], ["EXPIRE", k, windowSec]]),
        signal: AbortSignal.timeout(1500),
      });
      if (r.ok) { const j = (await r.json()) as { result: number }[]; return Number(j[1]?.result ?? 0) < max; }
    } catch { /* fall through */ }
  }
  return allow(bucket, key, max, windowSec);
}
