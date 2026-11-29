import { getPost, getPosts } from "@/lib/content";
import { ogCard } from "@/lib/og/card";

// Share card for a blog post: /og/writing/<slug>. Built at deploy time.
export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const p = await getPost((await params).slug);
  if (!p) return new Response("Not found", { status: 404 });
  const day = p.date ? new Date(`${p.date}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";
  return ogCard({ kicker: `Writing · ${p.topic || "Notes"}`, title: p.title, summary: p.summary, meta: [day, `${p.minutes} min read`].filter(Boolean).join(" · ") });
}
