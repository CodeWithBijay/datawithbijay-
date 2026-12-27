// Tally's tools (Gemini function calling). Three run on the server; navigate and the contact draft are returned to the browser as actions.
import { retrieve, byId, type Hit } from "@/lib/rag";

export const SECTIONS = ["home", "about", "stack", "work", "journey", "blog", "contact", "stats", "fraud", "help", "pipeline"] as const;
export const PROJECTS = ["fraud", "help", "pipeline"] as const;
export const FOCUS = ["overview", "architecture", "schema", "modeling", "results", "tradeoffs"] as const;

export const TOOL_DECLARATIONS = [
  { name: "get_project_details", description: "Get the verified technical details of one of Bijay's projects: architecture, schema, modeling choices, results or trade-offs. Use for any question about how a project works.",
    parameters: { type: "OBJECT", properties: { project_id: { type: "STRING", enum: [...PROJECTS], description: "fraud = Fraud Operations Decision Intelligence, help = St. Louis HELP nightly pipeline, pipeline = this website's own data pipeline" }, focus_area: { type: "STRING", enum: [...FOCUS] } }, required: ["project_id"] } },
  { name: "match_job_description", description: "Compare a pasted job description with Bijay's verified skills and projects. Returns matches, partial matches and honest gaps.",
    parameters: { type: "OBJECT", properties: { jd_text: { type: "STRING" } }, required: ["jd_text"] } },
  { name: "navigate_to_section", description: "Scroll the visitor to a page or project on the portfolio (for example when they ask to see his projects, journey or contact form).",
    parameters: { type: "OBJECT", properties: { section_id: { type: "STRING", enum: [...SECTIONS] } }, required: ["section_id"] } },
  { name: "submit_contact_inquiry", description: "Prepare a message to Bijay from a recruiter or collaborator. Only call it once the visitor has given a name, an email and what they want to say. The visitor reviews and presses Send themselves.",
    parameters: { type: "OBJECT", properties: { name: { type: "STRING" }, email: { type: "STRING" }, inquiry_type: { type: "STRING", enum: ["recruiting", "collaboration", "question", "other"] }, message: { type: "STRING" } }, required: ["name", "email", "message"] } },
] as const;

export const TOOL_LABEL: Record<string, string> = {
  get_project_details: "Reading project notes",
  match_job_description: "Matching the job description",
  navigate_to_section: "Taking you there",
  submit_contact_inquiry: "Preparing your message",
};

