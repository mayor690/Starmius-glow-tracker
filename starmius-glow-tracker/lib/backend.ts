"use client";
import { createClient } from "@aws-amplifygen3/backend-client-js";

// One browser client for sign-in and data. After sign-in it sends the user's JWT
// with every query, so Postgres RLS scopes every row to that user.
let client: ReturnType<typeof createClient<any>> | undefined;
export function backend() {
  client ??= createClient(process.env.AMPLIFY_BACKEND_URL!, process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!);
  return client;
}

export const CATEGORIES = ["cleanser", "moisturizer", "serum", "sunscreen", "other"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Product = { id: number; name: string; brand: string | null; category: Category; notes: string | null };
export type RoutineItem = { id: number; product_id: number; slot: "morning" | "evening"; position: number };
export type UsageLog = { id: number; product_id: number; used_on: string };

export const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD, local day

// Consecutive days (ending today, or yesterday if nothing logged yet today) with any usage.
export function streak(days: Set<string>) {
  const d = new Date();
  if (!days.has(d.toLocaleDateString("en-CA"))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(d.toLocaleDateString("en-CA"))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
