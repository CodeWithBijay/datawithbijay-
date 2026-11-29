// Smoke test: loads the main pages in a real browser and fails if anything is broken.
// Run locally:  npm run build && npm start   (in one terminal)   then   node tests/smoke.cjs
// GitHub runs it on every push (.github/workflows/build.yml).
const { chromium } = require("playwright");

const BASE = process.env.BASE_URL || "http://localhost:3000";
const IGNORE = /_vercel\/insights|_vercel\/speed-insights|va\.vercel-scripts|api\.github\.com|Failed to load resource/i;
const fails = [];
const check = (ok, msg) => { console.log(`${ok ? "✓" : "✗"} ${msg}`); if (!ok) fails.push(msg); };

(async () => {
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" && !IGNORE.test(m.text())) errors.push(`${page.url()}: ${m.text()}`); });

  const visit = async (path) => {
    const r = await page.goto(BASE + path, { waitUntil: "load" });
    check(r && r.ok(), `${path} returns ${r ? r.status() : "no response"}`);
  };

  // home page starts up (site.js finished) and shows the hero
  await page.addInitScript(() => { try { sessionStorage.setItem("ldr-seen", "1"); } catch {} });
  await visit("/");
  check(await page.waitForSelector("#site.ready", { timeout: 15000 }).then(() => true, () => false), "home page script starts (#site.ready)");
  check(await page.locator("#home h1").first().isVisible(), "hero heading is visible");

  // work page: a case study opens in the pop-up and closes again
  await visit("/work");
  await page.waitForSelector("#site.ready", { timeout: 15000 });
  const cs = page.locator('#work a.cs[href="/work/fraud"]').first();
  if (await cs.count()) {
    await cs.click();
    check(await page.waitForSelector(".pm .pm-scroll h1", { timeout: 10000 }).then(() => true, () => false), "case study opens in the pop-up");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
  } else check(false, "case study button found on /work");

  // standalone pages
  for (const p of ["/work/fraud", "/work/pipeline", "/work/help", "/writing", "/stats", "/privacy", "/contact"]) await visit(p);

  // every blog post in the sitemap renders its title
  const sm = await (await page.request.get(BASE + "/sitemap.xml")).text();
  const posts = [...sm.matchAll(/<loc>[^<]*?(\/writing\/[^<]+)<\/loc>/g)].map((m) => m[1]);
  check(posts.length > 0, `sitemap lists ${posts.length} posts`);
  for (const p of posts) { await visit(p); check(await page.locator("h1").first().isVisible(), `${p} shows its title`); }

  // share images, feed and sitemap
  for (const p of ["/og/work/fraud", ...posts.filter((p) => p !== "/writing/llm-layers").slice(0, 2).map((p) => "/og" + p)]) {
    const r = await page.request.get(BASE + p);
    check(r.ok() && /image\/png/.test(r.headers()["content-type"] || ""), `${p} is a PNG share image`);
  }
  for (const p of ["/feed.xml", "/sitemap.xml", "/robots.txt", "/manifest.webmanifest"]) {
    const r = await page.request.get(BASE + p);
    check(r.ok(), `${p} returns ${r.status()}`);
  }

  check(errors.length === 0, `no JavaScript errors${errors.length ? ":\n  " + errors.join("\n  ") : ""}`);
  await browser.close();
  if (fails.length) { console.log(`\n${fails.length} check(s) failed`); process.exit(1); }
  console.log("\nAll checks passed");
})().catch((e) => { console.error(e); process.exit(1); });
