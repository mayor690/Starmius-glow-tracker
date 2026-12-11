"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { backend, dayKey, daysAgo, streak, today, type Slot } from "@/lib/backend";
import { currentSlot, expiry, greeting, routineTips, SKIN_LABELS, SKIN_TAGS } from "@/lib/insights";
import type { Glow } from "@/lib/useGlow";
import { Burst, Empty, Icon, Ring } from "@/components/ui";
import { StoreCard } from "@/components/Shop";

export type Tab = "today" | "shelf" | "routine" | "insights" | "shop";

export default function Today({ g, go }: { g: Glow; go: (t: Tab) => void }) {
  const { products, routine, byId, usedToday, days, logs, toggleUse, markAll } = g;
  const slots = useMemo(() => {
    const first = currentSlot(), order: Slot[] = first === "morning" ? ["morning", "evening"] : ["evening", "morning"];
    return order.map((slot) => ({ slot, items: routine.filter((r) => r.slot === slot && byId.has(r.product_id)) }));
  }, [routine, byId]);

  const planned = useMemo(() => [...new Set(routine.filter((r) => byId.has(r.product_id)).map((r) => r.product_id))], [routine, byId]);
  const done = planned.filter((id) => usedToday.has(id)).length;
  const complete = planned.length > 0 && done === planned.length;

  // Celebrate the moment the day's routine becomes complete (not on first load).
  const [burst, setBurst] = useState(false);
  const was = useRef<boolean | null>(null);
  useEffect(() => {
    const wasComplete = was.current;
    was.current = complete;
    if (wasComplete === false && complete) { setBurst(true); const t = setTimeout(() => setBurst(false), 1400); return () => clearTimeout(t); }
  }, [complete]);

  if (!products.length) return <Empty title="Your shelf is empty" body="Add the products you own and Starmius will build your day around them." action={<button className="btn" onClick={() => go("shelf")}><Icon name="plus" />Add a product</button>} />;

  const s = streak(days);
  const last14 = Array.from({ length: 14 }, (_, i) => daysAgo(13 - i));
  const tips = routineTips(products, routine);
  const expiring = products.filter((p) => { const e = expiry(p); return e && e.tone !== "ok"; });

  const promo = expiring.length
    ? { eyebrow: "Running low?", title: `Restock ${expiring[0].name}`, body: "Pick up your favourites from the Starmius collection. Pay by card, bank transfer, USDC or USDT.", source: "today-restock", cta: "Restock now" }
    : complete
      ? { eyebrow: "Day complete", title: "Glowing. Treat your shelf.", body: "You showed up today. Browse the Starmius skincare collection for your next favourite.", source: "today-complete", cta: "Browse the collection" }
      : { eyebrow: "New at Starmius", title: "Skin that feels soft, looks luminous", body: "A small, considered range with delivery across Nigeria and order tracking from payment to your door.", source: "today-default", cta: "Shop the collection" };

  return (
    <div className="space-y-4">
      <section className="card rise relative overflow-hidden" style={{ "--i": 0 } as React.CSSProperties}>
        <p className="text-sm text-clay">{greeting()}</p>
        <div className="mt-2 flex items-center gap-5">
          <div className="relative">
            <Ring value={planned.length ? done / planned.length : 0} size={96} stroke={9}>
              <div className="text-center leading-none"><span className="tnum font-display text-3xl">{done}</span><span className="tnum text-sm text-clay">/{planned.length}</span></div>
            </Ring>
            {burst && <Burst />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-2xl leading-tight">{!planned.length ? "Build a routine" : complete ? "All done. Glowing." : `${planned.length - done} step${planned.length - done === 1 ? "" : "s"} to go`}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-clay"><Icon name="flame" className={`h-4 w-4 ${s ? "text-rose" : ""}`} /><span className="tnum">{s}</span> day streak</p>
          </div>
        </div>
        <div className="mt-4 flex gap-1" aria-label="Last 14 days">{last14.map((d, i) => (
          <span key={d} title={d} style={{ "--i": i } as React.CSSProperties}
            className={`day-cell bar-grow h-6 flex-1 rounded-full ${days.has(d) ? "bg-rose" : "bg-blush/70"} ${d === today() ? "ring-2 ring-rose/40 ring-offset-2 ring-offset-white" : ""}`} />))}</div>
        <p className="mt-1.5 text-xs text-clay">Last 14 days · <span className="tnum">{logs.length}</span> uses logged</p>
      </section>

      {slots.map(({ slot, items }, idx) => {
        const ids = items.map((r) => r.product_id), n = ids.filter((id) => usedToday.has(id)).length;
        return (
          <section key={slot} className="card rise" style={{ "--i": idx + 1 } as React.CSSProperties}>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-xl"><Icon name={slot === "morning" ? "sun" : "moon"} className="h-5 w-5 text-rose" />{slot === "morning" ? "Morning" : "Evening"}
                {slot === currentSlot() && <span className="chip bg-blush/70 py-0.5 text-[11px] text-clay">Up next</span>}</h2>
              {items.length > 0 && <span className="tnum text-sm text-clay">{n}/{items.length}</span>}
            </div>
            {!items.length ? <p className="mt-2 text-sm text-clay">No steps yet. <button className="underline" onClick={() => go("routine")}>Build this routine</button></p> : (<>
              <ul className="mt-3 divide-y divide-blush/50">{items.map((r) => { const p = byId.get(r.product_id)!, on = usedToday.has(p.id); return (
                <li key={r.id}>
                  <button onClick={() => toggleUse(p.id)} aria-pressed={on} className="flex min-h-14 w-full items-center gap-3 py-2 text-left">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 transition-colors ${on ? "pop border-sage-deep bg-sage-deep text-white" : "border-blush bg-white text-transparent"}`}><Icon name="check" className="h-4 w-4" strokeWidth={3} /></span>
                    <span className="min-w-0 flex-1"><span className={`block truncate font-medium transition ${on ? "text-clay line-through decoration-rose/50" : ""}`}>{p.name}</span><span className="block truncate text-xs capitalize text-clay">{p.brand || p.category}</span></span>
                  </button>
                </li>); })}</ul>
              {n < items.length && <button className="btn-ghost mt-3 w-full" onClick={() => markAll(ids)}><Icon name="check" className="h-4 w-4" />Mark {slot} done</button>}
            </>)}
          </section>
        );
      })}

      <CheckIn g={g} />

      {(tips.length > 0 || expiring.length > 0) && (
        <section className="card rise space-y-3" style={{ "--i": 4 } as React.CSSProperties}>
          <h2 className="font-display text-xl">Heads up</h2>
          {expiring.map((p) => <p key={p.id} className="flex gap-2 text-sm"><Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-rose" /><span><b>{p.name}</b>: {expiry(p)!.label.toLowerCase()}.</span></p>)}
          {tips.slice(0, 2).map((t, i) => <p key={i} className="flex gap-2 text-sm"><Icon name={t.tone === "warn" ? "alert" : "leaf"} className={`mt-0.5 h-4 w-4 shrink-0 ${t.tone === "warn" ? "text-rose" : "text-sage-deep"}`} />{t.text}</p>)}
          {tips.length > 0 && <button className="text-sm text-clay underline" onClick={() => go("routine")}>Review routine</button>}
        </section>
      )}

      <div className="rise" style={{ "--i": 5 } as React.CSSProperties}><StoreCard {...promo} compact /></div>
    </div>
  );
}

/** Daily skin check-in: a 1-5 score, optional tags and note. One per day. */
function CheckIn({ g }: { g: Glow }) {
  const { todayCheckin: c, run } = g;
  const [editing, setEditing] = useState(false);
  const [score, setScore] = useState(c?.score ?? 0), [tags, setTags] = useState<string[]>(c?.tags ?? []), [note, setNote] = useState(c?.note ?? "");
  useEffect(() => { setScore(c?.score ?? 0); setTags(c?.tags ?? []); setNote(c?.note ?? ""); }, [c]);

  const save = async () => {
    if (!score) return;
    const row = { score, tags, note: note.trim() || null };
    const t = backend().from("skin_checkins");
    const ok = await run(c ? t.update(row).eq("id", c.id) : t.insert({ ...row, checked_on: dayKey(new Date()) }), "Check-in saved");
    if (ok) setEditing(false);
  };

  if (c && !editing) return (
    <section className="card rise flex items-center gap-4" style={{ "--i": 3 } as React.CSSProperties}>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-sage/30 font-display text-2xl text-sage-deep tnum">{c.score}</span>
      <div className="min-w-0 flex-1"><p className="font-medium">Skin today: {SKIN_LABELS[c.score]}</p><p className="truncate text-xs capitalize text-clay">{c.tags.length ? c.tags.join(" · ") : "Check-in saved"}</p></div>
      <button className="icon-btn" aria-label="Edit today's check-in" onClick={() => setEditing(true)}><Icon name="pencil" className="h-4 w-4" /></button>
    </section>
  );

  return (
    <section className="card rise space-y-3" style={{ "--i": 3 } as React.CSSProperties}>
      <div><h2 className="font-display text-xl">How does your skin feel?</h2><p className="text-sm text-clay">A 10 second check-in lets Starmius learn what works for you.</p></div>
      <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Skin score">{[1, 2, 3, 4, 5].map((n) => (
        <button key={n} role="radio" aria-checked={score === n} onClick={() => setScore(n)}
          className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border text-xs transition active:scale-95 ${score === n ? "border-rose bg-rose text-white shadow-md" : "border-blush bg-white text-clay hover:border-rose/50"}`}>
          <span className="tnum font-display text-xl">{n}</span><span>{SKIN_LABELS[n]}</span></button>))}</div>
      {score > 0 && <div className="rise space-y-3">
        <div className="flex flex-wrap gap-2">{SKIN_TAGS.map((t) => (
          <button key={t} type="button" aria-pressed={tags.includes(t)} onClick={() => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])}
            className={`chip py-2 ${tags.includes(t) ? "bg-sage-deep text-white" : "bg-blush/60"}`}>{t}</button>))}</div>
        <input className="input" maxLength={500} placeholder="Anything to remember? (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex gap-2"><button className="btn flex-1" onClick={save}>Save check-in</button>{editing && <button className="btn-ghost" onClick={() => setEditing(false)}>Cancel</button>}</div>
      </div>}
    </section>
  );
}
