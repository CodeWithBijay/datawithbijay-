"use client";
// Registers the service worker (production only) and shows a small notice when a new version of the site is ready.
import { useEffect, useState } from "react";

export default function PwaRegister() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    // reload only after the visitor clicked "Refresh" (not when the worker takes control on a first visit)
    let reloading = false;
    const onChange = () => { if ((window as unknown as { __swRefresh?: boolean }).__swRefresh && !reloading) { reloading = true; location.reload(); } };
    navigator.serviceWorker.addEventListener("controllerchange", onChange);

    navigator.serviceWorker.register("/sw.js", { scope: "/" }).then((reg) => {
      const hadController = !!navigator.serviceWorker.controller;
      if (reg.waiting && hadController) setWaiting(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const nw = reg.installing;
        nw?.addEventListener("statechange", () => {
          // only offer a refresh to people who already had an older version (not on the very first visit)
          if (nw.state === "installed" && navigator.serviceWorker.controller) setWaiting(nw);
        });
      });
      // check for a new version every 30 minutes and when the visitor comes back to the tab
      const check = () => reg.update().catch(() => {});
      const t = setInterval(check, 30 * 60 * 1000);
      document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
      return () => clearInterval(t);
    }).catch(() => {});

    return () => navigator.serviceWorker.removeEventListener("controllerchange", onChange);
  }, []);

  if (!waiting) return null;
  return (
    <div className="pwa-up" role="status" aria-live="polite">
      <span className="pwa-dot" aria-hidden="true" />
      <span>A new version of the site is ready</span>
      <button type="button" onClick={() => { (window as unknown as { __swRefresh?: boolean }).__swRefresh = true; waiting.postMessage("SKIP_WAITING"); }}>Refresh</button>
      <button type="button" className="pwa-x" aria-label="Dismiss" onClick={() => setWaiting(null)}>×</button>
    </div>
  );
}
