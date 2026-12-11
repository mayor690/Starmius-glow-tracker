"use client";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { demoClient, isDemo } from "@/lib/demo";

// One browser client for sign-in and data. After sign-in it sends the user's JWT
// with every query, so Postgres RLS scopes every row to that user.
type Client = ReturnType<typeof createClient<any>>;
let client: Client | undefined;
// In demo mode (the "Try the demo" button) the same calls run against a local,
// in-browser store, so visitors can explore without an account.
export function backend(): Client {
  if (isDemo()) return demoClient() as unknown as Client;
  client ??= createClient(process.env.AMPLIFY_BACKEND_URL!, process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!);
  return client;
}

export const CATEGORIES = ["cleanser", "moisturizer", "serum", "sunscreen", "other"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Product = { id: number; name: string; brand: string | null; category: Category; notes: string | null; expires_on?: string | null };
export type RoutineItem = { id: number; product_id: number; slot: "morning" | "evening"; position: number };
export type UsageLog = { id: number; product_id: number; used_on: string };
export type Checkin = { id: number; checked_on: string; score: number; tags: string[]; note: string | null };
export type Slot = "morning" | "evening";

export const dayKey = (d: Date) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD, local day
export const today = () => dayKey(new Date());
export const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return dayKey(d); };

// Consecutive days (ending today, or yesterday if nothing logged yet today) with any usage.
export function streak(days: Set<string>) {
  const d = new Date();
  if (!days.has(d.toLocaleDateString("en-CA"))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(d.toLocaleDateString("en-CA"))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
