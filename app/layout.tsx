import type { Metadata, Viewport } from "next";
// Fonts are served from this site itself (no request to Google): Latin subsets only, to keep them small
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/ibm-plex-sans-condensed/latin-700.css";

const SITE = "https://www.bijay-paudel.com.np";
const TITLE = "Bijay Paudel · Data Analyst & Analytics Engineer";
const DESC = "Data analyst and analytics engineer who turns messy data into clear answers and builds the pipelines behind them with SQL, Python and Power BI.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/", types: { "application/rss+xml": [{ url: "/feed.xml", title: "Bijay Paudel · Field notes" }] } },
  applicationName: "Bijay Paudel",
  appleWebApp: { capable: true, title: "Bijay Paudel", statusBarStyle: "black-translucent" },
  authors: [{ name: "Bijay Paudel", url: SITE }],
  keywords: ["Bijay Paudel", "data analyst", "analytics engineer", "data engineer", "SQL", "Python", "PostgreSQL", "Microsoft Fabric", "portfolio"],
  robots: { index: true, follow: true },
  // Site icon for browser tabs and Google results. Fixed addresses (no build hash) and true sizes:
  // Google needs a square icon of at least 48×48 linked from the homepage.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
  other: { "tdm-reservation": "1" },
  // Google Search Console: set GOOGLE_SITE_VERIFICATION in Vercel → Settings → Environment Variables
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  openGraph: {
    type: "website",
    url: "/",
    siteName: "DataWithBijay",
    title: TITLE,
    description: DESC,
    locale: "en_US",
    images: [{ url: "/og-card.png", width: 1200, height: 630, alt: "Bijay Paudel · Data Analyst & Analytics Engineer · DataWithBijay" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: ["/og-card.png"],
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#071a2c" };

// The outer page shell shared by the site and the Keystatic editor (/keystatic).
// Site styles, structured data and analytics live in app/(site)/layout.tsx so they never touch the editor.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
            <body>{children}</body>
    </html>
  );
}
