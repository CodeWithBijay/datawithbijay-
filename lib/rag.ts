// Tally's knowledge base and retrieval.
// The facts live in data/knowledge/*.json (one source of truth). Every chunk has tags and a source link, so every answer can cite where it came from.
// Retrieval is BM25 over title + tags + text, with a boost for tag hits and an optional project filter. The index is built once when the
// server starts (a few dozen chunks, so there is no cold-start cost and no database or embedding call).
import fraud from "@/data/knowledge/fraud.json";
import help from "@/data/knowledge/help.json";
import pipeline from "@/data/knowledge/pipeline.json";
import background from "@/data/knowledge/background.json";
import todo from "@/data/knowledge/todo-topics.json";
import starters from "@/data/knowledge/starters.json";

export type Chunk = {
  id: string; project: string; focus?: string[]; tags: string[]; title: string; text: string;
  source: { label: string; href: string }; status?: string; todo?: string;
};
export type Hit = Chunk & { score: number };

// chunks whose status is "todo" (or whose text is empty) are never served
export const CHUNKS: Chunk[] = ([fraud, help, pipeline, background, todo] as { chunks: Chunk[] }[])
  .flatMap((f) => f.chunks)
  .filter((c) => c.status !== "todo" && c.text.trim().length > 0);

const STOP = new Set("a an the and or of to in on for with is are was were be been it its this that these those at by as from how what who which does do did can could would should his he him tell me about you your i my we our please".split(" "));
const tok = (s: string) => s.toLowerCase().replace(/[^a-z0-9.\-+# ]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w));

const docs = CHUNKS.map((c) => ({ c, t: tok(`${c.title} ${c.tags.join(" ")} ${c.text}`), tags: new Set(c.tags.flatMap((t) => tok(t))) }));
const N = docs.length, avg = docs.reduce((a, d) => a + d.t.length, 0) / Math.max(1, N);
const df = new Map<string, number>();
for (const d of docs) for (const w of new Set(d.t)) df.set(w, (df.get(w) || 0) + 1);

export function retrieve(query: string, opts: { k?: number; project?: string; focus?: string } = {}): Hit[] {
  const q = tok(query);
  const k = opts.k ?? 5;
  const scored = docs
    .filter((d) => !opts.project || d.c.project === opts.project)
    .map((d) => {
      const tf = new Map<string, number>();
      for (const w of d.t) tf.set(w, (tf.get(w) || 0) + 1);
      let s = 0;
      for (const w of new Set(q)) {
        const f = tf.get(w) || 0;
        if (!f) continue;
        const idf = Math.log(1 + (N - (df.get(w) || 0) + 0.5) / ((df.get(w) || 0) + 0.5));
        s += idf * ((f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (d.t.length / avg))));
        if (d.tags.has(w)) s += idf * 0.8; // tag filtering: a hit on a tag counts extra
      }
      if (opts.focus && d.c.focus?.includes(opts.focus)) s += 2;
      return { ...d.c, score: s } as Hit;
    })
    .filter((h) => h.score > 0 || (opts.project && opts.focus && h.focus?.includes(opts.focus)))
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, k);
}

export const byId = (id: string) => CHUNKS.find((c) => c.id === id);

// Curated answers for the starter prompts: returned instantly, with citations, and no model call.
type Starter = { text: string; cite: string[] };
const STARTERS = (starters as { answers: Record<string, Starter> }).answers;
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
export function starterAnswer(q: string): { text: string; sources: { n: number; label: string; href: string }[] } | null {
  const a = STARTERS[norm(q)];
  if (!a) return null;
  return { text: a.text, sources: a.cite.map((id, i) => { const c = byId(id)!; return { n: i + 1, label: c.source.label, href: c.source.href }; }) };
}
