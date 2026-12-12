import "./globals.css";
import type { Metadata, Viewport } from "next";
import PwaRegister from "@/components/PwaRegister";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

// Share previews: the image comes from app/opengraph-image.tsx and app/twitter-image.tsx
// (1200x630), which Next.js wires into og:image / twitter:image automatically.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | ${SITE_TAGLINE}`, template: "%s · Starmius" },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["skincare routine", "skincare tracker", "habit tracker", "skin diary", "streak", "Starmius", "AWS Amplify"],
  authors: [{ name: "Starmius" }],
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  formatDetection: { telephone: false },
  openGraph: { type: "website", url: "/", siteName: SITE_NAME, title: `${SITE_NAME} | ${SITE_TAGLINE}`, description: SITE_DESCRIPTION, locale: "en_US" },
  twitter: { card: "summary_large_image", title: `${SITE_NAME} | ${SITE_TAGLINE}`, description: SITE_DESCRIPTION },
  appleWebApp: { capable: true, title: "Glow", statusBarStyle: "default" },
  other: { "mobile-web-app-capable": "yes" },
};
export const viewport: Viewport = {
  themeColor: "#fbf6f1", width: "device-width", initialScale: 1, viewportFit: "cover", colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:ital,wght@0,500;1,400&display=swap" />
      </head>
      <body className="min-h-dvh antialiased">
        <main className="mx-auto max-w-md px-5 pb-28 pt-8" style={{ paddingTop: "max(2rem, env(safe-area-inset-top))" }}>{children}</main>
        <PwaRegister />
      </body>
    </html>
  );
}
