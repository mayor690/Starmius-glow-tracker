import { dayKey, daysAgo, type Checkin, type Product, type RoutineItem, type Slot, type UsageLog } from "@/lib/backend";

export const SKIN_LABELS = ["", "Rough", "Meh", "Okay", "Good", "Glowing"] as const;
export const SKIN_TAGS = ["glowing", "hydrated", "calm", "dry", "oily", "breakout", "redness", "irritated"] as const;

export function longestStreak(days: Set<string>) {
  const sorted = [...days].sort();
  let best = 0, run = 0, prev: Date | null = null;
  for (const k of sorted) {
    const d = new Date(`${k}T12:00:00`);
    run = prev && Math.round((d.getTime() - prev.getTime()) / 864e5) === 1 ? run + 1 : 1;
    best = Math.max(best, run); prev = d;
  }
  return best;
}

/** Share of the last `n` days (including today) with at least one product logged. */
export function consistency(days: Set<string>, n = 30) {
  let hit = 0;
  for (let i = 0; i < n; i++) if (days.has(daysAgo(i))) hit++;
  return Math.round((hit / n) * 100);
}

export type Impact = { product: Product; withAvg: number; withoutAvg: number; delta: number; nWith: number; nWithout: number };

/** Average skin score on days a product was used vs. days it wasn't (needs 3+ of each). Correlation only. */
export function productImpact(products: Product[], logs: UsageLog[], checkins: Checkin[]): Impact[] {
  const usedBy = new Map<string, Set<number>>();
  for (const l of logs) { const s = usedBy.get(l.used_on) ?? new Set<number>(); s.add(l.product_id); usedBy.set(l.used_on, s); }
  const out: Impact[] = [];
  for (const product of products) {
    const w: number[] = [], wo: number[] = [];
    for (const c of checkins) (usedBy.get(c.checked_on)?.has(product.id) ? w : wo).push(c.score);
    if (w.length < 3 || wo.length < 3) continue;
    const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    out.push({ product, withAvg: avg(w), withoutAvg: avg(wo), delta: avg(w) - avg(wo), nWith: w.length, nWithout: wo.length });
  }
  return out.sort((a, b) => b.delta - a.delta);
}

export type Tip = { tone: "warn" | "info"; text: string };
const has = (p: Product, re: RegExp) => re.test(`${p.name} ${p.notes ?? ""}`.toLowerCase());
const RETINOID = /retin|adapalene|tretinoin/, ACID = /\baha\b|\bbha\b|glycolic|salicylic|lactic|mandelic|exfoliat|peel/;

/** Friendly, rule-based routine checks. Not medical advice. */
export function routineTips(products: Product[], routine: RoutineItem[]): Tip[] {
  const byId = new Map(products.map((p) => [p.id, p]));
  const tips: Tip[] = [];
  for (const slot of ["morning", "evening"] as Slot[]) {
    const items = routine.filter((r) => r.slot === slot).map((r) => byId.get(r.product_id)).filter((p): p is Product => !!p);
    if (!items.length) continue;
    const label = slot === "morning" ? "morning" : "evening";
    if (slot === "morning" && !items.some((p) => p.category === "sunscreen"))
      tips.push({ tone: "warn", text: "Your morning routine has no sunscreen. SPF is the single biggest lever for healthy skin." });
    if (slot === "morning" && items.some((p) => has(p, RETINOID)))
      tips.push({ tone: "warn", text: "A retinoid is in your morning routine. Retinoids are usually best at night, since they make skin more sun sensitive." });
    if (items.some((p) => has(p, RETINOID)) && items.some((p) => has(p, ACID)))
      tips.push({ tone: "warn", text: `Your ${label} routine pairs a retinoid with an exfoliating acid. Alternate nights if your skin feels irritated.` });
    if (!items.some((p) => p.category === "cleanser") && slot === "evening")
      tips.push({ tone: "info", text: "No cleanser in your evening routine. A gentle cleanse removes sunscreen and the day's build-up." });
    if (slot === "evening" && !items.some((p) => p.category === "moisturizer"))
      tips.push({ tone: "info", text: "Add a moisturizer to your evening routine to lock in hydration overnight." });
  }
  return tips;
}

export function expiry(p: Product): { days: number; label: string; tone: "ok" | "soon" | "gone" } | null {
  if (!p.expires_on) return null;
  const days = Math.round((new Date(`${p.expires_on}T12:00:00`).getTime() - new Date(`${dayKey(new Date())}T12:00:00`).getTime()) / 864e5);
  if (days < 0) return { days, label: `Expired ${-days}d ago`, tone: "gone" };
  if (days <= 30) return { days, label: days === 0 ? "Expires today" : `${days}d left`, tone: "soon" };
  return { days, label: `Good until ${new Date(`${p.expires_on}T12:00:00`).toLocaleDateString(undefined, { month: "short", year: "numeric" })}`, tone: "ok" };
}

export type Badge = { id: string; title: string; hint: string; earned: boolean };
export function badges(s: { best: number; products: number; checkins: number; logs: number; routineSlots: number }): Badge[] {
  return [
    { id: "shelf", title: "Shelf starter", hint: "Add 3 products", earned: s.products >= 3 },
    { id: "routine", title: "Full routine", hint: "Fill morning and evening", earned: s.routineSlots >= 2 },
    { id: "s3", title: "3 day streak", hint: "Log 3 days in a row", earned: s.best >= 3 },
    { id: "s7", title: "One week glow", hint: "Log 7 days in a row", earned: s.best >= 7 },
    { id: "s14", title: "Two week habit", hint: "Log 14 days in a row", earned: s.best >= 14 },
    { id: "s30", title: "Monthly devotion", hint: "Log 30 days in a row", earned: s.best >= 30 },
    { id: "journal", title: "Skin journalist", hint: "Save 7 skin check-ins", earned: s.checkins >= 7 },
    { id: "u50", title: "50 applications", hint: "Log 50 product uses", earned: s.logs >= 50 },
  ];
}

export function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 5 ? "Still up?" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}
/** Morning before 2pm, evening after. */
export const currentSlot = (d = new Date()): Slot => (d.getHours() < 14 ? "morning" : "evening");

export function exportCsv(products: Product[], logs: UsageLog[], checkins: Checkin[]) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [
    ["type", "date", "product", "brand", "category", "skin_score", "tags", "note"],
    ...logs.map((l) => ["usage", l.used_on, byId.get(l.product_id)?.name, byId.get(l.product_id)?.brand, byId.get(l.product_id)?.category, "", "", ""]),
    ...checkins.map((c) => ["checkin", c.checked_on, "", "", "", c.score, c.tags.join(" "), c.note]),
  ].map((r) => r.map(esc).join(","));
  const url = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url; a.download = `starmius-glow-${dayKey(new Date())}.csv`; a.click();
  URL.revokeObjectURL(url);
}
