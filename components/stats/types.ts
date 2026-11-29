export type Pt = { day: string; views: number; visitors: number };
export type Kv = { k: string; v: number };
export type Run = { status: string; started_at: string | null; finished_at: string | null; raw_rows: number };
export type StatsData = {
  kpi: { v: number; u: number };
  series: Pt[];            // last 90 days, oldest first (zeros included)
  firstDay: string | null; // first day with any data
  pages: Kv[]; sources: Kv[]; countries: Kv[]; devices: Kv[]; topics: Kv[];
  clicks: Kv[];            // email / linkedin / github / resume / contact_form / booking, last 30 days
  today: { v: number; u: number };
  runs: Run[];             // newest first
  since: { t: string | null; total: number };
  heat: { dow: number; hour: number; v: number }[]; // dow 1 = Monday … 7 = Sunday, hour 0–23 (Central time)
  reportingRows: number;
};
