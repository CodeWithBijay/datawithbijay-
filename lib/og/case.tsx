import { getCase } from "@/lib/cases";
import { getProjects } from "@/lib/content";
import { ogCard } from "@/lib/og/card";

export async function caseOg(slug: string) {
  const c = getCase(slug)!;
  const p = (await getProjects()).find((x) => x.links.caseStudy === `/work/${slug}`);
  const strip = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&[a-z]+;/g, "");
  return ogCard({
    kicker: `Case study · ${p?.types[0] || "Data"}`,
    title: strip(c.title),
    result: p?.result || undefined,
    summary: p?.summary || strip(c.lead),
    meta: [p?.status, p?.org, p?.year || ""].filter(Boolean).join(" · "),
  });
}
