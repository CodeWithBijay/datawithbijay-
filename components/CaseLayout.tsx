// Reading layout for project case studies (same look as blog posts): progress bar, title block with links and key numbers,
// the write-up with a sticky "On this page" list, then previous / next project.
import PostEnhance from "./PostEnhance";
import PostTracker from "./PostTracker";
import type { CaseStudy } from "@/lib/cases";

type Link = { slug: string; title: string } | null;

export default function CaseLayout({ c, tools, older, newer }: { c: CaseStudy; tools: string[]; older: Link; newer: Link }) {
  const toc = c.toc.filter((t) => t.level === 2);
  const wip = /progress/i.test(c.status);
  return (
    <>
      <div className="rp-bar" aria-hidden="true"><i id="rpBar" /></div>
      <header className="rp-nav">
        <a href="/" className="rp-brand">Bijay Paudel</a>
        <nav aria-label="Site">
          <a href="/work" aria-current="page">Work</a>
          <a href="/writing">Writing</a>
          <a href="/contact">Contact</a>
        </nav>
      </header>

      <main className="rp rp-case">
        <header className="rp-head">
          <div className="rp-meta">
            <span className="rp-topic">Case study</span>
            {c.status && <><span aria-hidden="true">·</span><span className={wip ? "rp-st wip" : "rp-st"}>● {c.status}</span></>}
          </div>
          <h1>{c.title}</h1>
          {c.context && <p className="rp-ctx" dangerouslySetInnerHTML={{ __html: c.context }} />}
          <p className="rp-lead" dangerouslySetInnerHTML={{ __html: c.lead }} />
          {tools.length > 0 && <ul className="rp-tags" aria-label="Tools">{tools.map((t) => <li key={t}>{t}</li>)}</ul>}
          {c.links && <div className="cs-links rp-links" dangerouslySetInnerHTML={{ __html: c.links }} />}
        </header>

        {c.kpis && <div className="rp-kpis" dangerouslySetInnerHTML={{ __html: c.kpis }} />}

        <div className={toc.length > 1 ? "rp-grid" : "rp-grid rp-solo"}>
          <article className="rp-body">
            <div className="cp-body rp-hand" id="rpContent" dangerouslySetInnerHTML={{ __html: c.html }} />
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
          <nav className="rp-pn" aria-label="More projects">
            {older ? <a className="rp-pv" href={`/work/${older.slug}`}><small>← Previous project</small><span>{older.title}</span></a> : <span />}
            {newer ? <a className="rp-nx" href={`/work/${newer.slug}`}><small>Next project →</small><span>{newer.title}</span></a> : <span />}
          </nav>
          <div className="rp-end">
            <a href="/work">All projects</a>
            <a href="/contact">Talk to me about this →</a>
          </div>
        </footer>
      </main>
      <PostTracker />
      <PostEnhance />
    </>
  );
}
