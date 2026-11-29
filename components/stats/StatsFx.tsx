"use client";
// Small effects for /stats: count the headline numbers up, and grow bars / draw rings when they scroll into view.
import { useEffect } from "react";

export default function StatsFx() {
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) document.querySelectorAll<HTMLElement>("[data-count]").forEach((b) => {
      const target = Number(b.dataset.count), t0 = performance.now();
      const f = (t: number) => { const k = Math.min(1, (t - t0) / 1300); b.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString("en-US"); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.2 });
    document.querySelectorAll(".st-anim").forEach((el) => (calm ? el.classList.add("in") : io.observe(el)));
    return () => io.disconnect();
  }, []);
  return null;
}
