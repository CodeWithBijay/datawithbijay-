"use client";
// Night-sky background. Dim stars are decoration. Each bright mint star is one real visit to this site
// in the last 30 days (from /api/sky, the same data as /stats). Hover a bright star for its country, page,
// source and time. Nothing identifies a person. The whole sky drifts slowly along the faint streaks, with
// nearer (bigger) stars moving a little faster, and now and then a shooting star crosses it.
import { useEffect, useRef } from "react";

type Visit = { t: string; c: string; p: string; s: string };
type Star = { x: number; y: number; r: number; p: number; s: number; a: number; k: number };
type Bright = { u: number; v: number; r: number; p: number; s: number; d: Visit };
type Shoot = { x: number; y: number; at: number };

const hash = (str: string) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed: number) => () => { seed = (Math.imul(seed ^ (seed >>> 15), 2246822507) + 0x6d2b79f5) >>> 0; return seed / 4294967296; };
const wrap = (v: number, size: number, pad: number) => ((((v + pad) % (size + 2 * pad)) + (size + 2 * pad)) % (size + 2 * pad)) - pad;

// drift direction: the same slant as the faint streaks (down and slightly right)
const DX = 0.45, DY = 1, LEN = Math.hypot(DX, DY), UX = DX / LEN, UY = DY / LEN;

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

  useEffect(() => {
    const canvas = cv.current!, tipEl = tip.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let W = 0, H = 0, dpr = 1, raf = 0, alive = true, clock = 0, prev = 0;
    let stars: Star[] = [], streaks: { x: number; y: number; l: number; a: number }[] = [], shoots: Shoot[] = [];
    let visits: Bright[] = [], raw: Visit[] = [];
    let mx = -999, my = -999, hover: Bright | null = null, nextShoot = 5000;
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
      stars = Array.from({ length: n }, () => { const rr = r() * 0.8 + 0.3; return { x: r() * W, y: r() * H, r: rr, p: r() * 6.28, s: r() * 1.4 + 0.4, a: r() * 0.32 + 0.1, k: 0.4 + rr * 0.9 }; });
      streaks = Array.from({ length: W < 700 ? 4 : 8 }, () => ({ x: r() * W, y: r() * H * 0.9, l: r() * 160 + 80, a: r() * 0.04 + 0.015 }));
      if (reduce) draw(0);
    };
    // where a visit's star is right now: it drifts at its own pace and wraps around the edges
    const at = (v: Bright, t: number) => ({ x: wrap(v.u * W + UX * 6 * (t / 1000), W, 24), y: wrap(v.v * H + UY * 6 * (t / 1000), H, 24) });

    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      const sec = t / 1000;
      ctx.lineWidth = 1;
      for (const s of streaks) { ctx.strokeStyle = `rgba(125,211,252,${s.a * (0.7 + 0.3 * Math.sin(sec * 0.5 + s.x))})`; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + s.l * 0.45, s.y + s.l); ctx.stroke(); }
      const px = mx > 0 ? ((mx - W / 2) / W) * 6 : 0, py = my > 0 ? ((my - H / 2) / H) * 6 : 0;
      for (const s of stars) {
        const f = Math.sin(sec * s.s * 1.8 + s.p), g2 = Math.sin(sec * s.s * 0.7 + s.p * 3), a = s.a * Math.max(0.08, 0.5 + 0.5 * f * g2 + 0.25 * f) * 1.5;
        const x = wrap(s.x + UX * 5 * s.k * sec, W, 8) + px * s.r, y = wrap(s.y + UY * 5 * s.k * sec, H, 8) + py * s.r;
        ctx.fillStyle = `rgba(200,225,245,${Math.min(a, 0.95)})`; ctx.beginPath(); ctx.arc(x, y, s.r, 0, 6.283); ctx.fill();
        if (s.r > 0.85 && a > 0.38) { const L = s.r * 5 * a; ctx.strokeStyle = `rgba(200,225,245,${a * 0.5})`; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(x - L, y); ctx.lineTo(x + L, y); ctx.moveTo(x, y - L); ctx.lineTo(x, y + L); ctx.stroke(); }
      }
      let best = 16; hover = null;
      for (const v of visits) {
        const q = at(v, t), x = q.x + px * 2, y = q.y + py * 2, tw = 0.55 + 0.45 * Math.sin(sec * v.s * 1.6 + v.p) * Math.sin(sec * 0.9 + v.p * 2);
        const d = Math.hypot(mx - x, my - y);
        if (d < best) { best = d; hover = v; }
        const g = ctx.createRadialGradient(x, y, 0, x, y, v.r * 5);
        g.addColorStop(0, `rgba(94,234,212,${0.22 * Math.abs(tw)})`); g.addColorStop(1, "rgba(94,234,212,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, v.r * 5, 0, 6.283); ctx.fill();
        ctx.fillStyle = `rgba(235,255,250,${Math.min(1, 0.95 * Math.abs(tw) + 0.1)})`; ctx.beginPath(); ctx.arc(x, y, v.r, 0, 6.283); ctx.fill();
        const L = v.r * 4.5 * Math.abs(tw); ctx.strokeStyle = `rgba(150,245,225,${0.55 * Math.abs(tw)})`; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - L, y); ctx.lineTo(x + L, y); ctx.moveTo(x, y - L); ctx.lineTo(x, y + L); ctx.stroke();
      }
      // a shooting star every so often (not with reduced motion)
      if (!reduce) {
        if (t > nextShoot && !document.hidden) { shoots.push({ x: Math.random() * W * 0.8, y: -20, at: t }); nextShoot = t + 9000 + Math.random() * 9000; }
        shoots = shoots.filter((s) => t - s.at < 1100);
        for (const s of shoots) {
          const k = (t - s.at) / 1100, hx = s.x + UX * 900 * k, hy = s.y + UY * 900 * k, tl = 90 * (1 - k * 0.5);
          const g = ctx.createLinearGradient(hx, hy, hx - UX * tl, hy - UY * tl);
          g.addColorStop(0, `rgba(235,255,250,${0.85 * (1 - k)})`); g.addColorStop(1, "rgba(235,255,250,0)");
          ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - UX * tl, hy - UY * tl); ctx.stroke();
        }
      }
      if (hover) {
        const q = at(hover, t), x = q.x + px * 2, y = q.y + py * 2;
        ctx.strokeStyle = "rgba(94,234,212,.8)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, hover.r + 5, 0, 6.283); ctx.stroke();
        const d = hover.d;
        tipEl.innerHTML = `<b>Visitor</b> from ${country(d.c)}<br>read ${d.p.replace(/[<>&]/g, "")}<br>via ${d.s.replace(/[<>&]/g, "")} · ${ago(d.t)}`;
        tipEl.style.display = "block";
        tipEl.style.left = `${Math.min(x + 14, W - tipEl.offsetWidth - 8)}px`;
        tipEl.style.top = `${Math.max(8, y - 20)}px`;
      } else tipEl.style.display = "none";
    };
    const loop = (now: number) => {
      if (!alive) return;
      if (!document.hidden && now - prev > 33) { clock += Math.min(now - prev, 100); prev = now; draw(clock); }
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
      const cap = document.getElementById("skyCapN");
      if (cap) cap.textContent = j.n ? `${j.n} real visit${j.n === 1 ? "" : "s"} in the last 30 days` : "stars appear here as people visit";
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
    </>
  );
}
