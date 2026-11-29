import type { Metadata } from "next";
import { db } from "@/lib/db";
import StatsView from "@/components/stats/StatsView";
import type { StatsData } from "@/components/stats/types";

// Public stats for this website, served from the reporting layer that GitHub Actions rebuilds every night.
export const revalidate = 600; // refresh at most every 10 minutes

const title = "Site stats · the pipeline behind this portfolio";
const description =
  "Live traffic stats for bijay-paudel.com.np, built by its own data pipeline: page views → Postgres raw layer → nightly GitHub Actions rollup → reporting tables → this page.";
export const metadata: Metadata = {
  title: `${title} · Bijay Paudel`,
  description,
  alternates: { canonical: "/stats" },
  openGraph: { type: "website", url: "/stats", title, description, images: [{ url: "/og-card.png", width: 1200, height: 630 }] },
};

const CT = "America/Chicago";
const n = (v: unknown) => Number(v || 0);
const iso = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v).slice(0, 10));
const ts = (v: unknown) => (v ? (v instanceof Date ? v.toISOString() : String(v)) : null);
type Row = Record<string, unknown>;
const kv = (rows: Row[], k: string) => rows.map((r) => ({ k: String(r[k]), v: n(r.v) }));

async function load(): Promise<StatsData | null> {
  if (!db) return null;
  try {
    const [kpi, series, pages, sources, countries, devices, today, runs, since, rep] = await Promise.all([
      db`SELECT COALESCE(SUM(views),0) v, COALESCE(SUM(visitors),0) u FROM reporting.daily_traffic WHERE day > (now() AT TIME ZONE ${CT})::date - 30`,
      db`SELECT d::date AS day, COALESCE(t.views,0) views, COALESCE(t.visitors,0) visitors FROM generate_series((now() AT TIME ZONE ${CT})::date - 90, (now() AT TIME ZONE ${CT})::date - 1, interval '1 day') d
         LEFT JOIN reporting.daily_traffic t ON t.day = d::date ORDER BY 1`,
      db`SELECT path, SUM(views) v FROM reporting.daily_pages WHERE day > (now() AT TIME ZONE ${CT})::date - 30 GROUP BY path ORDER BY v DESC LIMIT 8`,
      db`SELECT source, SUM(visits) v FROM reporting.daily_sources WHERE day > (now() AT TIME ZONE ${CT})::date - 30 GROUP BY source ORDER BY v DESC LIMIT 8`,
      db`SELECT country, SUM(visitors) v FROM reporting.daily_countries WHERE day > (now() AT TIME ZONE ${CT})::date - 30 GROUP BY country ORDER BY v DESC LIMIT 12`,
      db`SELECT device, SUM(visitors) v FROM reporting.daily_devices WHERE day > (now() AT TIME ZONE ${CT})::date - 30 GROUP BY device ORDER BY v DESC`,
      db`SELECT COUNT(*) v, COUNT(DISTINCT visitor_id) u FROM raw.pageviews WHERE ts >= ((now() AT TIME ZONE ${CT})::date)::timestamp AT TIME ZONE ${CT}`,
      db`SELECT status, started_at, finished_at, raw_rows FROM ops.pipeline_runs ORDER BY id DESC LIMIT 30`,
      db`SELECT MIN(ts) t, COUNT(*) total FROM raw.pageviews`,
      db`SELECT (SELECT COUNT(*) FROM reporting.daily_traffic) + (SELECT COUNT(*) FROM reporting.daily_pages) + (SELECT COUNT(*) FROM reporting.daily_sources)
              + (SELECT COUNT(*) FROM reporting.daily_countries) + (SELECT COUNT(*) FROM reporting.daily_devices) AS n`,
    ]);
    // these two can fail on their own (older database without the topics table) without breaking the page
    const topics = await db`SELECT topic, SUM(questions) v FROM reporting.daily_topics WHERE day > (now() AT TIME ZONE ${CT})::date - 30 GROUP BY topic ORDER BY v DESC LIMIT 8`.catch(() => []);
    // day-of-week × hour, read straight from the raw events (last 30 days, Central time)
    const heat = await db`SELECT EXTRACT(ISODOW FROM ts AT TIME ZONE ${CT})::int dow, EXTRACT(HOUR FROM ts AT TIME ZONE ${CT})::int hour, COUNT(*) v
                          FROM raw.pageviews WHERE ts > now() - interval '30 days' GROUP BY 1, 2`.catch(() => []);
    // clicks that matter: nightly table for past days + today's raw clicks, so it's live
    const clicks = await db`SELECT kind, SUM(c)::int v FROM (
                              SELECT kind, clicks c FROM reporting.daily_clicks WHERE day > (now() AT TIME ZONE ${CT})::date - 30 AND day < (now() AT TIME ZONE ${CT})::date
                              UNION ALL
                              SELECT kind, 1 FROM raw.clicks WHERE ts >= ((now() AT TIME ZONE ${CT})::date::timestamp AT TIME ZONE ${CT})
                            ) x GROUP BY kind ORDER BY v DESC`.catch(() => []);
    const pts = (series as Row[]).map((r) => ({ day: iso(r.day), views: n(r.views), visitors: n(r.visitors) }));
    const first = pts.find((p) => p.views > 0)?.day ?? null;
    return {
      kpi: { v: n(kpi[0].v), u: n(kpi[0].u) }, series: pts, firstDay: first,
      pages: kv(pages as Row[], "path"), sources: kv(sources as Row[], "source"), countries: kv(countries as Row[], "country"),
      devices: kv(devices as Row[], "device"), topics: kv(topics as Row[], "topic"), clicks: kv(clicks as Row[], "kind"),
      today: { v: n(today[0].v), u: n(today[0].u) },
      runs: (runs as Row[]).map((r) => ({ status: String(r.status), started_at: ts(r.started_at), finished_at: ts(r.finished_at), raw_rows: n(r.raw_rows) })),
      since: { t: ts(since[0]?.t), total: n(since[0]?.total) },
      heat: (heat as Row[]).map((r) => ({ dow: n(r.dow), hour: n(r.hour), v: n(r.v) })),
      reportingRows: n(rep[0]?.n),
    };
  } catch {
    return null;
  }
}

export default async function Stats() {
  const d = await load();
  return (
    <main className="st">
      <header className="st-top">
        <a href="/" className="st-back">← bijay-paudel.com.np</a>
        <span className="st-tag">SHEET S · SITE STATS</span>
      </header>
      <section className="st-head">
        <div className="lbl">Appendix B · Stats</div>
        <h1>This page is fed by its own data pipeline</h1>
        <p>Every page view on this site lands in Postgres. Each night a GitHub Actions job rolls the raw events into reporting tables, and this page reads them. It&apos;s the same raw → reporting design I use at St. Louis HELP, running on my own portfolio.</p>
      </section>
      {!d ? <p className="st-empty st-box">The stats database isn&apos;t connected yet. Check back soon.</p> : <StatsView d={d} />}
    </main>
  );
}
