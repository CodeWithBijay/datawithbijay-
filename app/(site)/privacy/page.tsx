import type { Metadata } from "next";

// Privacy policy. Plain-language description of what this site collects. Keep it in step with the code:
// /api/track (page views), /api/contact (contact form), /api/chat (Tally), lib/ratelimit.ts, Vercel Analytics.
export const metadata: Metadata = {
  title: "Privacy · Bijay Paudel",
  description: "What this website collects, why, and how to ask for your data to be deleted.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "November 28, 2026";

export default function Privacy() {
  return (
    <main className="cp lg">
      <nav className="cp-top">
        <a href="/" className="cp-home">Bijay Paudel</a>
        <a href="/" className="cp-back">← Back to the site</a>
      </nav>
      <article className="cp-art">
        <div className="cp-meta"><span className="cp-topic">Privacy</span><span>Last updated {UPDATED}</span></div>
        <h1>Privacy policy</h1>
        <p className="cp-lead">This is my personal portfolio. It collects as little as possible, sets no cookies for visitors, and never sells or shares your data for advertising.</p>
        <div className="cp-body">
          <h2>Who runs this site</h2>
          <p>Bijay Paudel, based in the United States. For anything about your data, email <a href="mailto:hello@bijay-paudel.com.np">hello@bijay-paudel.com.np</a>.</p>

          <h2>Page views</h2>
          <p>When you open a page, the site records the page address, the website that sent you (only its name, like linkedin.com), your country, and whether you use a phone, tablet or computer. These numbers power the public <a href="/stats">site stats</a> page.</p>
          <p>Your IP address is not stored. To count unique visitors, the site makes a one-way code from your IP address, browser and the date. It changes every day, so you can't be followed from one day to the next. Add <code>?nostats</code> to any address to stop your own visits being counted in this browser.</p>
          <p>The site also uses Vercel Web Analytics, which counts visits without cookies.</p>

          <h2>The contact form</h2>
          <p>If you send a message, your name, email address and message are emailed to me (through the email service Resend) and a copy is saved in my database so nothing gets lost. You get a short confirmation email. I only use your details to reply to you. Ask me any time and I will delete your message.</p>

          <h2>Chatting with Tally</h2>
          <p>Questions you ask Tally, the site's assistant, are sent to Google's Gemini AI service to write an answer. The site does not store the text of your questions. It only keeps the general topic (for example "skills") and the length, to see what people ask about. Please don't type personal or sensitive information into the chat.</p>

          <h2>Spam protection</h2>
          <p>To stop abuse of the contact form and chat, the site keeps a scrambled code made from your IP address for a short time, together with a count of recent requests. It can't be turned back into your IP address.</p>

          <h2>Cookies and storage in your browser</h2>
          <p>Visitors get no cookies. The fonts are served from this site too, so loading a page doesn't contact Google or any other font service.</p>
          <p>A few small settings may be saved in your own browser so the site remembers them: your best score in the 404 game, whether Tally's voice is on, and the stats opt-out above. They never leave your device. The only cookie on this site is the login cookie for my private editor, which only I use.</p>

          <h2>Other services the site relies on</h2>
          <ul>
            <li><b>Vercel</b> hosts the site. Like any web host, its servers briefly see your IP address to deliver the pages.</li>
            <li><b>Neon</b> runs the database that holds page view counts and contact messages.</li>
            <li><b>Resend</b> sends the contact form emails, and <b>Google Gemini</b> answers Tally's questions, as described above.</li>
          </ul>

          <h2>Your choices</h2>
          <p>You can ask to see or delete anything you sent through the contact form by emailing <a href="mailto:hello@bijay-paudel.com.np">hello@bijay-paudel.com.np</a>. Page view records contain nothing that identifies you, so they can't be traced back to a person.</p>

          <h2>Changes</h2>
          <p>If this policy changes, the date at the top will change too.</p>
        </div>
        <footer className="cp-foot">
          <a href="/terms">Terms of use →</a>
          <a href="/contact">Contact →</a>
        </footer>
      </article>
    </main>
  );
}
