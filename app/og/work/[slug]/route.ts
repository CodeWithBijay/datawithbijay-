import { CASES } from "@/lib/cases";
import { caseOg } from "@/lib/og/case";

// Share card for a case study: /og/work/<slug>. Built at deploy time.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return CASES.map((c) => ({ slug: c.slug }));
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  if (!CASES.some((c) => c.slug === slug)) return new Response("Not found", { status: 404 });
  return caseOg(slug);
}
