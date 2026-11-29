// The /stats page body: everything is drawn on the server from the reporting tables, except the main chart (interactive).
import StatsChart from "./StatsChart";
import StatsFx from "./StatsFx";
import { LAND, MAP_W, MAP_H, project, COUNTRIES } from "@/lib/worldMap";
import type { StatsData, Kv, Pt } from "./types";

const CT = "America/Chicago";
const fmt = (v: number) => v.toLocaleString("en-US");
const NAMES: Record<string, string> = {
  "/": "Home", "/about": "About", "/stack": "Stack", "/work": "Work", "/activity": "GitHub activity", "/journey": "Journey",
  "/writing": "Writing", "/writing/llm-layers": "Post · 1 API call → 8 layers", "/contact": "Contact", "/resume": "Résumé",
  "/work/fraud": "Case study · Fraud Ops", "/work/help": "Case study · St. Louis HELP", "/work/pipeline": "Case study · Site pipeline", "/query": "SQL playground", "/stats": "Stats",
};
const when = (t: string | null) => (t ? new Date(t).toLocaleString("en-US", { timeZone: CT, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " CT" : "–");
const DEV_COLORS: Record<string, string> = { mobile: "#0fa596", desktop: "#9b7bf0", tablet: "#d08a2e" };

/** tiny trend line for a KPI tile */
function Spark({ vals }: { vals: number[] }) {
  if (vals.length < 2) return null;
  const W = 120, H = 34, max = Math.max(1, ...vals);
  const x = (i: number) => (i * W) / (vals.length - 1), y = (v: number) => H - 3 - (v / max) * (H - 6);
  const d = vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  return <svg className="kp-sp" viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><path d={`${d} L${W} ${H} L0 ${H} Z`} fill="rgba(94,234,212,.12)" /><path d={d} fill="none" stroke="#5eead4" strokeWidth="1.6" pathLength={1} className="kp-line" /></svg>;
}

/** this week vs the week before */
function Change({ series, k }: { series: Pt[]; k: "views" | "visitors" }) {
  const s = series.map((r) => r[k]);
  const a = s.slice(-7).reduce((x, y) => x + y, 0), b = s.slice(-14, -7).reduce((x, y) => x + y, 0);
  if (!b) return a ? <span className="kp-ch new">new this week</span> : null;
  const p = Math.round(((a - b) / b) * 100);
  return <span className={`kp-ch ${p >= 0 ? "up" : "down"}`}>{p >= 0 ? "▲" : "▼"} {Math.abs(p)}% <em>vs last week</em></span>;
}

function Bars({ rows, name }: { rows: Kv[]; name?: (s: string) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.v));
  if (!rows.length) return <p className="st-empty">No data yet</p>;
  return (
    <ul className="st-bars st-anim">
      {rows.map((r, i) => (
        <li key={r.k} style={{ ["--i" as string]: i }}>
          <span className="st-bl">{name ? name(r.k) : r.k}</span>
          <span className="st-bt"><i style={{ width: `${(r.v / max) * 100}%` }} /></span>
          <b>{fmt(r.v)}</b>
        </li>
      ))}
    </ul>
  );
}

/** animated pipeline diagram with live numbers on each step */
function Flow({ d }: { d: StatsData }) {
  const last = d.runs[0];
  const steps: [string, string, string][] = [
    ["Browser", "a page view", `${fmt(d.today.v)} today`],
    ["/api/track", "Next.js on Vercel", "no cookies"],
    ["raw.pageviews", "Neon Postgres", `${fmt(d.since.total)} rows`],
    ["rollup.sql", "GitHub Actions · 2:15 AM CT", last ? (last.status === "success" ? `✓ ${fmt(last.raw_rows)} rows last run` : `last run: ${last.status}`) : "first run tonight"],
    ["reporting.*", "7 tables", `${fmt(d.reportingRows)} rows`],
    ["/stats", "this page", "you are here"],
  ];
  return (
    <div className="sf st-anim" aria-label="How this page gets its data">
      {steps.map(([a, b, c], i) => (
        <div key={a} className="sf-step" style={{ ["--i" as string]: i }}>
          <div className="sf-node"><b>{a}</b><span>{b}</span><em>{c}</em></div>
          {i < steps.length - 1 && <div className="sf-pipe" aria-hidden="true"><i /><i /></div>}
        </div>
      ))}
    </div>
  );
}

function Donut({ rows }: { rows: Kv[] }) {
  const total = rows.reduce((a, r) => a + r.v, 0);
  if (!total) return <p className="st-empty">No data yet</p>;
  const R = 54, C = 2 * Math.PI * R, gap = rows.length > 1 ? 3 : 0;
  let off = 0;
  return (
    <div className="dn st-anim">
      <svg viewBox="0 0 140 140" role="img" aria-label={rows.map((r) => `${r.k} ${Math.round((r.v / total) * 100)}%`).join(", ")}>
        <circle cx="70" cy="70" r={R} fill="none" stroke="rgba(125,211,252,.08)" strokeWidth="16" />
        {rows.map((r, i) => {
          const len = (r.v / total) * C, seg = <circle key={r.k} cx="70" cy="70" r={R} fill="none" stroke={DEV_COLORS[r.k] || "#5f84a3"} strokeWidth="16"
            strokeDasharray={`${Math.max(0, len - gap)} ${C}`} strokeDashoffset={-off} transform="rotate(-90 70 70)" className="dn-seg" style={{ ["--i" as string]: i }} />;
          off += len; return seg;
        })}
        <text x="70" y="66" textAnchor="middle" className="dn-big">{Math.round((rows[0].v / total) * 100)}%</text>
        <text x="70" y="84" textAnchor="middle" className="dn-sm">{rows[0].k}</text>
      </svg>
      <ul className="dn-leg">{rows.map((r) => <li key={r.k}><i style={{ background: DEV_COLORS[r.k] || "#5f84a3" }} />{r.k}<b>{Math.round((r.v / total) * 100)}%</b><span>{fmt(r.v)}</span></li>)}</ul>
    </div>
  );
}

function WorldMap({ rows }: { rows: Kv[] }) {
  const max = Math.max(1, ...rows.map((r) => r.v));
  const pts = rows.filter((r) => COUNTRIES[r.k]).map((r) => { const [lat, lon, name] = COUNTRIES[r.k]; const [x, y] = project(lat, lon); return { ...r, x, y, name, rad: 5 + Math.sqrt(r.v / max) * 16 }; });
  return (
    <div className="wm st-anim">
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label={`Visitors by country: ${rows.map((r) => `${COUNTRIES[r.k]?.[2] || r.k} ${r.v}`).join(", ")}`}>
        <path d={LAND} className="wm-land" />
        {pts.map((p, i) => (
          <g key={p.k} className="wm-pt" style={{ ["--i" as string]: i }}>
            <circle cx={p.x} cy={p.y} r={p.rad} className="wm-halo" />
            <circle cx={p.x} cy={p.y} r={p.rad} className="wm-dot"><title>{`${p.name}: ${p.v} visitors`}</title></circle>
            <circle cx={p.x} cy={p.y} r="2.4" className="wm-core" />
          </g>
        ))}
      </svg>
      <ol className="wm-list">{rows.map((r) => <li key={r.k}><span>{COUNTRIES[r.k]?.[2] || r.k}</span><b>{fmt(r.v)}</b></li>)}</ol>
    </div>
  );
}

function Health({ runs }: { runs: StatsData["runs"] }) {
  const list = [...runs].reverse(); // oldest → newest
  const pad = Array.from({ length: Math.max(0, 30 - list.length) });
  const ok = runs.filter((r) => r.status === "success").length;
  const maxRows = Math.max(1, ...runs.map((r) => r.raw_rows || 0));
  const secs = runs.map((r) => (r.finished_at && r.started_at ? (new Date(r.finished_at).getTime() - new Date(r.started_at).getTime()) / 1000 : null)).filter((v): v is number => v != null && v >= 0);
  const avg = secs.length ? secs.reduce((a, b) => a + b, 0) / secs.length : null;
  return (
    <div className="hl st-anim">
      <div className="hl-sum"><b>{ok}/{runs.length || 0}</b> nightly runs succeeded{avg != null && <> · average run <b>{avg < 10 ? avg.toFixed(1) : Math.round(avg)}s</b></>}</div>
      <div className="hl-grid" role="list" aria-label="Last 30 pipeline runs, oldest first">
        {pad.map((_, i) => <span key={`p${i}`} className="hl-c empty" role="listitem" aria-label="no run yet" />)}
        {list.map((r, i) => <span key={i} role="listitem" className={`hl-c ${r.status === "success" ? "ok" : "bad"}`} style={{ ["--i" as string]: i }} title={`${when(r.finished_at || r.started_at)} · ${r.status} · ${r.raw_rows} rows`} aria-label={`${when(r.finished_at || r.started_at)}: ${r.status}`}>{r.status === "success" ? "" : "✕"}</span>)}
      </div>
      <div className="hl-rows" aria-hidden="true">
        {pad.map((_, i) => <i key={`q${i}`} style={{ height: 0 }} />)}
        {list.map((r, i) => <i key={i} style={{ height: `${((r.raw_rows || 0) / maxRows) * 100}%` }} />)}
      </div>
      <div className="hl-ax"><span>30 nights ago</span><span>rows processed per run</span><span>last night</span></div>
    </div>
  );
}

function Heatmap({ cells }: { cells: StatsData["heat"] }) {
  const m = new Map(cells.map((c) => [`${c.dow}-${c.hour}`, c.v]));
  const max = Math.max(1, ...cells.map((c) => c.v));
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hr = (h: number) => (h === 0 ? "12 AM" : h < 12 ? `${h} AM` : h === 12 ? "12 PM" : `${h - 12} PM`);
  if (!cells.length) return <p className="st-empty">No data yet</p>;
  return (
    <div className="hm st-anim">
      <div className="hm-grid" role="table" aria-label="Page views by day of week and hour, Central time">
        {days.map((d, di) => (
          <div key={d} className="hm-row" role="row">
            <span className="hm-d" role="rowheader">{d}</span>
            {Array.from({ length: 24 }, (_, h) => {
              const v = m.get(`${di + 1}-${h}`) || 0, k = v / max;
              return <span key={h} role="cell" className="hm-c" style={{ ["--a" as string]: v ? 0.15 + k * 0.85 : 0, ["--i" as string]: di * 24 + h }} title={`${d} ${hr(h)}: ${v} page views`} aria-label={`${d} ${hr(h)}: ${v}`} />;
            })}
          </div>
        ))}
      </div>
      <div className="hm-ax"><span /><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>11 PM</span></div>
      <div className="hm-leg"><span>fewer</span>{[0.15, 0.36, 0.57, 0.78, 1].map((a) => <i key={a} style={{ ["--a" as string]: a }} />)}<span>more</span></div>
    </div>
  );
}

function Bubbles({ rows }: { rows: Kv[] }) {
  if (!rows.length) return <p className="st-empty">No questions yet</p>;
  const max = Math.max(1, ...rows.map((r) => r.v)), total = rows.reduce((a, r) => a + r.v, 0);
  return (
    <div className="tc st-anim" style={{ ["--n" as string]: rows.length }}>
      <div className="tc-head">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/tally/happy.webp" width={34} height={34} alt="" />
        <div><b>Tally</b><span>{fmt(total)} questions in the last 30 days</span></div>
      </div>
      <ol className="tc-log" aria-label="Topics visitors asked Tally about, most asked first">
        {rows.map((r, i) => (
          <li key={r.k} className="tc-row" style={{ ["--i" as string]: i, ["--w" as string]: `${42 + (r.v / max) * 58}%` }}>
            <span className="tc-msg">
              <span className="tc-t">Asked about <b>{r.k}</b></span>
              <span className="tc-n">{fmt(r.v)} · {Math.round((r.v / total) * 100)}%</span>
            </span>
          </li>
        ))}
        <li className="tc-typing" aria-hidden="true"><i /><i /><i /></li>
      </ol>
    </div>
  );
}

const CLICK_NAMES: Record<string, string> = { email: "Email link", linkedin: "LinkedIn", github: "GitHub", resume: "Résumé", contact_form: "Contact form sent", booking: "Booked a call" };

function Clicks({ rows, visitors }: { rows: StatsData["clicks"]; visitors: number }) {
  const total = rows.reduce((a, r) => a + r.v, 0);
  const contact = rows.filter((r) => ["email", "contact_form", "linkedin", "booking"].includes(r.k)).reduce((a, r) => a + r.v, 0);
  return (
    <div className="ck">
      <div className="ck-big">
        <b data-count={contact}>{fmt(contact)}</b>
        <span>contact clicks</span>
        <small>{visitors && contact ? `about ${Math.max(1, Math.round((contact / visitors) * 100))}% of visitors reached out` : total ? "" : "Counting starts now"}</small>
      </div>
      {total ? <Bars rows={rows} name={(k) => CLICK_NAMES[k] || k} /> : <p className="st-empty">No clicks yet. Email, LinkedIn, GitHub and résumé clicks show up here.</p>}
    </div>
  );
}

export default function StatsView({ d }: { d: StatsData }) {
  const s30 = d.series.slice(-30);
  const run = d.runs[0];
  return (
    <>
      <StatsFx />
      <Flow d={d} />

      <div className="kp">
        <div className="kp-t"><small>Page views · 30 days</small><b data-count={d.kpi.v}>{fmt(d.kpi.v)}</b><Change series={d.series} k="views" /><Spark vals={s30.map((r) => r.views)} /></div>
        <div className="kp-t"><small>Visitors · 30 days</small><b data-count={d.kpi.u}>{fmt(d.kpi.u)}</b><Change series={d.series} k="visitors" /><Spark vals={s30.map((r) => r.visitors)} /></div>
        <div className="kp-t"><small><i className="kp-live" aria-hidden="true" />Today so far · live</small><b data-count={d.today.v}>{fmt(d.today.v)}</b><span className="kp-sub">{fmt(d.today.u)} visitors so far today</span></div>
        <div className="kp-t"><small>Last pipeline run</small><b className={run?.status === "success" ? "ok" : run ? "bad" : ""}>{run ? (run.status === "success" ? "✓ success" : `✕ ${run.status}`) : "tonight"}</b><span className="kp-sub">{run ? `${when(run.finished_at || run.started_at)} · ${fmt(run.raw_rows)} rows` : "first run at 2:15 AM CT"}</span></div>
      </div>

      <div className="st-box"><div className="st-h"><span>FIG. S1 · TRAFFIC PER DAY</span><span>reporting.daily_traffic</span></div><StatsChart series={d.series} firstDay={d.firstDay} /></div>

      <div className="st-box"><div className="st-h"><span>FIG. S2 · WHERE VISITORS ARE · 30 DAYS</span><span>daily_countries</span></div><WorldMap rows={d.countries} /></div>

      <div className="st-grid">
        <div className="st-box"><div className="st-h"><span>TOP PAGES</span><span>daily_pages</span></div><Bars rows={d.pages} name={(p) => NAMES[p] || p} /></div>
        <div className="st-box"><div className="st-h"><span>WHERE VISITORS COME FROM</span><span>daily_sources</span></div><Bars rows={d.sources} /></div>
        <div className="st-box"><div className="st-h"><span>DEVICES</span><span>daily_devices</span></div><Donut rows={d.devices} /></div>
        <div className="st-box"><div className="st-h"><span>PIPELINE HEALTH · LAST 30 RUNS</span><span>ops.pipeline_runs</span></div><Health runs={d.runs} /></div>
      </div>

      <div className="st-box"><div className="st-h"><span>WHAT VISITORS DO NEXT · 30 DAYS</span><span>daily_clicks</span></div><Clicks rows={d.clicks} visitors={d.kpi.u} /><p className="st-note">Only the kind of link is saved (email, LinkedIn, GitHub, résumé, contact form), never what anyone typed.</p></div>

      <div className="st-box"><div className="st-h"><span>FIG. S3 · WHEN PEOPLE VISIT · 30 DAYS · CENTRAL TIME</span><span>raw.pageviews</span></div><Heatmap cells={d.heat} /></div>

      <div className="st-box">
        <div className="st-h"><span>WHAT VISITORS ASK TALLY · 30 DAYS</span><span>daily_topics</span></div>
        <Bubbles rows={d.topics} />
        <p className="st-note">Tally, the robot on every page, logs only the topic of each question (never the text) into raw.chat_questions.</p>
      </div>

      <p className="st-foot">
        Collecting since {d.since.t ? when(d.since.t) : "today"} · raw events kept 90 days · no cookies, no IP addresses stored ·
        the SQL behind this page is <code>db/rollup.sql</code>
      </p>
    </>
  );
}
