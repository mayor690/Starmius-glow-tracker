"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { backend, daysAgo, today, type Checkin, type Product, type RoutineItem, type UsageLog } from "@/lib/backend";
import { useToast } from "@/components/ui";

export type Mutation = PromiseLike<{ error: { message: string } | null }>;
export type Run = (q: Mutation, okMessage?: string) => Promise<boolean>;

// All data for the dashboard. No owner filter in any query: Postgres RLS only ever
// returns the signed-in user's rows.
export function useGlow() {
  const router = useRouter();
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [routine, setRoutine] = useState<RoutineItem[]>([]);
  const [logs, setLogs] = useState<UsageLog[]>([]);
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [email, setEmail] = useState("");

  const load = useCallback(async () => {
    const db = backend();
    const since = daysAgo(90);
    let p: { data: Product[] | null; error: { message: string } | null } = await db.from("products").select("id,name,brand,category,notes,expires_on").order("created_at");
    if (p.error) p = await db.from("products").select("id,name,brand,category,notes").order("created_at"); // older schema
    const [r, l, c] = await Promise.all([
      db.from("routine_items").select("id,product_id,slot,position").order("position"),
      db.from("usage_logs").select("id,product_id,used_on").gte("used_on", since).order("used_on", { ascending: false }),
      db.from("skin_checkins").select("id,checked_on,score,tags,note").gte("checked_on", since).order("checked_on", { ascending: false }),
    ]);
    const e = p.error || r.error || l.error;
    setLoadError(e ? e.message : "");
    setProducts(p.data ?? []); setRoutine(r.data ?? []); setLogs(l.data ?? []);
    setCheckins(c.error ? [] : c.data ?? []); // journal is optional until its migration is applied
    setReady(true);
  }, []);

  useEffect(() => {
    backend().auth.getSession().then(({ data }) => {
      if (!data.session) return router.replace("/");
      const user = (data.session as { user?: { email?: string } }).user;
      setEmail(user?.email ?? "");
      load();
    });
  }, [load, router]);

  const run: Run = useCallback(async (q, okMessage) => {
    const { error } = await q;
    if (error) toast(error.message, "error"); else if (okMessage) toast(okMessage, "success");
    await load();
    return !error;
  }, [load, toast]);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const usedToday = useMemo(() => new Set(logs.filter((l) => l.used_on === today()).map((l) => l.product_id)), [logs]);
  const days = useMemo(() => new Set(logs.map((l) => l.used_on)), [logs]);
  const todayCheckin = useMemo(() => checkins.find((c) => c.checked_on === today()), [checkins]);

  // Optimistic: the UI answers instantly, then reconciles with the server.
  const toggleUse = useCallback(async (pid: number) => {
    const on = usedToday.has(pid), t = backend().from("usage_logs");
    setLogs((prev) => on ? prev.filter((l) => !(l.product_id === pid && l.used_on === today())) : [{ id: -Date.now(), product_id: pid, used_on: today() }, ...prev]);
    await run(on ? t.delete().eq("product_id", pid).eq("used_on", today()) : t.insert({ product_id: pid, used_on: today() }));
  }, [run, usedToday]);

  const markAll = useCallback(async (pids: number[]) => {
    const todo = pids.filter((id) => !usedToday.has(id));
    if (!todo.length) return;
    setLogs((prev) => [...todo.map((product_id, i) => ({ id: -Date.now() - i, product_id, used_on: today() })), ...prev]);
    await run(backend().from("usage_logs").insert(todo.map((product_id) => ({ product_id, used_on: today() }))));
  }, [run, usedToday]);

  const signOut = useCallback(async () => { await backend().auth.signOut(); router.replace("/"); }, [router]);

  return { products, routine, logs, checkins, ready, loadError, email, byId, usedToday, days, todayCheckin, load, run, toggleUse, markAll, signOut };
}
export type Glow = ReturnType<typeof useGlow>;
