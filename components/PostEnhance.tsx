"use client";
// Blog post extras: reading-progress bar, "On this page" highlight that follows your scroll,
// and a copy button on every code block.
import { useEffect } from "react";

export default function PostEnhance() {
  useEffect(() => {
    const bar = document.getElementById("rpBar");
    const content = document.getElementById("rpContent");
    // reading progress
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!bar || !content) return;
        const r = content.getBoundingClientRect();
        const total = r.height - innerHeight * 0.6;
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
        bar.style.transform = `scaleX(${p})`;
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // "On this page": highlight the section you're reading
    const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-toc]")];
    const heads = links.map((a) => document.getElementById(a.dataset.toc!)).filter(Boolean) as HTMLElement[];
    let io: IntersectionObserver | null = null;
    if (heads.length) {
      const setOn = (id: string) => links.forEach((a) => a.classList.toggle("on", a.dataset.toc === id));
      const visible = new Map<string, boolean>();
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        // the last heading above the middle of the screen is the current section
        let cur = heads[0].id;
        for (const h of heads) if (h.getBoundingClientRect().top < innerHeight * 0.35) cur = h.id;
        setOn(cur);
      }, { rootMargin: "0px 0px -60% 0px", threshold: [0, 1] });
      heads.forEach((h) => io!.observe(h));
      setOn(heads[0].id);
      links.forEach((a) => a.addEventListener("click", () => setTimeout(() => setOn(a.dataset.toc!), 400)));
    }

    // copy buttons on code blocks
    document.querySelectorAll<HTMLPreElement>("#rpContent pre").forEach((pre) => {
      if (pre.querySelector(".rp-copy")) return;
      const b = document.createElement("button");
      b.type = "button"; b.className = "rp-copy"; b.setAttribute("aria-label", "Copy code");
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 15V6a2 2 0 0 1 2-2h9" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>Copy</span>';
      b.onclick = async () => {
        const text = pre.querySelector("code")?.innerText ?? pre.innerText;
        try { await navigator.clipboard.writeText(text); } catch {}
        b.classList.add("done"); b.querySelector("span")!.textContent = "Copied";
        setTimeout(() => { b.classList.remove("done"); b.querySelector("span")!.textContent = "Copy"; }, 1600);
      };
      pre.appendChild(b);
    });

    return () => { removeEventListener("scroll", onScroll); io?.disconnect(); };
  }, []);
  return null;
}
