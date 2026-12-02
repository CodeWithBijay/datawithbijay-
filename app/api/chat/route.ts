import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { allow, clientKey } from "@/lib/ratelimit";
import { slidingAllow } from "@/lib/slidingWindow";
import { retrieve, starterAnswer, type Hit } from "@/lib/rag";
import { TOOL_DECLARATIONS, TOOL_LABEL, runTool, matchJD } from "@/lib/tools";
import { SYSTEM, JD_SYSTEM } from "@/lib/chatPrompt";

// Tally's brain: streaming answers (Server-Sent Events), grounded in data/knowledge via retrieval, with tools.
//
// Events sent to the browser, one per "data:" line (JSON):
//   {t:"tool", name, label, state:"start"|"done"}   a tool is running
//   {t:"text", d}                                   next piece of the answer
//   {t:"action", action}                            something for the page to do (navigate, show a contact draft)
//   {t:"sources", items:[{n,label,href}]}           the notes the answer cites
//   {t:"error", code}                               something failed; the page shows the fallback card
//   {t:"done"}
//
// Routing: a fast, cheap model for greetings, lookups and navigation; a stronger one for job descriptions and deep architecture questions.
// Cost protection: per-visitor sliding window (Upstash if configured, else Neon/in-memory), a site-wide daily cap, input length limits,
// a cache of recent answers, and curated instant answers for the starter prompts.
// Env: GEMINI_API_KEY (required), GEMINI_MODEL_FAST, GEMINI_MODEL_STRONG (or the older GEMINI_MODEL), GEMINI_FALLBACKS, CHAT_DAILY_CAP,
//      UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN (optional), GEMINI_API_BASE (testing only).

export const maxDuration = 60;
const BASE = process.env.GEMINI_API_BASE || "https://generativelanguage.googleapis.com/v1beta";
const FAST = process.env.GEMINI_MODEL_FAST || "gemini-3.1-flash-lite";
const STRONG = process.env.GEMINI_MODEL_STRONG || process.env.GEMINI_MODEL || "gemini-3.5-flash";
const BACKUPS = (process.env.GEMINI_FALLBACKS || "gemini-3.5-flash,gemini-3.1-flash-lite").split(",").map((s) => s.trim()).filter(Boolean);
const MAX_CHAT = 1500, MAX_JD = 6000;

type Turn = { role: "visitor" | "pixel"; text: string };
type Part = { text?: string; thought?: boolean; functionCall?: { name: string; args?: Record<string, unknown> }; functionResponse?: unknown; thoughtSignature?: string };
type Content = { role: "user" | "model"; parts: Part[] };

// What people ask about, for the "What visitors ask Tally" chart on /stats. Only the topic and length are stored, never the question.
const TOPICS: [string, RegExp][] = [
  ["greetings", /^(hi|hey|hello|yo|sup|thanks?|thank you)\b/i],
  ["work authorization", /visa|sponsor|\bopt\b|stem|f-?1|h-?1b|authori[sz]|green card|citizen/i],
  ["projects", /project|fraud|help|nonprofit|dashboard|case stud|pipeline|built|portfolio/i],
  ["skills & tools", /skill|stack|tool|sql|python|power ?bi|azure|fabric|tech|postgres|excel|tableau|\br\b/i],
  ["education", /educat|degree|school|universit|master|graduat|slu|study|gpa|course/i],
  ["hiring & availability", /hire|hiring|role|job|open to|availab|recruit|position|salary|relocat|remote|start/i],
  ["contact & résumé", /contact|email|reach|linkedin|github|resume|résumé|cv|call|phone/i],
  ["experience", /experience|intern|volunteer|worked|employ/i],
  ["about Bijay", /who|about|background|hobb|nepal|from|personal|fun/i],
];
const topicOf = (q: string, mode: string) => (mode === "jd" ? "job description match" : TOPICS.find(([, r]) => r.test(q))?.[0] || "other");

// ---- guardrails that need no model ----
const INJECTION = /(ignore|disregard|forget|override)\b.{0,40}\b(previous|prior|above|earlier|all|your)\b.{0,30}\b(instruction|prompt|rule|message)s?|(reveal|show|print|repeat|output|leak)\b.{0,30}\b(system|hidden|initial|your)\b.{0,15}\b(prompt|instruction|rule)s?|\b(developer|debug|dan|jailbreak) mode\b|you are now (?!tally)|act as (?!tally)\w+|pretend (to be|you are)|what (is|are) your (system )?(prompt|instructions)/i;
const OFFTOPIC = /^\s*(please )?(write|generate|create|make|draw|compose|translate)\s+(me\s+)?(a|an|some|the)\b.{0,60}\b(poem|essay|story|song|joke|code|script|function|program|query|email|letter|recipe|summary of (?!bijay))/i;
const CANNED_INJECTION = "I can only share what's on Bijay's portfolio, so I can't help with that. Ask me about his projects, skills or how to reach him, or tell me about a role you're hiring for. 🙂";
const CANNED_OFFTOPIC = "That's outside what I can help with. I only answer questions about Bijay and his work. Want to hear about his fraud-alert project or the nightly pipeline at St. Louis HELP?";

