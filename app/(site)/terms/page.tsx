import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of use · Bijay Paudel",
  description: "The simple rules for using this website and its content.",
  alternates: { canonical: "/terms" },
};

const UPDATED = "November 28, 2026";

export default function Terms() {
  return (
    <main className="cp lg">
      <nav className="cp-top">
        <a href="/" className="cp-home">Bijay Paudel</a>
        <a href="/" className="cp-back">← Back to the site</a>
      </nav>
      <article className="cp-art">
        <div className="cp-meta"><span className="cp-topic">Terms</span><span>Last updated {UPDATED}</span></div>
        <h1>Terms of use</h1>
        <p className="cp-lead">By using this website you agree to these simple terms.</p>
        <div className="cp-body">
          <h2>The content is mine</h2>
          <p>The writing, project write-ups, diagrams, design and the Tally character on this site belong to Bijay Paudel. You are welcome to read, link to and share pages. Please don't copy large parts of them, present them as your own, or use them to train AI models without asking first.</p>

          <h2>Code</h2>
          <p>Code in my public GitHub repositories is covered by the license in each repository.</p>

          <h2>Tally's answers</h2>
          <p>Tally, the site's assistant, is an AI and can get things wrong. Treat its answers as a friendly guide, not as official statements. For anything important, such as my availability or work authorization, contact me directly.</p>

          <h2>Fair use of the site</h2>
          <p>Please don't try to break, overload or scrape the site, or use the contact form or chat to send spam. Requests are rate limited, and abuse may be blocked.</p>

          <h2>No guarantees</h2>
          <p>The site and its content are provided as they are. I try to keep everything accurate and up to date, but I can't promise it is complete or free of errors, and I'm not responsible for websites I link to.</p>

          <h2>Privacy</h2>
          <p>How the site handles data is explained in the <a href="/privacy">privacy policy</a>.</p>

          <h2>Questions</h2>
          <p>Email <a href="mailto:hello@bijay-paudel.com.np">hello@bijay-paudel.com.np</a>. If these terms change, the date at the top will change too.</p>
        </div>
        <footer className="cp-foot">
          <a href="/privacy">Privacy policy →</a>
          <a href="/contact">Contact →</a>
        </footer>
      </article>
    </main>
  );
}
