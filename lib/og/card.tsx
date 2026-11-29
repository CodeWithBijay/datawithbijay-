import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Share card (1200x630) for posts and case studies. Built once at deploy time, so
// LinkedIn, X and Slack show a real preview instead of the generic site card.
export const OG_SIZE = { width: 1200, height: 630 };

const dir = join(process.cwd(), "lib/og");
const load = (f: string) => readFile(join(dir, f));

export async function ogCard({ kicker, title, summary, result, meta }: { kicker: string; title: string; summary?: string; result?: string; meta?: string }) {
  const [head, mono, body, face] = await Promise.all([
    load("space-grotesk-latin-600-normal.woff"), load("jetbrains-mono-latin-500-normal.woff"), load("inter-latin-400-normal.woff"), load("face.jpg"),
  ]);
  const size = title.length > 70 ? 54 : title.length > 45 ? 62 : 72;
  const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", background: "#071a2c",
        backgroundImage: "linear-gradient(rgba(125,211,252,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(125,211,252,.07) 1px, transparent 1px)", backgroundSize: "48px 48px",
        borderLeft: "6px solid #5eead4", color: "#e6f1fb", fontFamily: "Inter" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", alignSelf: "flex-start", gap: 12, padding: "10px 20px", borderRadius: 999, border: "1.5px solid rgba(94,234,212,.45)",
            background: "rgba(94,234,212,.08)", fontFamily: "Mono", fontSize: 22, color: "#5eead4" }}>
            <div style={{ width: 10, height: 10, borderRadius: 5, background: "#5eead4" }} />{kicker}
          </div>
          <div style={{ display: "flex", marginTop: 36, fontFamily: "Head", fontSize: size, lineHeight: 1.08, letterSpacing: -1.5, color: "#f3f8fd" }}>{clip(title, 110)}</div>
          {result ? (
            <div style={{ display: "flex", marginTop: 28, padding: "14px 20px", borderLeft: "4px solid #5eead4", background: "rgba(94,234,212,.08)", fontSize: 27, lineHeight: 1.35, color: "#e6f1fb" }}>{clip(result, 120)}</div>
          ) : summary ? (
            <div style={{ display: "flex", marginTop: 26, fontSize: 28, lineHeight: 1.4, color: "#9fbdd6" }}>{clip(summary, 150)}</div>
          ) : null}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`data:image/jpeg;base64,${face.toString("base64")}`} width={64} height={64} style={{ borderRadius: 32, border: "2px solid #5eead4" }} alt="" />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontFamily: "Head", fontSize: 28, color: "#f3f8fd" }}>Bijay Paudel</div>
              <div style={{ fontFamily: "Mono", fontSize: 20, color: "#5eead4" }}>bijay-paudel.com.np</div>
            </div>
          </div>
          {meta ? <div style={{ fontFamily: "Mono", fontSize: 20, color: "#7f9fbb" }}>{meta}</div> : null}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Head", data: head, weight: 600, style: "normal" },
        { name: "Mono", data: mono, weight: 500, style: "normal" },
        { name: "Inter", data: body, weight: 400, style: "normal" },
      ],
    }
  );
}
