import type { MetadataRoute } from "next";

// Web app manifest: makes the app installable on Android (Chrome, Edge, Samsung Internet) and
// gives iOS/desktop the name, colours and icons. Served at /manifest.webmanifest.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Starmius Glow Tracker",
    short_name: "Glow",
    description: "A calm skincare routine tracker. Build your shelf, keep your streak, see what works for your skin.",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fbf6f1",
    theme_color: "#fbf6f1",
    categories: ["health", "lifestyle", "shopping"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [{ name: "Today's routine", short_name: "Today", url: "/dashboard", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] }],
  };
}
