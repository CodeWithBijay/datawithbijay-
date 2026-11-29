import type { MetadataRoute } from "next";

// Web app manifest (served at /manifest.webmanifest): lets visitors install the site like an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Bijay Paudel · Data Analyst & Analytics Engineer",
    short_name: "Bijay Paudel",
    description: "Portfolio of Bijay Paudel: data analysis, analytics engineering and the pipelines behind them.",
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#071a2c",
    theme_color: "#071a2c",
    categories: ["business", "productivity", "education"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    shortcuts: [
      { name: "Work", short_name: "Work", url: "/work", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "Contact", short_name: "Contact", url: "/contact", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