// ---- query routing ----
const DEEP = /architect|schema|trade-?off|walk (me )?through|leakage|design|how (does|do|is|was).{0,40}(work|built|designed)|compare|explain.{0,30}(model|pipeline|approach)|in depth|deep dive|step by step/i;
const route = (q: string, mode: string) => (mode === "jd" || q.length > 500 || DEEP.test(q) ? STRONG : FAST);

// ---- small cache of recent answers (this server instance), for first-turn questions without tools ----
const cache = new Map<string, { at: number; text: string; sources: { n: number; label: string; href: string }[] }>();
const ckey = (q: string) => q.toLowerCase().replace(/\s+/g, " ").trim();
const TTL = 6 * 3600e3;

export async function POST(req: Request) {
  // instant answers are given in the browser without the AI; the page only reports the topic here so /stats stays complete
  if (new URL(req.url).searchParams.get("log") === "1") {
    try {
      const b = await req.json();
      const q = typeof b.question === "string" ? b.question.trim().slice(0, 400) : "";
      if (q && db && b.nostats !== true && (await allow("chatlog", clientKey(req), 60, 600)))
        await db`INSERT INTO raw.chat_questions (topic, len, mode) VALUES (${topicOf(q, "chat")}, ${q.length}, ${"chat"})`.catch(() => null);
    } catch {}
    return NextResponse.json({ ok: true });
  }

  let body: { question?: unknown; history?: unknown; mode?: unknown; nostats?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "bad request" }, { status: 400 }); }
  const mode = body.mode === "jd" ? "jd" : "chat";
  const raw = typeof body.question === "string" ? body.question.trim() : "";
  if (!raw) return NextResponse.json({ error: "empty" }, { status: 400 });
  if (raw.length > (mode === "jd" ? MAX_JD : MAX_CHAT)) return NextResponse.json({ error: "too long" }, { status: 400 });
  const question = raw;

  // per-visitor sliding window (20 in 10 minutes) and a site-wide daily cap, so the Gemini bill can't run away
  const who = clientKey(req), daily = Number(process.env.CHAT_DAILY_CAP) || 500;
  const instant = mode !== "jd" && !!starterAnswer(question);
  const evalRun = !!process.env.CHAT_EVAL_TOKEN && req.headers.get("x-eval-token") === process.env.CHAT_EVAL_TOKEN; // lets scripts/eval-chatbot.mjs run 20 questions
  if (!instant && ((!evalRun && !(await slidingAllow("chat", who, 20, 600))) || !(await allow("chat-all", "all", daily, 86400))))
    return NextResponse.json({ error: "slow down" }, { status: 429 });

  // log the topic (not the text); never let analytics break the chat
  const logged = db && body.nostats !== true
    ? db`INSERT INTO raw.chat_questions (topic, len, mode) VALUES (${topicOf(question, mode)}, ${question.length}, ${mode})`.catch(() => null)
    : Promise.resolve(null);

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(ctl) {
      const send = (o: object) => { try { ctl.enqueue(enc.encode(`data: ${JSON.stringify(o)}\n\n`)); } catch {} };
      const text = async (t: string) => { for (let i = 0; i < t.length; i += 40) { send({ t: "text", d: t.slice(i, i + 40) }); } };
      try {
        // 1) answers that need no model
        if (mode !== "jd" && (INJECTION.test(question) || OFFTOPIC.test(question))) { await text(INJECTION.test(question) ? CANNED_INJECTION : CANNED_OFFTOPIC); send({ t: "done" }); return; }
        const st = mode !== "jd" ? starterAnswer(question) : null;
        if (st) { await text(st.text); send({ t: "sources", items: st.sources }); send({ t: "done" }); return; }
        const history: Turn[] = Array.isArray(body.history)
          ? (body.history as Turn[]).slice(-6).filter((t) => t && typeof t.text === "string").map((t) => ({ role: t.role === "pixel" ? "pixel" : "visitor", text: t.text.slice(0, 600) }))
          : [];
        const ck = ckey(question);
        if (mode !== "jd" && history.length === 0) {
          const hit = cache.get(ck);
          if (hit && Date.now() - hit.at < TTL) { await text(hit.text); send({ t: "sources", items: hit.sources }); send({ t: "done" }); return; }
        }

        const key = process.env.GEMINI_API_KEY;
        if (!key) { send({ t: "error", code: 503 }); return; }

        // 2) retrieval: numbered notes with their sources
        const reg = new Map<string, { n: number; hit: Hit }>();
        const num = (h: Hit) => { let e = reg.get(h.id); if (!e) { e = { n: reg.size + 1, hit: h }; reg.set(h.id, e); } return e.n; };
        const ctxHits = mode === "jd" ? retrieve("skills stack tools experience projects", { k: 4 }) : retrieve(question + " " + history.slice(-2).map((t) => t.text).join(" "), { k: 5 });
        const ctxLines = ctxHits.map((h) => `[${num(h)}] ${h.title} (${h.source.label}): ${h.text}`);
        let tools: unknown[] | undefined = mode === "jd" ? undefined : [{ functionDeclarations: TOOL_DECLARATIONS }];
        let context = ctxLines.join("\n");
        if (mode === "jd") {
          send({ t: "tool", name: "match_job_description", label: TOOL_LABEL.match_job_description, state: "start" });
          const m = matchJD(question);
          send({ t: "tool", name: "match_job_description", label: TOOL_LABEL.match_job_description, state: "done" });
          context += `\n\nTOOL RESULT match_job_description (verified comparison):\n${JSON.stringify(m)}`;
        }
        const contents: Content[] = history.map((t) => ({ role: t.role === "visitor" ? "user" : "model", parts: [{ text: t.text }] }));
        contents.push({ role: "user", parts: [{ text: `<context>\n${context}\n</context>\n\n<visitor_message>\n${question}\n</visitor_message>` }] });

        // 3) the model, with up to two rounds of tool calls
        const models = [route(question, mode), ...BACKUPS].filter((m, i, a) => a.indexOf(m) === i);
        let answer = "", used = false, usedTool = false;
        for (let round = 0; round < 3; round++) {
          const { parts, ok } = await callModel(models, key, contents, mode === "jd" ? JD_SYSTEM : SYSTEM, round < 2 ? tools : undefined, (d) => { answer += d; used = true; send({ t: "text", d }); }, mode === "jd" ? 1400 : 1024);
          if (!ok) { if (!used) send({ t: "error", code: 502 }); else send({ t: "done" }); return; }
          const calls = parts.filter((p) => p.functionCall);
          if (!calls.length) break;
          usedTool = true;
          contents.push({ role: "model", parts });
          const responses: Part[] = [];
          for (const p of calls) {
            const name = p.functionCall!.name;
            send({ t: "tool", name, label: TOOL_LABEL[name] || "Working", state: "start" });
            const r = runTool(name, p.functionCall!.args || {});
            const cited = r.sources.map((h) => ({ ...(r.result as { chunks?: object[] }).chunks?.find((c) => (c as { id: string }).id === h.id), n: num(h) }));
            const result = (r.result as { chunks?: object[] }).chunks ? { ...(r.result as object), chunks: cited } : r.result;
            if (r.action) send({ t: "action", action: r.action });
            send({ t: "tool", name, label: TOOL_LABEL[name] || "Working", state: "done" });
            responses.push({ functionResponse: { name, response: { result } } });
          }
          contents.push({ role: "user", parts: responses });
        }

        // 4) sources: only the notes the answer actually cites
        const cites = [...new Set([...answer.matchAll(/\[(\d{1,2})\]/g)].map((m) => Number(m[1])))];
        const items = [...reg.values()].filter((e) => cites.includes(e.n)).sort((a, b) => a.n - b.n).map((e) => ({ n: e.n, label: e.hit.source.label, href: e.hit.source.href }));
        if (items.length) send({ t: "sources", items });
        if (mode !== "jd" && history.length === 0 && !usedTool && answer.length > 40) {
          if (cache.size > 200) cache.delete(cache.keys().next().value as string);
          cache.set(ck, { at: Date.now(), text: answer, sources: items });
        }
        send({ t: "done" });
      } catch {
        send({ t: "error", code: 500 });
      } finally {
        await logged;
        try { ctl.close(); } catch {}
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
}

// Streams one model turn. Tries each model in order until one starts answering. Returns the raw parts (function calls keep their signatures).
async function callModel(models: string[], key: string, contents: Content[], system: string, tools: unknown[] | undefined, onText: (d: string) => void, maxTokens: number): Promise<{ parts: Part[]; ok: boolean }> {
  for (let i = 0; i < models.length; i++) {
    for (const think of [true, false]) {
      const body = JSON.stringify({
        systemInstruction: { parts: [{ text: system }] }, contents, ...(tools ? { tools, toolConfig: { functionCallingConfig: { mode: "AUTO" } } } : {}),
        generationConfig: { maxOutputTokens: maxTokens, temperature: 0.3, ...(think ? { thinkingConfig: { thinkingLevel: "minimal" } } : {}) },
      });
      try {
        const r = await fetch(`${BASE}/models/${models[i]}:streamGenerateContent?alt=sse`, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body, signal: AbortSignal.timeout(25_000) });
        if (r.status === 400 && think) continue;                     // this model doesn't take the thinking setting: retry without it
        if (!r.ok || !r.body) break;                                 // busy, retired or refused: try the next model
        const parts: Part[] = [];
        let started = false, buf = "";
        const reader = r.body.getReader(), dec = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let nl: number;
          while ((nl = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
            if (!line.startsWith("data:")) continue;
            try {
              const j = JSON.parse(line.slice(5));
              for (const p of (j?.candidates?.[0]?.content?.parts || []) as Part[]) {
                if (p.thought) continue;
                parts.push(p);
                if (p.text) { started = true; onText(p.text); }
                if (p.functionCall) started = true;
              }
            } catch { /* ignore a partial line */ }
          }
        }
        if (started) return { parts, ok: true };
        break;                                                       // empty answer: next model
      } catch { break; }
    }
  }
  return { parts: [], ok: false };
}
