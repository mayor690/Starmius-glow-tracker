"use client";
import { useMemo, useState } from "react";
import { backend, CATEGORIES, type Category, type Product } from "@/lib/backend";
import { expiry } from "@/lib/insights";
import { storeHref } from "@/lib/store";
import type { Glow } from "@/lib/useGlow";
import { ConfirmSheet, Empty, Icon, Sheet } from "@/components/ui";

export const TINT: Record<Category, string> = { cleanser: "bg-sky-100", moisturizer: "bg-blush", serum: "bg-amber-100", sunscreen: "bg-yellow-100", other: "bg-stone-100" };
const blank = { name: "", brand: "", category: "cleanser" as Category, notes: "", expires_on: "" };

export default function Shelf({ g }: { g: Glow }) {
  const { products, run, logs } = g;
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [removing, setRemoving] = useState<Product | null>(null);
  const [q, setQ] = useState(""), [cat, setCat] = useState<Category | "all">("all");

  const lastUsed = useMemo(() => { const m = new Map<number, string>(); for (const l of logs) if (!m.has(l.product_id) || l.used_on > m.get(l.product_id)!) m.set(l.product_id, l.used_on); return m; }, [logs]);
  const shown = products.filter((p) => (cat === "all" || p.category === cat) && `${p.name} ${p.brand ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h2 className="font-display text-2xl">Your shelf</h2><p className="text-sm text-clay"><span className="tnum">{products.length}</span> product{products.length === 1 ? "" : "s"}</p></div>
        <button className="btn" onClick={() => setEditing("new")}><Icon name="plus" className="h-4 w-4" />Add</button>
      </div>

      {products.length > 3 && (<div className="space-y-2">
        <label className="relative block"><span className="sr-only">Search products</span><Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-clay" />
          <input className="input pl-11" placeholder="Search your shelf" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <div className="flex gap-2 overflow-x-auto pb-1">{(["all", ...CATEGORIES] as const).map((c) => (
          <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`chip shrink-0 py-2 ${cat === c ? "bg-ink text-white" : "bg-white/70"}`}>{c}</button>))}</div>
      </div>)}

      {!products.length ? <Empty title="Nothing here yet" body="Start with the one product you reach for every day." action={<div className="space-y-2"><button className="btn w-full" onClick={() => setEditing("new")}><Icon name="plus" className="h-4 w-4" />Add your first product</button>
        <a className="btn-ghost w-full" href={storeHref("shelf-empty")} target="_blank" rel="noopener noreferrer"><Icon name="bag" className="h-4 w-4" />Browse the Starmius collection</a></div>} /> :
        !shown.length ? <p className="py-10 text-center text-clay">No products match.</p> :
        <ul className="space-y-2">{shown.map((p, i) => { const e = expiry(p), lu = lastUsed.get(p.id); return (
          <li key={p.id} className="card rise flex items-start gap-3 py-4" style={{ "--i": Math.min(i, 8) } as React.CSSProperties}>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><span className={`chip min-h-0 ${TINT[p.category]}`}>{p.category}</span>
                {e && e.tone !== "ok" && <span className={`chip min-h-0 ${e.tone === "gone" ? "bg-rose text-white" : "bg-amber-100"}`}><Icon name="alert" className="h-3 w-3" />{e.label}</span>}
                {e && e.tone !== "ok" && <a className="chip min-h-0 bg-ink text-cream" href={storeHref("shelf-restock")} target="_blank" rel="noopener noreferrer"><Icon name="bag" className="h-3 w-3" />Restock</a>}</div>
              <p className="mt-2 font-medium">{p.name}</p>
              {p.brand && <p className="text-sm text-clay">{p.brand}</p>}
              {p.notes && <p className="mt-1 text-sm text-pretty">{p.notes}</p>}
              <p className="mt-2 text-xs text-clay">{lu ? `Last used ${lu === dayAgoKey(0) ? "today" : new Date(`${lu}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : "Not used yet"}{e?.tone === "ok" ? ` · ${e.label}` : ""}</p>
            </div>
            <div className="flex flex-col">
              <button className="icon-btn" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}><Icon name="pencil" className="h-4 w-4" /></button>
              <button className="icon-btn" aria-label={`Remove ${p.name}`} onClick={() => setRemoving(p)}><Icon name="trash" className="h-4 w-4" /></button>
            </div>
          </li>); })}</ul>}

      <ProductSheet key={editing === null ? "closed" : editing === "new" ? "new" : editing.id} editing={editing} onClose={() => setEditing(null)} run={run} />
      <ConfirmSheet open={!!removing} title={`Remove ${removing?.name ?? "product"}?`} body="Its routine steps and usage history are removed too. This can't be undone." confirmLabel="Remove"
        onClose={() => setRemoving(null)} onConfirm={() => removing && run(backend().from("products").delete().eq("id", removing.id), "Product removed")} />
    </div>
  );
}
const dayAgoKey = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString("en-CA"); };

function ProductSheet({ editing, onClose, run }: { editing: Product | "new" | null; onClose: () => void; run: Glow["run"] }) {
  const p = editing && editing !== "new" ? editing : null;
  const [f, setF] = useState(p ? { name: p.name, brand: p.brand ?? "", category: p.category, notes: p.notes ?? "", expires_on: p.expires_on ?? "" } : blank);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const row = { name: f.name.trim(), brand: f.brand.trim() || null, category: f.category, notes: f.notes.trim() || null,
      // Only send the date when it matters, so the form still works before the expiry migration is applied.
      ...(f.expires_on || p?.expires_on ? { expires_on: f.expires_on || null } : {}) };
    const t = backend().from("products");
    const ok = await run(p ? t.update(row).eq("id", p.id) : t.insert(row), p ? "Product updated" : "Added to your shelf");
    setBusy(false); if (ok) onClose();
  };
  return (
    <Sheet open={editing !== null} onClose={onClose} title={p ? "Edit product" : "Add a product"}>
      <form onSubmit={submit} className="space-y-3">
        <input className="input" required maxLength={120} placeholder="Name, e.g. Gentle Foam Cleanser" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input className="input" maxLength={120} placeholder="Brand (optional)" value={f.brand} onChange={(e) => setF({ ...f, brand: e.target.value })} />
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Category">{CATEGORIES.map((c) => (
          <button type="button" role="radio" aria-checked={f.category === c} key={c} onClick={() => setF({ ...f, category: c })} className={`chip py-2 ${f.category === c ? "bg-rose text-white" : TINT[c]}`}>{c}</button>))}</div>
        <label className="block text-sm text-clay">Best before (optional)
          <input className="input mt-1" type="date" value={f.expires_on} onChange={(e) => setF({ ...f, expires_on: e.target.value })} /></label>
        <textarea className="input" rows={2} maxLength={1000} placeholder="Notes: actives, how often, patch test results" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
        <button className="btn w-full" disabled={busy || !f.name.trim()}>{busy ? "Saving…" : p ? "Save changes" : "Add to shelf"}</button>
      </form>
    </Sheet>
  );
}
