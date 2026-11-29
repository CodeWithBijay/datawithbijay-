/* Service worker for bijay-paudel.com.np
   - Pages: always try the network first (so visitors get the newest version), fall back to the saved copy, then to /offline.
   - Next.js build files (/_next/static): saved forever, they never change once built.
   - Images, fonts, icons: shown from the saved copy and refreshed in the background.
   - NEVER saved: the editor (/keystatic), admin (/admin), anything under /api (contact form, chat, stats data, analytics).
   A new version waits until the visitor clicks "Refresh" on the update notice. */
const VERSION = "v1-2026-11-28";
const PAGES = `pages-${VERSION}`, STATIC = `static-${VERSION}`, MEDIA = `media-${VERSION}`;
const PRECACHE = ["/offline", "/", "/tally/sad.webp", "/tally/neutral.webp", "/tally/happy.webp", "/icon-192.png", "/icon.svg"];
const NEVER = [/^\/api\//, /^\/keystatic/, /^\/admin/, /^\/_vercel\//, /^\/monitoring/];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const pages = await caches.open(PAGES);
    await pages.addAll(PRECACHE).catch(() => {});
    // also save the scripts and styles the offline page needs, so it works with no internet at all
    try {
      const html = await (await pages.match("/offline")).text();
      const files = [...new Set([...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map((m) => m[1]))];
      await (await caches.open(STATIC)).addAll(files);
    } catch {}
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keep = new Set([PAGES, STATIC, MEDIA]);
    for (const k of await caches.keys()) if (!keep.has(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("message", (e) => { if (e.data === "SKIP_WAITING") self.skipWaiting(); });

const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms));

async function trim(name, max) {
  const c = await caches.open(name), keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (NEVER.some((r) => r.test(url.pathname))) return;
  if (req.headers.get("range")) return;

  // Pages
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      try {
        const res = await Promise.race([fetch(req), timeout(6000)]);
        if (res.ok && res.type === "basic") {
          const copy = res.clone(), key = url.origin + url.pathname;   // ignore ?query so pages aren't saved twice
          caches.open(PAGES).then((c) => c.put(key, copy)).then(() => trim(PAGES, 40));
        }
        return res;
      } catch {
        const c = await caches.open(PAGES);
        return (await c.match(url.origin + url.pathname)) || (await c.match("/offline")) || Response.error();
      }
    })());
    return;
  }

  // Build files: hashed names, safe to keep
  if (url.pathname.startsWith("/_next/static/")) {
    e.respondWith(caches.open(STATIC).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }));
    return;
  }

  // Images, fonts, icons, résumé
  if (/\.(?:png|jpe?g|webp|avif|gif|svg|ico|woff2?|pdf)$/i.test(url.pathname) || url.pathname.startsWith("/_next/image")) {
    e.respondWith(caches.open(MEDIA).then(async (c) => {
      const hit = await c.match(req);
      const fresh = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()).then(() => trim(MEDIA, 80)); return res; }).catch(() => hit);
      return hit || fresh;
    }));
  }
});
