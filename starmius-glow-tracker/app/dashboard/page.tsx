"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { backend, CATEGORIES, streak, today, type Category, type Product, type RoutineItem, type UsageLog } from "@/lib/backend";

const TINT: Record<Category, string> = { cleanser: "bg-sky-100", moisturizer: "bg-blush", serum: "bg-amber-100", sunscreen: "bg-yellow-100", other: "bg-stone-100" };
type Tab = "today" | "shelf" | "routine";

export default function Dashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("today");
  const [products, setProducts] = useState<Product[]>([]);
  const [routine, setRoutine] = useState<RoutineItem[]>([]);
  const [logs, setLogs] = useState<UsageLog[]>([]);
  const [ready, setReady] = useState(false), [err, setErr] = useState("");

  // No owner filter needed in queries: RLS only ever returns this user's rows.
  const load = useCallback(async () => {
    const db = backend();
    const since = new Date(Date.now() - 60 * 864e5).toLocaleDateString("en-CA");
    const [p, r, l] = await Promise.all([
      db.from("products").select("id,name,brand,category,notes").order("created_at"),
      db.from("routine_items").select("id,product_id,slot,position").order("position"),
      db.from("usage_logs").select("id,product_id,used_on").gte("used_on", since).order("used_on", { ascending: false }),
    ]);
    const e = p.error || r.error || l.error;
    if (e) setErr(e.message);
    setProducts(p.data ?? []); setRoutine(r.data ?? []); setLogs(l.data ?? []); setReady(true);
  }, []);

  useEffect(() => {
    backend().auth.getSession().then(({ data }) => (data.session ? load() : router.replace("/")));
  }, [load, router]);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const usedToday = useMemo(() => new Set(logs.filter((l) => l.used_on === today()).map((l) => l.product_id)), [logs]);
  const days = useMemo(() => new Set(logs.map((l) => l.used_on)), [logs]);
  const run = async (q: PromiseLike<{ error: { message: string } | null }>) => { const { error } = await q; if (error) setErr(error.message); load(); };

  const toggleUse = (pid: number) => {
    const t = backend().from("usage_logs");
    run(usedToday.has(pid) ? t.delete().eq("product_id", pid).eq("used_on", today()) : t.insert({ product_id: pid, used_on: today() }));
  };

  if (!ready) return <p className="pt-24 text-center font-display text-2xl text-clay">Warming up…</p>;

  return (
    <div>
      <header className="flex items-end justify-between">
        <div><p className="text-sm text-clay">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="font-display text-4xl">Your glow</h1></div>
        <button className="text-sm text-clay underline" onClick={async () => { await backend().auth.signOut(); router.replace("/"); }}>Sign out</button>
      </header>
      {err && <p className="mt-3 rounded-2xl bg-blush p-3 text-sm">{err}</p>}

      <nav className="mt-6 grid grid-cols-3 rounded-full bg-blush/60 p-1 text-sm">
        {(["today", "shelf", "routine"] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full py-2 capitalize ${tab === t ? "bg-white font-medium shadow" : "text-clay"}`}>{t}</button>
        ))}
      </nav>

      {tab === "today" && <Today {...{ products, routine, byId, usedToday, days, logs, toggleUse, goShelf: () => setTab("shelf") }} />}
      {tab === "shelf" && <Shelf products={products} run={run} />}
      {tab === "routine" && <Routine {...{ products, routine, byId, run }} />}
    </div>
  );
}

function Empty({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return <div className="card mt-6 text-center"><p className="text-4xl">✦</p><h3 className="mt-2 font-display text-2xl">{title}</h3><p className="mt-1 text-sm text-clay">{body}</p>{action && <div className="mt-4">{action}</div>}</div>;
}

function Today({ products, routine, byId, usedToday, days, logs, toggleUse, goShelf }: {
  products: Product[]; routine: RoutineItem[]; byId: Map<number, Product>; usedToday: Set<number>; days: Set<string>;
  logs: UsageLog[]; toggleUse: (id: number) => void; goShelf: () => void;
}) {
  if (!products.length) return <Empty title="Your shelf is empty" body="Add the products you own to start tracking." action={<button className="btn" onClick={goShelf}>Add a product</button>} />;
  const last14 = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 864e5).toLocaleDateString("en-CA"));
  const s = streak(days);
  return (
    <div className="mt-6 space-y-4">
      <section className="card flex items-center gap-5">
        <p className="font-display text-6xl text-rose">{s}</p>
        <div className="flex-1"><p className="font-medium">day streak</p>
          <div className="mt-2 flex gap-1">{last14.map((d) => <span key={d} title={d} className={`h-6 flex-1 rounded-full ${days.has(d) ? "bg-rose" : "bg-blush/70"}`} />)}</div>
          <p className="mt-1 text-xs text-clay">Last 14 days · {logs.length} uses in 60 days</p></div>
      </section>
      {(["morning", "evening"] as const).map((slot) => {
        const items = routine.filter((r) => r.slot === slot && byId.has(r.product_id));
        return (
          <section key={slot} className="card">
            <h2 className="font-display text-xl">{slot === "morning" ? "☀ Morning" : "☾ Evening"}</h2>
            {!items.length ? <p className="mt-2 text-sm text-clay">No steps yet — build it in the Routine tab.</p> :
              <ul className="mt-3 space-y-2">{items.map((r) => { const p = byId.get(r.product_id)!; const on = usedToday.has(p.id); return (
                <li key={r.id} className="flex items-center justify-between gap-3">
                  <div><p className="font-medium">{p.name}</p><p className="text-xs text-clay">{p.brand || p.category}</p></div>
                  <button onClick={() => toggleUse(p.id)} className={`chip whitespace-nowrap py-2 ${on ? "bg-sage text-white" : "bg-blush text-ink"}`}>{on ? "✓ Used today" : "I used this today"}</button>
                </li>); })}</ul>}
          </section>
        );
      })}
    </div>
  );
}

function Shelf({ products, run }: { products: Product[]; run: (q: PromiseLike<{ error: { message: string } | null }>) => void }) {
  const blank = { name: "", brand: "", category: "cleanser" as Category, notes: "" };
  const [f, setF] = useState(blank);
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    run(backend().from("products").insert({ name: f.name.trim(), brand: f.brand.trim() || null, category: f.category, notes: f.notes.trim() || null }));
    setF(blank);
  };
  return (
    <div className="mt-6 space-y-4">
      <form onSubmit={add} className="card space-y-3">
        <h2 className="font-display text-xl">Add a product</h2>
        <input className="input" required maxLength={120} placeholder="Name, e.g. Gentle Foam Cleanser" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input className="input" maxLength={120} placeholder="Brand (optional)" value={f.brand} onChange={(e) => setF({ ...f, brand: e.target.value })} />
        <div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => (
          <button type="button" key={c} onClick={() => setF({ ...f, category: c })} className={`chip py-2 ${f.category === c ? "bg-rose text-white" : TINT[c]}`}>{c}</button>))}</div>
        <textarea className="input" rows={2} maxLength={1000} placeholder="Notes (optional)" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
        <button className="btn w-full">Add to shelf</button>
      </form>
      {!products.length ? <Empty title="Nothing here yet" body="Your products will appear here." /> :
        <ul className="space-y-2">{products.map((p) => (
          <li key={p.id} className="card flex items-start justify-between gap-3 py-4">
            <div><span className={`chip ${TINT[p.category]}`}>{p.category}</span><p className="mt-2 font-medium">{p.name}</p>
              {p.brand && <p className="text-sm text-clay">{p.brand}</p>}{p.notes && <p className="mt-1 text-sm">{p.notes}</p>}</div>
            <button className="text-sm text-clay" aria-label={`Remove ${p.name}`} onClick={() => confirmDelete(p, run)}>Remove</button>
          </li>))}</ul>}
    </div>
  );
}
function confirmDelete(p: Product, run: (q: PromiseLike<{ error: { message: string } | null }>) => void) {
  if (window.confirm(`Remove ${p.name}? Its routine steps and history go too.`)) run(backend().from("products").delete().eq("id", p.id));
}

function Routine({ products, routine, byId, run }: {
  products: Product[]; routine: RoutineItem[]; byId: Map<number, Product>; run: (q: PromiseLike<{ error: { message: string } | null }>) => void;
}) {
  if (!products.length) return <Empty title="Add products first" body="A routine is built from what’s on your shelf." />;
  return (
    <div className="mt-6 space-y-4">{(["morning", "evening"] as const).map((slot) => {
      const inSlot = new Set(routine.filter((r) => r.slot === slot).map((r) => r.product_id));
      return (
        <section key={slot} className="card">
          <h2 className="font-display text-xl">{slot === "morning" ? "☀ Morning" : "☾ Evening"} routine</h2>
          <p className="text-sm text-clay">Tap products to add or remove them. Order follows the order you add.</p>
          <div className="mt-3 flex flex-wrap gap-2">{products.map((p) => { const on = inSlot.has(p.id); return (
            <button key={p.id} className={`chip py-2 ${on ? "bg-rose text-white" : "bg-blush/60"}`}
              onClick={() => run(on ? backend().from("routine_items").delete().eq("product_id", p.id).eq("slot", slot)
                : backend().from("routine_items").insert({ product_id: p.id, slot, position: inSlot.size }))}>{on ? "✓ " : "+ "}{p.name}</button>); })}</div>
          {[...inSlot].filter((id) => byId.has(id)).length > 0 && <ol className="mt-4 list-decimal pl-5 text-sm">{routine.filter((r) => r.slot === slot).map((r) => <li key={r.id}>{byId.get(r.product_id)?.name}</li>)}</ol>}
        </section>
      );
    })}</div>
  );
}
