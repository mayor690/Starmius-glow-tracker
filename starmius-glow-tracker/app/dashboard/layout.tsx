import type { Metadata } from "next";

// The dashboard is private per user: keep it out of search results and share previews.
export const metadata: Metadata = { title: "Your glow", robots: { index: false, follow: false } };
export default function DashboardLayout({ children }: { children: React.ReactNode }) { return children; }