// --- job-description matching: every claim maps to something verified in the knowledge base ---
type Skill = { name: string; re: RegExp; status: "match" | "partial" | "gap"; evidence: string; chunk?: string };
const SKILLS: Skill[] = [
  { name: "SQL", re: /\bsql\b|t-?sql|postgres/i, status: "match", evidence: "Point-in-time feature SQL for the fraud project; PostgreSQL raw/cleaned/reporting layers at St. Louis HELP.", chunk: "fraud-architecture" },
  { name: "Python", re: /\bpython\b|pandas|numpy/i, status: "match", evidence: "Nightly Jotform API extract and load at St. Louis HELP; logistic and Poisson models in the fraud project.", chunk: "help-pipeline" },
  { name: "PostgreSQL", re: /postgres/i, status: "match", evidence: "Warehouse for the HELP pipeline, the fraud project (590,540 transactions) and this website's analytics.", chunk: "help-pipeline" },
  { name: "ETL / ELT pipelines", re: /\betl\b|\belt\b|pipeline|data engineering|orchestrat/i, status: "match", evidence: "Nightly scheduled pipelines on GitHub Actions with raw, cleaned and reporting layers.", chunk: "help-pipeline" },
  { name: "Data modeling", re: /data model|dimensional|star schema|warehouse|schema/i, status: "match", evidence: "Three-layer warehouse design and point-in-time feature tables.", chunk: "help-why" },
  { name: "Power BI", re: /power ?bi/i, status: "match", evidence: "Listed skill; the HELP project feeds a dashboard and donor reports.", chunk: "bg-skills" },
  { name: "Microsoft Fabric", re: /\bfabric\b/i, status: "partial", evidence: "Listed in his skills and he attends the St. Louis Fabric and Power BI meetup; the verified project work uses PostgreSQL, not Fabric.", chunk: "bg-skills" },
  { name: "Azure (Data Factory, Synapse)", re: /azure|data factory|synapse/i, status: "partial", evidence: "Listed skills (Azure Data Factory, Synapse); no shipped project on the site uses them yet.", chunk: "bg-skills" },
  { name: "Machine learning", re: /machine learning|\bml\b|predictive|modeling|regression|forecast/i, status: "partial", evidence: "Classical ML in the fraud project (logistic regression, Poisson forecast, leakage-guarded time split). No deep learning on the site.", chunk: "fraud-models" },
  { name: "Statistics", re: /statistic|hypothesis|a\/b/i, status: "match", evidence: "Coursework in statistical methods; time-split evaluation and forecast intervals in the fraud project.", chunk: "bg-education" },
  { name: "Excel / R", re: /\bexcel\b|\br\b|tidyverse/i, status: "match", evidence: "Listed skills (Excel, R, tidyverse coursework).", chunk: "bg-summary" },
  { name: "GitHub Actions / CI", re: /github actions|ci\/cd|\bci\b|automation/i, status: "match", evidence: "Runs the nightly pipelines for HELP and this website.", chunk: "pipe-flow" },
  { name: "Streamlit / apps", re: /streamlit|dashboard|data app/i, status: "match", evidence: "Streamlit decision-support app for the fraud project.", chunk: "fraud-architecture" },
  { name: "PySpark / Spark", re: /pyspark|\bspark\b/i, status: "gap", evidence: "Not in his verified projects or skills." },
  { name: "Databricks", re: /databricks/i, status: "gap", evidence: "Not in his verified projects or skills." },
  { name: "Snowflake", re: /snowflake/i, status: "gap", evidence: "Not in his verified projects or skills." },
  { name: "AWS (S3, Redshift, Glue)", re: /\baws\b|redshift|\bglue\b|\bs3\b/i, status: "gap", evidence: "Not in his verified projects or skills." },
  { name: "dbt", re: /\bdbt\b/i, status: "gap", evidence: "Not in his verified projects or skills; his transformations are plain SQL." },
  { name: "Airflow", re: /airflow/i, status: "gap", evidence: "Not in his verified projects or skills; scheduling is done with GitHub Actions." },
  { name: "Tableau / Looker", re: /tableau|looker/i, status: "gap", evidence: "Not in his verified projects or skills (he uses Power BI)." },
  { name: "BigQuery / GCP", re: /bigquery|\bgcp\b/i, status: "gap", evidence: "Not in his verified projects or skills." },
];
export function matchJD(jd: string) {
  const hit = SKILLS.filter((s) => s.re.test(jd));
  const pick = (st: Skill["status"]) => hit.filter((s) => s.status === st).map((s) => ({ requirement: s.name, evidence: s.evidence, source: s.chunk ? byId(s.chunk)?.source : undefined }));
  return {
    matches: pick("match"), partial: pick("partial"), gaps: pick("gap"),
    note: hit.length ? "Requirements were detected by keyword; judge seniority, years of experience and domain from the job text itself." : "No known skills were detected in this text. Say so honestly and ask the visitor to paste the full job description.",
    reminder: "Bijay graduated in December 2026. His OPT approval is pending; once approved he can work in the U.S. on OPT + STEM OPT with no sponsorship needed to start.",
  };
}

export type ToolResult = { result: unknown; sources: Hit[]; action?: { type: "navigate"; section: string } | { type: "contact_draft"; draft: { name: string; email: string; inquiry_type: string; message: string } } };

export function runTool(name: string, args: Record<string, unknown>): ToolResult {
  const str = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  if (name === "get_project_details") {
    const project = PROJECTS.includes(args.project_id as never) ? (args.project_id as string) : "";
    if (!project) return { result: { error: "unknown project_id" }, sources: [] };
    const focus = FOCUS.includes(args.focus_area as never) ? (args.focus_area as string) : "overview";
    const hits = retrieve(`${project} ${focus}`, { project, focus, k: 4 });
    return { result: { project, focus, chunks: hits.map((h) => ({ id: h.id, title: h.title, text: h.text, source: h.source })) }, sources: hits };
  }
  if (name === "match_job_description") return { result: matchJD(str(args.jd_text, 6000)), sources: [] };
  if (name === "navigate_to_section") {
    const section = SECTIONS.includes(args.section_id as never) ? (args.section_id as string) : "";
    return section ? { result: { ok: true, section }, sources: [], action: { type: "navigate", section } } : { result: { error: "unknown section_id" }, sources: [] };
  }
  if (name === "submit_contact_inquiry") {
    const email = str(args.email, 200), n = str(args.name, 100), message = str(args.message, 2000);
    if (!n || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) return { result: { error: "Need a name, a valid email and a message from the visitor first. Ask for what is missing." }, sources: [] };
    const types = ["recruiting", "collaboration", "question", "other"];
    const t = types.includes(args.inquiry_type as string) ? (args.inquiry_type as string) : "other";
    return { result: { ok: true, status: "draft shown to the visitor, who must press Send. Tell them to review it and press Send." }, sources: [], action: { type: "contact_draft", draft: { name: n, email, inquiry_type: t, message } } };
  }
  return { result: { error: "unknown tool" }, sources: [] };
}
