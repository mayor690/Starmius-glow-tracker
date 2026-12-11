"use client";
// Demo mode: a tiny in-browser stand-in for the Amplify backend so anyone can try the
// app without an account. It mirrors only the calls the app makes (PostgREST-style
// select / insert / update / delete with eq, gte and order) and keeps data in localStorage.
// Real accounts never touch this file's store: they use the Amplify backend with RLS.
import type { Category } from "@/lib/backend";

const FLAG = "glow-demo", STORE = "glow-demo-data";
type Row = Record<string, unknown> & { id: number };
type Db = Record<"products" | "routine_items" | "usage_logs" | "skin_checkins", Row[]>;
type Result = { data: Row[] | null; error: { message: string } | null };

export const isDemo = () => typeof window !== "undefined" && window.localStorage.getItem(FLAG) === "1";
export const enterDemo = () => window.localStorage.setItem(FLAG, "1");
export const leaveDemo = () => window.localStorage.removeItem(FLAG);
export const resetDemo = () => window.localStorage.removeItem(STORE);

const key = (offset: number) => { const d = new Date(); d.setDate(d.getDate() - offset); return d.toLocaleDateString("en-CA"); };

function seed(): Db {
  const P = (id: number, name: string, brand: string, category: Category, notes: string | null, exp: number | null): Row =>
    ({ id, name, brand, category, notes, expires_on: exp === null ? null : key(-exp), created_at: key(30) });
  const products = [
    P(1, "Gentle Foam Cleanser", "Cera Calm", "cleanser", "Twice a day, lukewarm water.", 200),
    P(2, "Vitamin C Serum 15%", "Lumen Lab", "serum", "Morning only. Keep out of the sun.", 12),
    P(3, "Barrier Cream", "Cera Calm", "moisturizer", null, 150),
    P(4, "Mineral SPF 50", "Solé", "sunscreen", "Two finger lengths.", 90),
    P(5, "Retinol 0.3%", "Lumen Lab", "serum", "Evenings, 3x a week to start.", 60),
  ];
  const routine_items: Row[] = [
    { id: 1, product_id: 1, slot: "morning", position: 0 }, { id: 2, product_id: 2, slot: "morning", position: 1 },
    { id: 3, product_id: 3, slot: "morning", position: 2 }, { id: 4, product_id: 4, slot: "morning", position: 3 },
    { id: 5, product_id: 1, slot: "evening", position: 0 }, { id: 6, product_id: 5, slot: "evening", position: 1 },
    { id: 7, product_id: 3, slot: "evening", position: 2 },
  ];
  const usage_logs: Row[] = []; const skin_checkins: Row[] = [];
  let uid = 1, cid = 1;
  for (let off = 1; off <= 24; off++) {
    if (off === 9 || off === 10 || off === 17) continue; // a few realistic gaps
    const used = [1, 3, 4, ...(off % 2 ? [2] : []), ...(off % 3 === 0 ? [5] : [])];
    used.forEach((pid) => usage_logs.push({ id: uid++, product_id: pid, used_on: key(off) }));
    const base = used.includes(2) ? 4 : 3;
    skin_checkins.push({ id: cid++, checked_on: key(off), score: Math.min(5, base + (off % 5 === 0 ? 1 : 0)), tags: off % 4 === 0 ? ["glowing"] : [], note: null });
  }
  return { products, routine_items, usage_logs, skin_checkins };
}

const load = (): Db => {
  try { const raw = window.localStorage.getItem(STORE); if (raw) return JSON.parse(raw) as Db; } catch { /* fall through to a fresh seed */ }
  const db = seed(); window.localStorage.setItem(STORE, JSON.stringify(db)); return db;
};
const save = (db: Db) => window.localStorage.setItem(STORE, JSON.stringify(db));
const UNIQUE: Record<keyof Db, string[]> = { products: [], routine_items: ["product_id", "slot"], usage_logs: ["product_id", "used_on"], skin_checkins: ["checked_on"] };

class Query implements PromiseLike<Result> {
  private op: "select" | "insert" | "update" | "delete" = "select";
  private payload: Record<string, unknown> | Record<string, unknown>[] = {};
  private filters: ((r: Row) => boolean)[] = [];
  private sort: { col: string; asc: boolean } | null = null;
  constructor(private table: keyof Db) {}
  select() { return this; }
  insert(v: Record<string, unknown> | Record<string, unknown>[]) { this.op = "insert"; this.payload = v; return this; }
  update(v: Record<string, unknown>) { this.op = "update"; this.payload = v; return this; }
  delete() { this.op = "delete"; return this; }
  eq(col: string, v: unknown) { this.filters.push((r) => r[col] === v); return this; }
  in(col: string, v: unknown[]) { this.filters.push((r) => v.includes(r[col])); return this; }
  gte(col: string, v: string) { this.filters.push((r) => String(r[col]) >= v); return this; }
  order(col: string, o?: { ascending?: boolean }) { this.sort = { col, asc: o?.ascending !== false }; return this; }

  private run(): Result {
    const db = load(); const rows = db[this.table]; const match = (r: Row) => this.filters.every((f) => f(r));
    if (this.op === "insert") {
      for (const v of Array.isArray(this.payload) ? this.payload : [this.payload]) {
        const dupe = UNIQUE[this.table].length > 0 && rows.some((r) => UNIQUE[this.table].every((c) => r[c] === v[c]));
        if (dupe) return { data: null, error: { message: "That entry already exists." } };
        if (this.table !== "products" && this.table !== "skin_checkins" && !db.products.some((p) => p.id === v.product_id)) return { data: null, error: { message: "Unknown product." } };
        rows.push({ ...v, id: Math.max(0, ...rows.map((r) => r.id)) + 1, created_at: new Date().toISOString() } as Row);
      }
    } else if (this.op === "update") {
      rows.filter(match).forEach((r) => Object.assign(r, this.payload));
    } else if (this.op === "delete") {
      const gone = new Set(rows.filter(match).map((r) => r.id));
      db[this.table] = rows.filter((r) => !gone.has(r.id));
      if (this.table === "products") { db.routine_items = db.routine_items.filter((r) => !gone.has(r.product_id as number)); db.usage_logs = db.usage_logs.filter((r) => !gone.has(r.product_id as number)); }
    }
    save(db);
    if (this.op !== "select") return { data: [], error: null };
    const out = rows.filter(match);
    if (this.sort) { const { col, asc } = this.sort; out.sort((a, b) => (String(a[col]) < String(b[col]) ? -1 : String(a[col]) > String(b[col]) ? 1 : 0) * (asc ? 1 : -1)); }
    return { data: out, error: null };
  }
  then<A = Result, B = never>(ok?: ((v: Result) => A | PromiseLike<A>) | null, no?: ((e: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    return Promise.resolve().then(() => this.run()).then(ok, no);
  }
}

export function demoClient() {
  return {
    from: (t: keyof Db) => new Query(t),
    auth: {
      getSession: async () => ({ data: { session: isDemo() ? { user: { email: "demo@starmius.app", name: "Guest" } } : null } }),
      signOut: async () => { leaveDemo(); return { error: null }; },
    },
  };
}
