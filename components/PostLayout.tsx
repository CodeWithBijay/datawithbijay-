// Reading layout shared by every blog post (editor posts and the hand-built "8 layers" post):
// progress bar, simple header, title block, article with a sticky "On this page" list, previous / next posts.
import PostTracker from "./PostTracker";
import PostEnhance from "./PostEnhance";

export type LayoutPost = {
  slug: string; title: string; summary: string; date: string; topic?: string; tags: string[];
  minutes: number; cover: string | null; html: string; toc: { id: string; text: string; level: number }[];
};
type Link = { slug: string; title: string } | null;

const fmt = (d: string) => {
  try { return new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }); } catch { return d; }
};

export default function PostLayout({ p, older, newer, bodyClass = "cp-body" }: { p: LayoutPost; older: Link; newer: Link; bodyClass?: string }) {
  const toc = p.toc.filter((t) => t.level === 2);
  const S = "https://www.bijay-paudel.com.np", url = `${S}/writing/${p.slug}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting", headline: p.title, description: p.summary, datePublished: p.date, dateModified: p.date,
        author: { "@type": "Person", "@id": `${S}/#person`, name: "Bijay Paudel", url: S }, publisher: { "@id": `${S}/#person` },
        image: p.slug === "llm-layers" ? `${S}/og-llm-layers.png` : `${S}/og/writing/${p.slug}`,
        mainEntityOfPage: url, url, articleSection: p.topic || undefined, keywords: p.tags.length ? p.tags.join(", ") : undefined, inLanguage: "en-US",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: S },
          { "@type": "ListItem", position: 2, name: "Writing", item: `${S}/writing` },
          { "@type": "ListItem", position: 3, name: p.title, item: url },
        ],
      },
    ],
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
            <div className={bodyClass} id="rpContent" dangerouslySetInnerHTML={{ __html: p.html }} />
          </article>
          {toc.length > 1 && (
            <aside className="rp-toc">
              <nav aria-label="On this page">
                <div className="rp-toc-h">On this page</div>
                <ol>{toc.map((t) => <li key={t.id}><a href={`#${t.id}`} data-toc={t.id}>{t.text}</a></li>)}</ol>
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

/** Previous (older) and next (newer) post around `slug`, across editor posts and the hand-built post. */
export function neighbours(list: { slug: string; title: string; date: string }[], slug: string) {
  const all = list.filter((x, i, a) => a.findIndex((y) => y.slug === x.slug) === i).sort((a, b) => b.date.localeCompare(a.date));
  const at = all.findIndex((x) => x.slug === slug);
  return { newer: at > 0 ? all[at - 1] : null, older: at >= 0 && at < all.length - 1 ? all[at + 1] : null };
}
