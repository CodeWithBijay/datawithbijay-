// Reads the content you edit in Keystatic (/keystatic) from the content/ folder.
// Runs on the server only, at build time: a save in Keystatic is a commit, and the commit triggers a new build.
import { createReader } from "@keystatic/core/reader";
import Markdoc, { type Node } from "@markdoc/markdoc";
import config from "@/keystatic.config";

const reader = createReader(process.cwd(), config);

export type Project = {
  id: string; title: string; summary: string; result: string; types: string[]; tools: string[]; org: string;
  year: number; status: string; featured: boolean; links: { caseStudy?: string; code?: string; live?: string };
};
export type PostCard = { slug: string; title: string; date: string; summary: string; topic: string; tags: string[]; cover: string | null; minutes: number };
export type JourneyEntry = { when: string; title: string; org: string; details: string; highlight: string };
export type Journey = { experience: JourneyEntry[]; education: JourneyEntry[]; certificates: JourneyEntry[] };

const words = (n: Node): number => {
  let c = 0;
  for (const x of n.walk()) if (x.type === "text" && typeof x.attributes.content === "string") c += x.attributes.content.split(/\s+/).filter(Boolean).length;
  return c;
};

export async function getProjects(): Promise<Project[]> {
  const all = await reader.collections.projects.all();
  return all
    .map(({ slug, entry: e }) => ({
      id: slug, title: e.title, summary: e.summary, result: e.result || "", types: [...e.types], tools: [...e.tools].filter(Boolean), org: e.org, year: e.year ?? 0,
      status: e.status, featured: e.featured,
      links: { caseStudy: e.links.caseStudy || undefined, code: e.links.code || undefined, live: e.links.live || undefined },
    }))
    .sort((a, b) => b.year - a.year || Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title));
}

export async function getPosts(): Promise<PostCard[]> {
  const all = await reader.collections.posts.all();
  const cards = await Promise.all(
    all
      .filter(({ entry }) => !entry.draft)
      .map(async ({ slug, entry: e }) => ({
        slug, title: e.title, date: e.date ?? "", summary: e.summary, topic: e.topic, tags: [...e.tags].filter(Boolean),
        cover: e.cover ?? null, minutes: Math.max(1, Math.round(words((await e.content()).node) / 220)),
      }))
  );
  return cards.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPost(slug: string) {
  const e = await reader.collections.posts.read(slug);
  if (!e || e.draft) return null;
  const { node } = await e.content();
  let html = Markdoc.renderers.html(Markdoc.transform(node));
  // give every h2/h3 an id so the "On this page" list can link to it
  const toc: { id: string; text: string; level: number }[] = [];
  const used = new Set<string>();
  html = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_m, lvl: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
    let id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "section";
    let n = 2; while (used.has(id)) id = `${id.replace(/-\d+$/, "")}-${n++}`;
    used.add(id); toc.push({ id, text, level: Number(lvl) });
    return `<h${lvl} id="${id}"><a class="cp-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${inner}</h${lvl}>`;
  });
  return { slug, title: e.title, date: e.date ?? "", summary: e.summary, topic: e.topic, tags: [...e.tags].filter(Boolean), cover: e.cover ?? null, minutes: Math.max(1, Math.round(words(node) / 220)), html, toc };
}

export async function getJourney(): Promise<Journey> {
  const j = await reader.singletons.journey.read();
  const m = (a: readonly JourneyEntry[] = []) => a.map((x) => ({ ...x }));
  return { experience: m(j?.experience), education: m(j?.education), certificates: m(j?.certificates) };
}

export type Update = { headline: string; link: string; source: string; date: string };

/** News ticker: your LinkedIn updates plus your newest blog posts, newest first (max 12). */
export async function getUpdates(posts?: PostCard[]): Promise<Update[]> {
  const all = await reader.collections.updates.all();
  const items: Update[] = all
    .filter(({ entry: e }) => !e.hidden && e.link)
    .map(({ entry: e }) => ({ headline: e.headline, link: e.link as string, source: e.source, date: e.date ?? "" }));
  for (const p of (posts ?? (await getPosts())).slice(0, 3)) items.push({ headline: p.title, link: `/writing/${p.slug}`, source: "blog", date: p.date });
  return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
}

export type Testimonial = { name: string; quote: string; role: string; relation: string; link: string };

/** Testimonials (hidden ones left out), in the order you chose. */
export async function getTestimonials(): Promise<Testimonial[]> {
  const all = await reader.collections.testimonials.all();
  return all
    .filter(({ entry: e }) => !e.hidden && e.quote)
    .sort((a, b) => (a.entry.order ?? 10) - (b.entry.order ?? 10))
    .map(({ entry: e }) => ({ name: e.name, quote: e.quote, role: e.role, relation: e.relation || "", link: e.link || "" }));
}

/** Everything the one-page site needs, handed to the browser as JSON. */
export async function siteData() {
  const [projects, posts, journey] = await Promise.all([getProjects(), getPosts(), getJourney()]);
  const [updates, testimonials] = await Promise.all([getUpdates(posts), getTestimonials()]);
  return { projects, posts, journey, updates, testimonials };
}
