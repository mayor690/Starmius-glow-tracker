import "./globals.css";
import type { Metadata, Viewport } from "next";
export const metadata: Metadata = { title: "Starmius Glow Tracker", description: "Your skincare routine, one glow day at a time." };
export const viewport: Viewport = { themeColor: "#fbf6f1", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:ital,wght@0,500;1,400&display=swap" />
      </head>
      <body className="min-h-dvh antialiased"><main className="mx-auto max-w-md px-5 pb-16 pt-8">{children}</main></body>
    </html>
  );
}
