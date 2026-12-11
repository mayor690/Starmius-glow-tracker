"use client";
import { useMemo } from "react";
import { expiry } from "@/lib/insights";
import { STORE_PERKS, storeHref } from "@/lib/store";
import type { Glow } from "@/lib/useGlow";
import { Icon } from "@/components/ui";

/** Dark promo card that links to the Starmius store. Copy changes with context. */
export function StoreCard({ eyebrow = "Starmius Skincare", title, body, cta = "Shop the collection", source, compact = false }: {
  eyebrow?: string; title: string; body: string; cta?: string; source: string; compact?: boolean;
}) {
  return (
    <a href={storeHref(source)} target="_blank" rel="noopener noreferrer"
      className={`store-card group relative block overflow-hidden rounded-3xl bg-ink text-cream shadow-[0_18px_50px_-18px_rgba(59,42,38,.7)] transition active:scale-[.98] ${compact ? "p-4" : "p-6"}`}>
      <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-rose/40 blur-3xl" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-8 h-40 w-40 rounded-full bg-sage/25 blur-3xl" />
      <Icon name="spark" className="float absolute right-5 top-5 h-5 w-5 text-gold" />
      <p className="relative text-[11px] uppercase tracking-[0.22em] text-blush/80">{eyebrow}</p>
      <h3 className={`relative mt-2 font-display leading-[1.1] ${compact ? "text-xl" : "text-3xl"}`}>{title}</h3>
      <p className="relative mt-2 max-w-[34ch] text-sm text-cream/75 text-pretty">{body}</p>
      <span className="relative mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-cream px-5 py-2.5 text-sm font-medium text-ink transition group-hover:bg-white">
        <Icon name="bag" className="h-4 w-4" />{cta}<Icon name="external" className="h-3.5 w-3.5 opacity-60 transition group-hover:translate-x-0.5" />
      </span>
    </a>
  );
}

export default function Shop({ g }: { g: Glow }) {
  const { products, logs } = g;
  const lowStock = products.filter((p) => { const e = expiry(p); return e && e.tone !== "ok"; });
  const staples = useMemo(() => {
    const n = new Map<number, number>(); for (const l of logs) n.set(l.product_id, (n.get(l.product_id) ?? 0) + 1);
    return products.map((p) => ({ p, uses: n.get(p.id) ?? 0 })).filter((x) => x.uses >= 3).sort((a, b) => b.uses - a.uses).slice(0, 3);
  }, [products, logs]);

  return (
    <div className="space-y-4">
      <div><h2 className="font-display text-2xl">Shop</h2><p className="text-sm text-clay">Restock and discover, without leaving your routine.</p></div>

      <div className="rise"><StoreCard title="The Starmius collection" body="A small, considered range for skin that feels soft and looks luminous. Add what you love to your bag and pay your way." source="shop-tab" /></div>

      <section className="card rise" style={{ "--i": 1 } as React.CSSProperties}>
        <h3 className="font-display text-xl">Your restock list</h3>
        {!lowStock.length && !staples.length ? <p className="mt-2 text-sm text-clay">Nothing running low. As you log your routine, your most-used products and expiring items show up here.</p> : (
          <ul className="mt-3 divide-y divide-blush/50">
            {lowStock.map((p) => { const e = expiry(p)!; return (
              <li key={`e${p.id}`} className="flex items-center gap-3 py-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-100"><Icon name="alert" className="h-4 w-4 text-rose" /></span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{p.name}</span><span className="block text-xs text-clay">{e.label}</span></span>
                <a className="chip bg-blush/70 py-2 hover:bg-blush" href={storeHref("restock-expiring")} target="_blank" rel="noopener noreferrer">Restock</a></li>); })}
            {staples.map(({ p, uses }) => (
              <li key={`s${p.id}`} className="flex items-center gap-3 py-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sage/30"><Icon name="flame" className="h-4 w-4 text-sage-deep" /></span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{p.name}</span><span className="block text-xs text-clay">Your staple, used <span className="tnum">{uses}</span> times lately</span></span>
                <a className="chip bg-blush/70 py-2 hover:bg-blush" href={storeHref("restock-staple")} target="_blank" rel="noopener noreferrer">Browse</a></li>))}
          </ul>)}
      </section>

      <section className="card rise" style={{ "--i": 2 } as React.CSSProperties}>
        <h3 className="font-display text-xl">How ordering works</h3>
        <ol className="mt-3 space-y-3">{[["Choose", "Add what you love to your bag. Tick only the items you want to pay for today."], ["Pay your way", "Card, bank transfer, USDC or USDT. Your delivery fee is shown before you pay."], ["Track it", "Follow your order from payment to delivery, and message the team any time."]].map(([t, b], i) => (
          <li key={t} className="flex gap-3"><span className="tnum grid h-8 w-8 shrink-0 place-items-center rounded-full bg-rose font-display text-white">{i + 1}</span>
            <div><p className="font-medium leading-8">{t}</p><p className="-mt-1 text-sm text-clay text-pretty">{b}</p></div></li>))}</ol>
      </section>

      <ul className="grid grid-cols-2 gap-3">{STORE_PERKS.map((f, i) => (
        <li key={f.title} className="card rise !p-4" style={{ "--i": i + 3 } as React.CSSProperties}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-blush/70 text-rose"><Icon name={f.icon} className="h-5 w-5" /></span>
          <p className="mt-2 text-sm font-medium leading-tight">{f.title}</p><p className="mt-1 text-xs text-clay text-pretty">{f.body}</p></li>))}</ul>

      <a className="btn w-full" href={storeHref("shop-tab-footer")} target="_blank" rel="noopener noreferrer"><Icon name="bag" className="h-4 w-4" />Visit the Starmius store<Icon name="external" className="h-3.5 w-3.5 opacity-70" /></a>
    </div>
  );
}
