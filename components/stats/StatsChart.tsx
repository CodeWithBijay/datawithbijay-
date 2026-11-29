"use client";
// Main traffic chart: page views or visitors per day, 7 / 30 / 90 days, with a hover crosshair and tooltip.
// It never starts before the first day that has data, so the line fills the chart.
import { useEffect, useMemo, useRef, useState } from "react";
import type { Pt } from "./types";

const H = 240, PL = 34, PR = 14, PT = 16, PB = 30;
const fmtDay = (d: string, long = false) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", ...(long ? { weekday: "short" } : {}), timeZone: "UTC" });

export default function StatsChart({ series, firstDay }: { series: Pt[]; firstDay: string | null }) {
  const [metric, setMetric] = useState<"views" | "visitors">("views");
  const [range, setRange] = useState(30);
  const [hover, setHover] = useState<number | null>(null);
  const [W, setW] = useState(760);
  useEffect(() => {
    const m = window.matchMedia("(max-width: 600px)");
    const f = () => setW(m.matches ? 400 : 760);
    f(); m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  const svg = useRef<SVGSVGElement>(null);

  const pts = useMemo(() => {
    let p = series.slice(-range);
    const fi = firstDay ? p.findIndex((r) => r.day >= firstDay) : 0;
    if (fi > 0) p = p.slice(fi);
    return p;
  }, [series, range, firstDay]);
  const trimmed = firstDay && series.slice(-range)[0]?.day < firstDay;
  const vals = pts.map((r) => r[metric]);
  const max = Math.max(4, ...vals);
  const nice = Math.ceil(max / 4) * 4;
  const x = (i: number) => PL + (i * (W - PL - PR)) / Math.max(1, pts.length - 1);
  const y = (v: number) => H - PB - (v / nice) * (H - PT - PB);
  const line = vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const area = pts.length ? `${line} L${x(pts.length - 1)} ${H - PB} L${x(0)} ${H - PB} Z` : "";
  const total = vals.reduce((a, b) => a + b, 0);
  const step = Math.max(1, Math.ceil(pts.length / (W < 500 ? 4 : 6)));

  function move(e: React.PointerEvent) {
    const r = svg.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - PL) / (W - PL - PR)) * (pts.length - 1));
    setHover(Math.max(0, Math.min(pts.length - 1, i)));
  }
  const h = hover != null ? pts[hover] : null;
  const label = metric === "views" ? "Page views" : "Visitors";

  return (
    <div className="sc">
      <div className="sc-bar">
        <div className="sc-sum"><b>{total.toLocaleString("en-US")}</b> {label.toLowerCase()} {trimmed ? `since ${fmtDay(firstDay!)}` : `in ${range} days`}</div>
        <div className="sc-ctl">
          <div className="seg" role="group" aria-label="Measure">
            {(["views", "visitors"] as const).map((m) => <button key={m} type="button" aria-pressed={metric === m} onClick={() => setMetric(m)}>{m === "views" ? "Page views" : "Visitors"}</button>)}
          </div>
          <div className="seg" role="group" aria-label="Time range">
            {[7, 30, 90].map((r) => <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>{r}d</button>)}
          </div>
        </div>
      </div>
      <div className="sc-plot">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${label} per day`} onPointerMove={move} onPointerLeave={() => setHover(null)}>
          <defs>
            <linearGradient id="scFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#5eead4" stopOpacity=".28" /><stop offset="1" stopColor="#5eead4" stopOpacity="0" /></linearGradient>
          </defs>
          {[0, 0.25, 0.5, 0.75, 1].map((k) => (
            <g key={k}>
              <line x1={PL} x2={W - PR} y1={y(nice * k)} y2={y(nice * k)} stroke="rgba(125,211,252,.10)" />
              <text x={PL - 8} y={y(nice * k) + 4} textAnchor="end" className="sc-ax">{Math.round(nice * k)}</text>
            </g>
          ))}
          {pts.map((r, i) => ((i % step === 0 && pts.length - 1 - i >= step / 2) || i === pts.length - 1) && <text key={r.day} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === pts.length - 1 ? "end" : "middle"} className="sc-ax">{fmtDay(r.day)}</text>)}
          <path key={`a${metric}${range}`} d={area} fill="url(#scFill)" className="sc-area" />
          <path key={`l${metric}${range}`} d={line} fill="none" stroke="#5eead4" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="sc-line" />
          {pts.length > 0 && <circle cx={x(pts.length - 1)} cy={y(vals[vals.length - 1])} r="4" fill="#5eead4" className="sc-end" />}
          {h && (
            <g pointerEvents="none">
              <line x1={x(hover!)} x2={x(hover!)} y1={PT} y2={H - PB} stroke="rgba(230,241,251,.35)" strokeDasharray="3 3" />
              <circle cx={x(hover!)} cy={y(vals[hover!])} r="5" fill="#5eead4" stroke="#071a2c" strokeWidth="2" />
            </g>
          )}
        </svg>
        {h && (
          <div className="sc-tip" style={{ left: `${(x(hover!) / W) * 100}%` }}>
            <small>{fmtDay(h.day, true)}</small>
            <span><i className="v" />{h.views.toLocaleString("en-US")} page views</span>
            <span><i className="u" />{h.visitors.toLocaleString("en-US")} visitors</span>
          </div>
        )}
      </div>
      <table className="sr-only"><caption>{label} per day</caption><thead><tr><th>Day</th><th>Page views</th><th>Visitors</th></tr></thead>
        <tbody>{pts.map((r) => <tr key={r.day}><td>{r.day}</td><td>{r.views}</td><td>{r.visitors}</td></tr>)}</tbody></table>
    </div>
  );
}
