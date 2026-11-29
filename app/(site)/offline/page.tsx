import type { Metadata } from "next";
import RetryButton from "./RetryButton";

// Shown by the service worker when there is no internet and the page wasn't saved before.
export const metadata: Metadata = {
  title: "You're offline · Bijay Paudel",
  robots: { index: false, follow: false },
};

export default function Offline() {
  return (
    <main className="nf2 off">
      <div className="off-card">
        <div className="off-tally">
          <img src="/tally/sad.webp" alt="Tally the robot, looking sad" width={120} height={133} />
          {/* sad face on Tally's screen */}
          <svg className="off-face" viewBox="0 0 82 56" aria-hidden="true">
            <path d="M14 22 q8 -7 16 -2" /><path d="M68 22 q-8 -7 -16 -2" />
            <ellipse cx="24" cy="30" rx="6" ry="7" fill="#e8fffb" stroke="none" /><ellipse cx="58" cy="30" rx="6" ry="7" fill="#e8fffb" stroke="none" />
            <circle cx="24" cy="32" r="3.6" fill="#0b2238" stroke="none" /><circle cx="58" cy="32" r="3.6" fill="#0b2238" stroke="none" />
            <path d="M32 47 q9 -7 18 0" stroke="#5eead4" />
            <ellipse className="off-tear" cx="66" cy="40" rx="2.2" ry="3.2" fill="#7dd3fc" stroke="none" />
          </svg>
        </div>
        <p className="nf2-sql"><span>SELECT</span> * <span>FROM</span> internet; <em>-- connection lost</em></p>
        <h1>You're offline</h1>
        <p className="off-lead">Tally can't reach the internet right now. Pages you've already visited still work, so try one of these, or check your connection and try again.</p>
        <RetryButton />
        <nav className="nf2-links" aria-label="Saved pages">
          <a href="/">Home</a><a href="/work">Work</a><a href="/journey">Journey</a><a href="/writing">Writing</a>
        </nav>
      </div>
    </main>
  );
}
