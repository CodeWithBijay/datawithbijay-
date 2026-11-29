import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { adminConfigured } from "@/lib/adminSession";

// Health check used by the daily GitHub Action (.github/workflows/health.yml).
// It only answers yes/no per part, never any values. Returns 503 if something important is broken.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const checks: Record<string, boolean> = {
    database: false,
    contactEmail: !!process.env.RESEND_API_KEY,
    tallyChat: !!process.env.GEMINI_API_KEY,
    adminLogin: adminConfigured(),
    editor: !!(process.env.KEYSTATIC_GITHUB_CLIENT_ID && process.env.KEYSTATIC_GITHUB_CLIENT_SECRET && process.env.KEYSTATIC_SECRET),
  };
  try {
    if (db) { await db`select 1`; checks.database = true; }
  } catch {}
  // a stats rollup that hasn't run for 2 days means the nightly GitHub Action is failing
  let statsFresh = true;
  try {
    if (db) {
      const r = (await db`select max(started_at) as last from ops.pipeline_runs where status = 'success'`) as { last: string | null }[];
      statsFresh = !!r[0]?.last && Date.now() - new Date(r[0].last).getTime() < 2 * 864e5;
    }
  } catch { statsFresh = true; } // table name differs or not used: don't fail on it
  checks.nightlyStats = statsFresh;

  const failed = Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => k);
  return NextResponse.json(
    { ok: failed.length === 0, failed, checks, at: new Date().toISOString() },
    { status: failed.length ? 503 : 200, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
  );
}
