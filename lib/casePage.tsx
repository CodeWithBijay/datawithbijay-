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
  const S = "https://www.bijay-paudel.com.np", url = `${S}/work/${slug}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article", headline: c.title, description: c.lead.replace(/<[^>]+>/g, ""), url, mainEntityOfPage: url, image: `${S}/og/work/${slug}`,
        author: { "@type": "Person", "@id": `${S}/#person`, name: "Bijay Paudel", url: S },
        keywords: proj ? proj.tools.join(", ") : undefined, about: proj?.result || undefined, inLanguage: "en-US",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: S },
          { "@type": "ListItem", position: 2, name: "Work", item: `${S}/work` },
          { "@type": "ListItem", position: 3, name: c.title, item: url },
        ],
      },
    ],
  };
  return (
    <>
      <CaseLayout c={c} tools={proj ? [...proj.tools] : []} older={older} newer={newer} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </>
  );
}
