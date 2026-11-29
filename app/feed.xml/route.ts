import { getPosts } from "@/lib/content";

// RSS feed of the blog (/feed.xml): lets readers and tools follow new posts automatically.
// Posts written in the editor are added automatically; the hand-built "8 layers" post is listed here by hand.
export const dynamic = "force-static";

const SITE = "https://www.bijay-paudel.com.np";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const HAND_BUILT = [
  {
    slug: "llm-layers",
    title: "1 API call → 8 layers: how a company's AI feature grows up",
    summary: "Every AI feature starts as a single call to a model. Here is what gets stacked on top before it is safe in front of real users, and why most of those layers are really data engineering.",
    date: "2026-11-21",
    topic: "AI systems",
  },
];

export async function GET() {
  const posts = [...(await getPosts()).map((p) => ({ slug: p.slug, title: p.title, summary: p.summary, date: p.date, topic: p.topic })), ...HAND_BUILT]
    .filter((p, i, a) => a.findIndex((q) => q.slug === p.slug) === i)
    .sort((a, b) => b.date.localeCompare(a.date));
  const items = posts.map((p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE}/writing/${p.slug}</link>
      <guid isPermaLink="true">${SITE}/writing/${p.slug}</guid>
      <pubDate>${new Date(p.date + "T12:00:00Z").toUTCString()}</pubDate>
      <description>${esc(p.summary || "")}</description>${p.topic ? `\n      <category>${esc(p.topic)}</category>` : ""}
    </item>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Bijay Paudel · Field notes</title>
    <link>${SITE}/writing</link>
    <description>Notes on data analysis, analytics engineering and data pipelines by Bijay Paudel.</description>
    <language>en-us</language>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600" } });
}
