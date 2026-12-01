import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Feeds the night-sky background: one star per real visit in the last 30 days.
// Only what the stats page already shows is sent: country, page, traffic source and when.
// No visitor IDs, no IP addresses, no cities. The site never stores them.
export const dynamic = "force-dynamic";

const SOURCES: Record<string, string> = { "linkedin.com": "LinkedIn", "lnkd.in": "LinkedIn", "github.com": "GitHub", "google.com": "Google", "bing.com": "Bing", "duckduckgo.com": "DuckDuckGo", "t.co": "X", "x.com": "X", "twitter.com": "X", "facebook.com": "Facebook", "reddit.com": "Reddit", "dev.to": "dev.to" };
const source = (h: string | null) => {
  if (!h) return "a direct visit";
  const host = h.replace(/^www\./, "").toLowerCase();
  if (host.endsWith("bijay-paudel.com.np")) return "a direct visit";
  return SOURCES[host] || SOURCES[host.split(".").slice(-2).join(".")] || host;
};

type Out = { v: { t: string; c: string; p: string; s: string }[]; n: number };
let cache: { at: number; out: Out } | null = null;

export async function GET() {
  if (db && (!cache || Date.now() - cache.at > 5 * 60_000)) {
    try {
      // first page view of each visitor per day (the visitor ID changes daily), newest 160
      const rows = await db`SELECT t, country, path, referrer_host FROM (
          SELECT DISTINCT ON (visitor_id) ts t, country, path, referrer_host
          FROM raw.pageviews WHERE ts > now() - interval '30 days' AND visitor_id IS NOT NULL
          ORDER BY visitor_id, ts) x ORDER BY t DESC LIMIT 160`;
      cache = {
        at: Date.now(),
        out: {
          n: rows.length,
          v: rows.map((r) => ({ t: new Date(r.t as string).toISOString(), c: ((r.country as string) || "").toUpperCase().slice(0, 2), p: (r.path as string) || "/", s: source(r.referrer_host as string | null) })),
        },
      };
    } catch {
      cache = { at: Date.now(), out: { v: [], n: 0 } };
    }
  }
  return NextResponse.json(cache?.out || { v: [], n: 0 }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
