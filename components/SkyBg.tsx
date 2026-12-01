"use client";
// Night-sky background. Dim stars are decoration. Each bright mint star is one real visit to this site
// in the last 30 days (from /api/sky, the same data as /stats). A visit keeps the same place in the sky.
// Hover a bright star for its country, page, source and time. Nothing identifies a person.
import { useEffect, useRef } from "react";

type Visit = { t: string; c: string; p: string; s: string };
type Star = { x: number; y: number; r: number; p: number; s: number; a: number };

const hash = (str: string) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed: number) => () => { seed = (Math.imul(seed ^ (seed >>> 15), 2246822507) + 0x6d2b79f5) >>> 0; return seed / 4294967296; };

function ago(iso: string) {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}

export default function SkyBg() {
  const cv = useRef<HTMLCanvasElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = cv.current!, tipEl = tip.current!, noteEl = note.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let W = 0, H = 0, dpr = 1, raf = 0, alive = true;
    let stars: Star[] = [], streaks: { x: number; y: number; l: number; a: number }[] = [];
    let visits: { u: number; v: number; r: number; p: number; s: number; d: Visit }[] = [];
    let raw: Visit[] = [];
    let mx = -999, my = -999, hover: (typeof visits)[number] | null = null;
    const names = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
    const country = (c: string) => { try { return (c && names?.of(c)) || "somewhere"; } catch { return "somewhere"; } };

    const place = () => {
      visits = raw.map((d) => {
        const r = rng(hash(d.t + d.c + d.p));
        return { u: 0.03 + r() * 0.94, v: 0.05 + r() * 0.9, r: r() * 1.1 + 1.9, p: r() * 6.28, s: r() * 1.2 + 0.7, d };
      });
    };
    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const r = rng(7), n = Math.round((W * H) / (W < 700 ? 9000 : 4200));
      stars = Array.from({ length: n }, () => ({ x: r() * W, y: r() * H, r: r() * 0.8 + 0.3, p: r() * 6.28, s: r() * 1.4 + 0.4, a: r() * 0.32 + 0.1 }));
      streaks = Array.from({ length: W < 700 ? 4 : 8 }, () => ({ x: r() * W, y: r() * H * 0.9, l: r() * 160 + 80, a: r() * 0.04 + 0.015 }));
      if (reduce || !alive) draw(0);
    };
    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      for (const s of streaks) { ctx.strokeStyle = `rgba(125,211,252,${s.a})`; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + s.l * 0.5, s.y + s.l); ctx.stroke(); }
      const px = mx > 0 ? ((mx - W / 2) / W) * 6 : 0, py = my > 0 ? ((my - H / 2) / H) * 6 : 0;
      for (const s of stars) {
        const a = s.a * (0.55 + 0.45 * Math.sin((t / 1000) * s.s + s.p));
        ctx.fillStyle = `rgba(200,225,245,${a})`; ctx.beginPath(); ctx.arc(s.x + px * s.r, s.y + py * s.r, s.r, 0, 6.283); ctx.fill();
      }
      let best = 16; hover = null;
      for (const v of visits) {
        const x = v.u * W + px * 2, y = v.v * H + py * 2, tw = 0.75 + 0.25 * Math.sin((t / 1000) * v.s + v.p);
        const d = Math.hypot(mx - x, my - y);
        if (d < best) { best = d; hover = v; }
        const g = ctx.createRadialGradient(x, y, 0, x, y, v.r * 5);
        g.addColorStop(0, `rgba(94,234,212,${0.22 * tw})`); g.addColorStop(1, "rgba(94,234,212,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, v.r * 5, 0, 6.283); ctx.fill();
        ctx.fillStyle = `rgba(235,255,250,${0.9 * tw})`; ctx.beginPath(); ctx.arc(x, y, v.r, 0, 6.283); ctx.fill();
      }
      if (hover) {
        const x = hover.u * W + px * 2, y = hover.v * H + py * 2;
        ctx.strokeStyle = "rgba(94,234,212,.8)"; ctx.beginPath(); ctx.arc(x, y, hover.r + 5, 0, 6.283); ctx.stroke();
        const d = hover.d;
        tipEl.innerHTML = `<b>Visitor</b> from ${country(d.c)}<br>read ${d.p.replace(/[<>&]/g, "")}<br>via ${d.s.replace(/[<>&]/g, "")} · ${ago(d.t)}`;
        tipEl.style.display = "block";
        tipEl.style.left = `${Math.min(x + 14, W - tipEl.offsetWidth - 8)}px`;
        tipEl.style.top = `${Math.max(8, y - 20)}px`;
      } else tipEl.style.display = "none";
    };
    let last = 0;
    const loop = (t: number) => {
      if (!alive) return;
      if (!document.hidden && t - last > 33) { last = t; draw(t); }
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const el = e.target as Element | null;
      // only react over the open sky, never over links, buttons, forms or pop-ups
      if (el && el.closest && el.closest("a,button,input,textarea,select,label,#dock,#tally,.pm,.sk,.article")) { mx = -999; my = -999; return; }
      mx = e.clientX; my = e.clientY;
      if (reduce) draw(0);
    };
    const leave = () => { mx = -999; my = -999; if (reduce) draw(0); };

    build();
    window.addEventListener("resize", build);
    if (fine) { window.addEventListener("pointermove", move, { passive: true }); document.addEventListener("mouseleave", leave); }
    if (reduce) draw(0); else raf = requestAnimationFrame(loop);

    const load = () => fetch("/api/sky").then((r) => (r.ok ? r.json() : null)).then((j: { v: Visit[]; n: number } | null) => {
      if (!alive || !j) return;
      raw = j.v; place();
      if (j.n) { noteEl.textContent = `every bright star is a real visit · ${j.n} in the last 30 days`; noteEl.dataset.on = "1"; }
      if (reduce) draw(0);
    }).catch(() => {});
    const idle = (window as unknown as { requestIdleCallback?: (f: () => void) => number }).requestIdleCallback;
    if (idle) idle(load); else setTimeout(load, 600);

    return () => { alive = false; cancelAnimationFrame(raf); window.removeEventListener("resize", build); window.removeEventListener("pointermove", move); document.removeEventListener("mouseleave", leave); };
  }, []);

  return (
    <>
      <canvas ref={cv} className="sky" aria-hidden="true" />
      <div ref={tip} className="sky-tip" aria-hidden="true" />
      <div ref={note} className="sky-note" aria-hidden="true" />
    </>
  );
}
