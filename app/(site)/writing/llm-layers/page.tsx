import type { Metadata } from "next";
import { getPosts } from "@/lib/content";
import PostLayout, { neighbours } from "@/components/PostLayout";
import { LLM_LAYERS as P } from "@/lib/posts/llmLayers";

// The hand-built "8 layers" post, in the same reading layout as the editor posts.
const description =
  "The stack that turns a single model call into a production AI feature: system prompt, RAG, MCP tools, RBAC + OAuth, guardrails, cache + router, observability + evals, and why most of it is data engineering.";

export const metadata: Metadata = {
  title: `${P.title} · Bijay Paudel`,
  description,
  alternates: { canonical: "/writing/llm-layers" },
  openGraph: {
    type: "article", url: "/writing/llm-layers", siteName: "Bijay Paudel · Analytics & Data Engineer", title: P.title, description,
    authors: ["Bijay Paudel"], publishedTime: P.date, images: [{ url: "/og-llm-layers.png", width: 1200, height: 630, alt: P.title }],
  },
  twitter: { card: "summary_large_image", title: P.title, description, images: ["/og-llm-layers.png"] },
};

export default async function Page() {
  const { older, newer } = neighbours([...(await getPosts()), P], P.slug);
  return <PostLayout p={P} older={older} newer={newer} bodyClass="cp-body rp-hand" />;
}
