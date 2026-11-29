import CaseLayout from "@/components/CaseLayout";
import { CASES, getCase } from "@/lib/cases";
import { getProjects } from "@/lib/content";

/** Renders /work/<slug>: the case study with its tools (from the editor) and previous / next project. */
export async function CasePage({ slug }: { slug: string }) {
  const c = getCase(slug)!;
  const proj = (await getProjects()).find((p) => p.links.caseStudy === `/work/${slug}`);
  const i = CASES.findIndex((x) => x.slug === slug);
  const older = i < CASES.length - 1 ? { slug: CASES[i + 1].slug, title: CASES[i + 1].title } : null;
  const newer = i > 0 ? { slug: CASES[i - 1].slug, title: CASES[i - 1].title } : null;
  const ld = {
    "@context": "https://schema.org", "@type": "CreativeWork", name: c.title, description: c.lead.replace(/<[^>]+>/g, ""),
    author: { "@type": "Person", name: "Bijay Paudel", url: "https://www.bijay-paudel.com.np" }, url: `https://www.bijay-paudel.com.np/work/${slug}`,
  };
  return (
    <>
      <CaseLayout c={c} tools={proj ? [...proj.tools] : []} older={older} newer={newer} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </>
  );
}
