// A tiny fake Gemini server for testing Tally without a key or any cost:
//   node scripts/mock-gemini.mjs &  GEMINI_API_BASE=http://localhost:4010 GEMINI_API_KEY=test npm run start
import http from "node:http";
const sse = (res, parts) => { res.write(`data: ${JSON.stringify({ candidates: [{ content: { role: "model", parts } }] })}\n\n`); };
http.createServer((req, res) => {
  let b = ""; req.on("data", (c) => (b += c)); req.on("end", async () => {
    const j = JSON.parse(b || "{}"), last = j.contents?.[j.contents.length - 1], flat = JSON.stringify(last);
    res.writeHead(200, { "Content-Type": "text/event-stream" });
    const say = async (t) => { for (const w of t.match(/\S+\s*/g) || []) { sse(res, [{ text: w }]); await new Promise((r) => setTimeout(r, 15)); } };
    if (last?.parts?.some((p) => p.functionResponse)) await say("The fraud models are a logistic regression for alert risk and a Poisson regression for volume [1]. Results were measured on a final test set run once [2].");
    else if (/visitor_message>(?:\\n|\s)*take me to/i.test(flat)) sse(res, [{ functionCall: { name: "navigate_to_section", args: { section_id: "fraud" } }, thoughtSignature: "sig" }]);
    else if (/visitor_message>(?:\\n|\s)*send a message/i.test(flat)) sse(res, [{ functionCall: { name: "submit_contact_inquiry", args: { name: "Ada Recruiter", email: "ada@example.com", inquiry_type: "recruiting", message: "We have a data engineer role." } }, thoughtSignature: "sig" }]);
    else if (/visitor_message>(?:\\n|\s)*(how does|explain the models)/i.test(flat)) sse(res, [{ functionCall: { name: "get_project_details", args: { project_id: "fraud", focus_area: "modeling" } }, thoughtSignature: "sig" }]);
    else if (/job description mode/i.test(j.systemInstruction?.parts?.[0]?.text || "")) await say("Strong fit on SQL and Python.\n\n| Requirement | Evidence | Fit |\n|---|---|---|\n| SQL | Point-in-time features [1] | Match |\n\n**Gaps**\n- Snowflake\n- Databricks");
    else await say("Bijay builds **nightly data pipelines** on PostgreSQL and GitHub Actions [1].");
    res.end();
  });
}).listen(4010, () => console.log("mock gemini on :4010"));
