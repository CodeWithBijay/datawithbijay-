import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/content";
import PostLayout, { neighbours } from "@/components/PostLayout";
import { LLM_LAYERS } from "@/lib/posts/llmLayers";

// A blog post written in Keystatic (/keystatic → Blog posts). Built into a static page at deploy time.
export const dynamicParams = false;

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

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const p = await getPost(slug);
  if (!p) notFound();
  const { older, newer } = neighbours([...(await getPosts()), LLM_LAYERS], slug);
  return <PostLayout p={p} older={older} newer={newer} />;
}
