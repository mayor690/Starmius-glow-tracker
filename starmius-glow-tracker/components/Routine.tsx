"use client";
import { backend, type RoutineItem, type Slot } from "@/lib/backend";
import { routineTips } from "@/lib/insights";
import type { Glow } from "@/lib/useGlow";
import { Empty, Icon } from "@/components/ui";
import type { Tab } from "@/components/Today";

export default function Routine({ g, go }: { g: Glow; go: (t: Tab) => void }) {
  const { products, routine, byId, run } = g;
  if (!products.length) return <Empty title="Add products first" body="A routine is built from what's on your shelf." action={<button className="btn" onClick={() => go("shelf")}>Go to shelf</button>} />;
  const tips = routineTips(products, routine);

  const move = (items: RoutineItem[], from: number, to: number) => {
    const next = [...items]; const [m] = next.splice(from, 1); next.splice(to, 0, m);
    const db = backend();
    const changed = next.map((r, position) => ({ r, position })).filter(({ r, position }) => r.position !== position);
    return run(Promise.all(changed.map(({ r, position }) => db.from("routine_items").update({ position }).eq("id", r.id)))
      .then((rs) => ({ error: rs.find((x) => x.error)?.error ?? null })));
  };

  return (
    <div className="space-y-4">
      <div><h2 className="font-display text-2xl">Your routine</h2><p className="text-sm text-clay">Order matters: thinnest to thickest, with sunscreen last in the morning.</p></div>
      {(["morning", "evening"] as Slot[]).map((slot, si) => {
        const items = routine.filter((r) => r.slot === slot && byId.has(r.product_id)).sort((a, b) => a.position - b.position);
        const inSlot = new Set(items.map((r) => r.product_id));
        const available = products.filter((p) => !inSlot.has(p.id));
        return (
          <section key={slot} className="card rise" style={{ "--i": si } as React.CSSProperties}>
            <h3 className="flex items-center gap-2 font-display text-xl"><Icon name={slot === "morning" ? "sun" : "moon"} className="h-5 w-5 text-rose" />{slot === "morning" ? "Morning" : "Evening"}</h3>
            {!items.length ? <p className="mt-2 text-sm text-clay">Nothing here yet. Add your first step below.</p> : (
              <ol className="mt-3 space-y-2">{items.map((r, i) => { const p = byId.get(r.product_id)!; return (
                <li key={r.id} className="flex items-center gap-2 rounded-2xl bg-cream/80 py-1 pl-3 pr-1">
                  <span className="tnum grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blush text-xs">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate py-2 text-sm font-medium">{p.name}</span>
                  <button className="icon-btn" aria-label={`Move ${p.name} up`} disabled={i === 0} onClick={() => move(items, i, i - 1)}><Icon name="up" className="h-4 w-4" /></button>
                  <button className="icon-btn" aria-label={`Move ${p.name} down`} disabled={i === items.length - 1} onClick={() => move(items, i, i + 1)}><Icon name="down" className="h-4 w-4" /></button>
                  <button className="icon-btn" aria-label={`Remove ${p.name} from ${slot}`} onClick={() => run(backend().from("routine_items").delete().eq("id", r.id))}><Icon name="x" className="h-4 w-4" /></button>
                </li>); })}</ol>)}
            {available.length > 0 && (<>
              <p className="mt-4 text-xs uppercase tracking-[0.08em] text-clay">Add a step</p>
              <div className="mt-2 flex flex-wrap gap-2">{available.map((p) => (
                <button key={p.id} className="chip bg-blush/60 py-2 hover:bg-blush"
                  onClick={() => run(backend().from("routine_items").insert({ product_id: p.id, slot, position: items.length }))}><Icon name="plus" className="h-3 w-3" />{p.name}</button>))}</div>
            </>)}
          </section>
        );
      })}
      {tips.length > 0 && (
        <section className="card rise space-y-3" style={{ "--i": 2 } as React.CSSProperties}>
          <h3 className="font-display text-xl">Routine check</h3>
          {tips.map((t, i) => <p key={i} className="flex gap-2 text-sm"><Icon name={t.tone === "warn" ? "alert" : "leaf"} className={`mt-0.5 h-4 w-4 shrink-0 ${t.tone === "warn" ? "text-rose" : "text-sage-deep"}`} />{t.text}</p>)}
          <p className="text-xs text-clay">General guidance only, not medical advice.</p>
        </section>
      )}
    </div>
  );
}
