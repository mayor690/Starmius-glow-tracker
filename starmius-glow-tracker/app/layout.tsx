import "./globals.css";
import type { Metadata, Viewport } from "next";

const description = "A calm skincare routine tracker. Build your shelf, tap through your morning and evening steps, journal how your skin feels, and see what actually works for you.";
export const metadata: Metadata = {
  title: { default: "Starmius Glow Tracker", template: "%s · Starmius" },
  description,
  applicationName: "Starmius Glow Tracker",
  openGraph: { title: "Starmius Glow Tracker", description, type: "website" },
  appleWebApp: { capable: true, title: "Glow", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#fbf6f1", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:ital,wght@0,500;1,400&display=swap" />
      </head>
      <body className="min-h-dvh antialiased">
        <main className="mx-auto max-w-md px-5 pb-28 pt-8">{children}</main>
      </body>
    </html>
  );
}
