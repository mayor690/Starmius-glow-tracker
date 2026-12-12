import type { Metadata } from "next";

export const metadata: Metadata = { title: "Offline", robots: { index: false } };

// Shown by the service worker when a page is opened without a connection.
export default function Offline() {
  return (
    <div className="pt-24 text-center">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-blush/70 text-rose">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8" aria-hidden="true"><path d="M3 3l18 18M8.5 16.5a5 5 0 017 0M5 12.9a10 10 0 015-2.7M19 12.9a10 10 0 00-2.5-1.8M2 8.8a15 15 0 014.2-2.6M22 8.8a15 15 0 00-8.5-3.7M12 20h.01" /></svg>
      </div>
      <h1 className="mt-5 font-display text-4xl">You're offline</h1>
      <p className="mx-auto mt-2 max-w-[30ch] text-clay">Your streak is safe. Reconnect and your routine will be right here.</p>
      <a href="/dashboard" className="btn mt-6">Try again</a>
    </div>
  );
}
