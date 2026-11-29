import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/content";
import PostTracker from "@/components/PostTracker";
import PostEnhance from "@/components/PostEnhance";

// A blog post written in Keystatic (/keystatic → Blog posts). Built into a static page at deploy time.
// Layout: reading-progress bar, title block, then the article with a sticky "On this page" list beside it,
// copy buttons on code blocks, and previous / next posts at the end.
export const dynamicParams = false;

// the hand-built post (not in the editor) still appears in previous / next
const HAND_BUILT = { slug: "llm-layers", title: "1 API call → 8 layers: how a company's AI feature grows up", date: "2026-11-21" };

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPost((await params).slug);
  if (!p) return {};
  const title = `${p.title} · Bijay Paudel`;
  const images = p.cover ? [{ url: p.cover, alt: p.title }] : [{ url: "/og-card.png", width: 1200, height: 630 }];
  return {
    title,
    description: p.summary,
    alternates: { canonical: `/writing/${p.slug}` },
    openGraph: { type: "article", url: `/writing/${p.slug}`, siteName: "DataWithBijay", title, description: p.summary, publishedTime: p.date, images },
    twitter: { card: "summary_large_image", title, description: p.summary, images: images.map((i) => i.url) },
  };
}

const fmt = (d: string) => {
  try { return new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }); } catch { return d; }
};

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const p = await getPost(slug);
  if (!p) notFound();
  const list = [...(await getPosts()).map((x) => ({ slug: x.slug, title: x.title, date: x.date })), HAND_BUILT]
    .filter((x, i, a) => a.findIndex((y) => y.slug === x.slug) === i)
    .sort((a, b) => b.date.localeCompare(a.date));
  const at = list.findIndex((x) => x.slug === slug);
  const newer = at > 0 ? list[at - 1] : null;
  const older = at >= 0 && at < list.length - 1 ? list[at + 1] : null;
  const toc = p.toc.filter((t) => t.level === 2);
  const ld = {
    "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.summary, datePublished: p.date,
    author: { "@type": "Person", name: "Bijay Paudel", url: "https://www.bijay-paudel.com.np" },
    mainEntityOfPage: `https://www.bijay-paudel.com.np/writing/${p.slug}`,
  };
  return (
    <>
      <div className="rp-bar" aria-hidden="true"><i id="rpBar" /></div>
      <header className="rp-nav">
        <a href="/" className="rp-brand">Bijay Paudel</a>
        <nav aria-label="Site">
          <a href="/work">Work</a>
          <a href="/writing" aria-current="page">Writing</a>
          <a href="/contact">Contact</a>
        </nav>
      </header>

      <main className="rp">
        <header className="rp-head">
          <div className="rp-meta">
            <time dateTime={p.date}>{fmt(p.date)}</time><span aria-hidden="true">·</span><span>{p.minutes} min read</span>
            {p.topic && <><span aria-hidden="true">·</span><span className="rp-topic">{p.topic}</span></>}
          </div>
          <h1>{p.title}</h1>
          <p className="rp-lead">{p.summary}</p>
          {p.tags.length > 0 && <ul className="rp-tags" aria-label="Tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
        </header>

        <div className={toc.length > 1 ? "rp-grid" : "rp-grid rp-solo"}>
          <article className="rp-body">
            {p.cover && <img className="rp-cover" src={p.cover} alt={`Cover image: ${p.title}`} />}
            <div className="cp-body" id="rpContent" dangerouslySetInnerHTML={{ __html: p.html }} />
          </article>

          {toc.length > 1 && (
            <aside className="rp-toc">
              <nav aria-label="On this page">
                <div className="rp-toc-h">On this page</div>
                <ol>
                  {toc.map((t) => <li key={t.id}><a href={`#${t.id}`} data-toc={t.id}>{t.text}</a></li>)}
                </ol>
              </nav>
            </aside>
          )}
        </div>

        <footer className="rp-foot">
          <nav className="rp-pn" aria-label="More posts">
            {older ? <a className="rp-pv" href={`/writing/${older.slug}`}><small>← Previous</small><span>{older.title}</span></a> : <span />}
            {newer ? <a className="rp-nx" href={`/writing/${newer.slug}`}><small>Next →</small><span>{newer.title}</span></a> : <span />}
          </nav>
          <div className="rp-end">
            <a href="/writing">All writing</a>
            <a href="/contact">Talk to me about this →</a>
          </div>
        </footer>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <PostTracker />
      <PostEnhance />
    </>
  );
}
